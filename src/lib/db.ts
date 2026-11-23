import "server-only";
import { createClient } from "@supabase/supabase-js";

export function db() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Faltan SUPABASE_URL o SUPABASE_PUBLISHABLE_KEY");
  return createClient(url, key, { auth: { persistSession: false } });
}

export type Sede = { id: string; nombre: string };
export type Insumo = { id: number; nombre: string; unidad: string; categoria: string };
export type EstadoItem = "pendiente" | "comprado" | "entregado" | "rechazado";

export async function getSedes(): Promise<Sede[]> {
  const { data, error } = await db().from("sedes").select("id, nombre").order("orden");
  if (error) throw error;
  return data;
}

export async function getInsumos(): Promise<Insumo[]> {
  const { data, error } = await db()
    .from("insumos")
    .select("id, nombre, unidad, categoria")
    .eq("activo", true)
    .order("categoria")
    .order("nombre");
  if (error) throw error;
  return data;
}
