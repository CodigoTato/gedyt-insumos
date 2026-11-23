import "server-only";
import { generateText, Output, type LanguageModel } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { z } from "zod";
import type { Insumo } from "./db";

export const URGENCIAS = ["urgente", "mediana", "no_urgente"] as const;

export const itemSchema = z.object({
  insumo_id: z.number().int().nullable().describe("id del catálogo si coincide; null si no está en el catálogo"),
  descripcion: z.string().describe("nombre del artículo, como en el catálogo o como lo pidió la persona"),
  cantidad: z.number().positive(),
  unidad: z.string().describe("unidad del catálogo; si no está, la que se deduzca del texto"),
  caracteristicas: z.string().describe("marca, color, medida u otro detalle que haya dado la persona; vacío si no dio ninguno"),
  urgencia: z.enum(URGENCIAS).describe("urgente: se terminó o se necesita hoy. mediana: queda poco. no_urgente: reposición normal"),
});

const derivadoSchema = z.object({
  descripcion: z.string(),
  motivo: z.enum(["productiva", "especial"]).describe("productiva: insumo médico o clínico. especial: equipamiento, infraestructura o un bien puntual"),
});

const resultadoSchema = z.object({
  items: z.array(itemSchema).describe("solo compras NO productivas y HABITUALES"),
  derivados: z.array(derivadoSchema).describe("lo pedido que no entra en este circuito"),
  dudas: z.array(z.string()).describe("preguntas cortas cuando algo no quedó claro; vacío si todo está claro"),
});

export type ItemInterpretado = z.infer<typeof itemSchema>;
export type Interpretacion = z.infer<typeof resultadoSchema>;

// Con ANTHROPIC_API_KEY usa la API de Anthropic directo; si no, Vercel AI Gateway.
function modelo(): LanguageModel {
  if (process.env.ANTHROPIC_API_KEY) return anthropic(process.env.ANTHROPIC_MODEL ?? "claude-haiku-5-5");
  return process.env.AI_MODEL ?? "anthropic/claude-haiku-5.5";
}

export async function interpretarPedido(texto: string, catalogo: Insumo[]): Promise<Interpretacion> {
  const lista = catalogo.map((i) => `${i.id} | ${i.nombre} | ${i.unidad} | ${i.categoria}`).join("\n");

  const { output } = await generateText({
    model: modelo(),
    output: Output.object({ schema: resultadoSchema }),
    system: `Sos el asistente de Compras de Gedyt, un centro de salud digestiva en Buenos Aires.
Un coordinador de sede escribe en lenguaje informal (español rioplatense) lo que le falta. Convertilo en ítems estructurados.

Según el procedimiento PSO 85-10 de Gedyt, las compras se clasifican así:
- Productivas: vinculadas a la actividad médica (insumos médicos, descartables clínicos, medicamentos, propofol, pinzas).
- No productivas: no afectan la actividad principal (supermercado, librería, limpieza, cocina).
- Habituales: reposición diaria, quincenal o mensual con proveedores habituales.
- Especiales: un bien puntual (equipamiento, aparatología, muebles, infraestructura, reparaciones).
Este circuito acepta SOLO compras no productivas y habituales. Todo lo demás va a "derivados" con su motivo; no lo pongas en "items".

Reglas para los items:
- Usá el catálogo siempre que puedas. "biromes", "lapiceras" y "birome azul" son "Biromes". "Papel" para impresora es "Resma A4".
- Convertí unidades cuando sea obvio (por ejemplo, "50 biromes" es 1 caja x 50). Si no es obvio, dejá la unidad que dijeron y agregá una duda.
- Si no dicen cantidad, poné 1 y agregá una duda.
- Si algo no está en el catálogo pero es no productivo y habitual, incluilo con insumo_id null.
- En "caracteristicas" va solo el detalle que dio la persona (marca, color, medida). No inventes.
- Urgencia: "urgente" si dicen que se terminó, que no queda o que es urgente; "mediana" si dicen que queda poco; si no dicen nada, "no_urgente".
- No inventes ítems. Ignorá saludos y comentarios.

Catálogo (id | nombre | unidad | categoría):
${lista}`,
    prompt: texto,
  });

  if (!output) throw new Error("La IA no devolvió un pedido");
  return output;
}
