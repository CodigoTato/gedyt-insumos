import "server-only";
import { generateText, Output, type LanguageModel } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { z } from "zod";
import type { Insumo } from "./db";

export const itemSchema = z.object({
  insumo_id: z
    .number()
    .int()
    .nullable()
    .describe("id del catálogo si el pedido coincide con un insumo del catálogo; null si no está"),
  descripcion: z.string().describe("nombre del insumo, como figura en el catálogo o como lo pidió la persona si no está"),
  cantidad: z.number().positive(),
  unidad: z.string().describe("unidad del catálogo; si no está en el catálogo, la que se deduzca del texto"),
  urgente: z.boolean().describe("true solo si el texto dice que es urgente, que ya no queda o que se necesita hoy"),
});

const resultadoSchema = z.object({
  items: z.array(itemSchema),
  dudas: z
    .array(z.string())
    .describe("preguntas cortas para el coordinador cuando algo no quedó claro (cantidad, producto ambiguo). Vacío si todo está claro."),
});

// Con ANTHROPIC_API_KEY usa la API de Anthropic directo; si no, Vercel AI Gateway.
function modelo(): LanguageModel {
  if (process.env.ANTHROPIC_API_KEY) return anthropic(process.env.ANTHROPIC_MODEL ?? "claude-haiku-5-5");
  return process.env.AI_MODEL ?? "anthropic/claude-haiku-5.5";
}

export type ItemInterpretado = z.infer<typeof itemSchema>;
export type Interpretacion = z.infer<typeof resultadoSchema>;

export async function interpretarPedido(texto: string, catalogo: Insumo[]): Promise<Interpretacion> {
  const lista = catalogo.map((i) => `${i.id} | ${i.nombre} | ${i.unidad} | ${i.categoria}`).join("\n");

  const { output } = await generateText({
    model: modelo(),
    output: Output.object({ schema: resultadoSchema }),
    system: `Sos el asistente de Compras de Gedyt, un centro de salud digestiva en Buenos Aires.
Un coordinador de sede escribe en lenguaje informal (español rioplatense) qué insumos generales le faltan.
Tu trabajo es convertir ese texto en una lista de ítems estructurada.

Reglas:
- Usá el catálogo siempre que puedas. "biromes", "lapiceras" y "birome azul" son "Biromes". "Papel" para impresora es "Resma A4".
- Si piden en una unidad distinta a la del catálogo, convertí cuando sea obvio (por ejemplo "50 biromes" = 1 caja x 50). Si no es obvio, dejá la unidad que dijeron y agregá una duda.
- Si no dicen cantidad, poné 1 y agregá una duda.
- Si algo no está en el catálogo, incluilo igual con insumo_id null.
- No inventes ítems que no se pidieron. Ignorá saludos y comentarios.
- Los insumos médicos (propofol, pinzas, descartables clínicos) no van por esta vía: si aparecen, no los incluyas y agregá una duda avisando que se piden por el circuito de Compras de insumos médicos.

Catálogo (id | nombre | unidad | categoría):
${lista}`,
    prompt: texto,
  });

  if (!output) throw new Error("La IA no devolvió un pedido");
  return output;
}
