"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { cerrarSesion, getSesion, iniciarSesion, sesionParaPin, type Sesion } from "@/lib/auth";
import { db, getInsumos, type EstadoItem } from "@/lib/db";
import { interpretarPedido, itemSchema, type Interpretacion } from "@/lib/ai";

export async function login(_prev: { error?: string } | undefined, formData: FormData) {
  const pin = String(formData.get("pin") ?? "");
  let sesion: Sesion | null = null;
  try {
    sesion = await sesionParaPin(pin);
  } catch (e) {
    console.error("login", e);
    return { error: "No se pudo verificar el PIN. Probá de nuevo en un momento." };
  }
  if (!sesion) {
    await new Promise((r) => setTimeout(r, 800)); // frena a quien prueba PIN al azar
    return { error: "El PIN no es correcto. Pedíselo a la Gerencia de Operaciones." };
  }
  await iniciarSesion(sesion);
  redirect("/");
}

export async function salir() {
  await cerrarSesion();
  redirect("/");
}

async function guard(): Promise<Sesion> {
  const s = await getSesion();
  if (!s) throw new Error("Tu sesión venció. Volvé a la página de inicio e ingresá el PIN.");
  return s;
}

export async function interpretar(
  texto: string,
): Promise<{ ok: true; data: Interpretacion } | { ok: false; error: string }> {
  try {
    await guard();
    const limpio = texto.trim();
    if (limpio.length < 3) return { ok: false, error: "Escribí qué falta en la sede." };
    if (limpio.length > 2000) return { ok: false, error: "El texto es muy largo. Dividilo en dos pedidos." };
    const catalogo = await getInsumos();
    const data = await interpretarPedido(limpio, catalogo);
    return { ok: true, data };
  } catch (e) {
    console.error("interpretar", e);
    return { ok: false, error: "No pude interpretar el pedido. Probá de nuevo en un momento o cargá los ítems a mano." };
  }
}

const pedidoSchema = z.object({
  sede_id: z.string().min(1, "Elegí la sede."),
  sector: z.string().trim().min(2, "Escribí el sector.").max(80),
  solicitante: z.string().trim().min(2, "Escribí tu nombre.").max(80),
  autoriza: z.string().trim().min(2, "Escribí quién autoriza el pedido.").max(80),
  texto_original: z.string().max(2000),
  items: z.array(itemSchema.extend({ descripcion: z.string().trim().min(1) })).min(1, "El pedido no tiene ítems."),
});

export async function confirmarPedido(
  input: z.infer<typeof pedidoSchema>,
): Promise<{ ok: true; id: number } | { ok: false; error: string }> {
  try {
    const sesion = await guard();
    // Un PIN de sede solo puede pedir para su propia sede, diga lo que diga el formulario.
    const parsed = pedidoSchema.safeParse(sesion.rol === "sede" ? { ...input, sede_id: sesion.sedeId } : input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Revisá el pedido." };
    const p = parsed.data;
    const client = db();
    const { data: pedido, error } = await client
      .from("pedidos")
      .insert({ sede_id: p.sede_id, sector: p.sector, solicitante: p.solicitante, autoriza: p.autoriza, texto_original: p.texto_original })
      .select("id")
      .single();
    if (error) throw error;
    const { error: e2 } = await client.from("pedido_items").insert(
      p.items.map((i) => ({
        pedido_id: pedido.id,
        insumo_id: i.insumo_id,
        descripcion: i.descripcion,
        cantidad: i.cantidad,
        unidad: i.unidad,
        caracteristicas: i.caracteristicas,
        urgencia: i.urgencia,
        clasificacion: "no_productiva",
        tipo: "habitual",
      })),
    );
    if (e2) throw e2;
    revalidatePath("/compras");
    revalidatePath("/mis-pedidos");
    return { ok: true, id: pedido.id };
  } catch (e) {
    console.error("confirmarPedido", e);
    return { ok: false, error: "No se pudo guardar el pedido. Probá de nuevo." };
  }
}

const estados: EstadoItem[] = ["pendiente", "comprado", "entregado", "rechazado"];

export async function cambiarEstado(itemIds: number[], estado: EstadoItem) {
  const sesion = await guard();
  if (sesion.rol !== "admin") throw new Error("Solo Compras puede cambiar el estado de un pedido.");
  if (!estados.includes(estado) || itemIds.length === 0) return;
  const { error } = await db()
    .from("pedido_items")
    .update({ estado, actualizado_en: new Date().toISOString() })
    .in("id", itemIds);
  if (error) throw error;
  revalidatePath("/compras");
  revalidatePath("/mis-pedidos");
}
