import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";

// Acceso por PIN (decisión 23/11/2026): un PIN por sede y un PIN admin.
// La sesión es una cookie firmada con SESSION_SECRET: dice el rol y la sede, y nadie la puede falsificar a mano.

// "visor": acceso de prueba para la revisión entre pares. Ve el tablero de Compras en solo lectura
// y únicamente pedidos de demostración o de la Sede de prueba (nunca pedidos reales de Gedyt).
export type Sesion = { rol: "admin" } | { rol: "visor" } | { rol: "sede"; sedeId: string };

const COOKIE = "insumos_sesion";

function secreto() {
  const s = process.env.SESSION_SECRET;
  if (!s) throw new Error("Falta SESSION_SECRET");
  return s;
}

function firmar(datos: string) {
  return createHmac("sha256", secreto()).update(datos).digest("base64url");
}

function leer(valor: string | undefined): Sesion | null {
  if (!valor) return null;
  const [datos, firma] = valor.split(".");
  if (!datos || !firma) return null;
  const esperada = Buffer.from(firmar(datos));
  const recibida = Buffer.from(firma);
  if (esperada.length !== recibida.length || !timingSafeEqual(esperada, recibida)) return null;
  try {
    const s = JSON.parse(Buffer.from(datos, "base64url").toString());
    if (s?.rol === "admin") return { rol: "admin" };
    if (s?.rol === "visor") return { rol: "visor" };
    if (s?.rol === "sede" && typeof s.sedeId === "string") return { rol: "sede", sedeId: s.sedeId };
  } catch {}
  return null;
}

/** La sesión actual, o null si no entró. Lee la cookie: va dentro de un <Suspense>. */
export async function getSesion(): Promise<Sesion | null> {
  const jar = await cookies();
  return leer(jar.get(COOKIE)?.value);
}

export async function requireAuth(): Promise<Sesion> {
  const s = await getSesion();
  if (!s) redirect("/");
  return s;
}

/** Tablero de Compras: el admin (todo) o el visor (solo lectura, solo datos de prueba). */
export async function requireCompras(): Promise<{ rol: "admin" } | { rol: "visor" }> {
  const s = await requireAuth();
  if (s.rol === "sede") redirect("/");
  return s;
}

/** Busca de quién es el PIN. La tabla de accesos es privada: solo responde la función verificar_pin. */
export async function sesionParaPin(pin: string): Promise<Sesion | null> {
  const limpio = pin.trim();
  if (!/^\d{4,8}$/.test(limpio)) return null;
  const { data, error } = await db().rpc("verificar_pin", { p_pin: limpio });
  if (error) throw error;
  const fila = (data as { rol: string; sede_id: string | null }[] | null)?.[0];
  if (fila?.rol === "admin") return { rol: "admin" };
  if (fila?.rol === "visor") return { rol: "visor" };
  if (fila?.rol === "sede" && fila.sede_id) return { rol: "sede", sedeId: fila.sede_id };
  return null;
}

export async function iniciarSesion(s: Sesion) {
  const datos = Buffer.from(JSON.stringify(s)).toString("base64url");
  const jar = await cookies();
  jar.set(COOKIE, `${datos}.${firmar(datos)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 60,
    path: "/",
  });
}

export async function cerrarSesion() {
  const jar = await cookies();
  jar.delete(COOKIE);
}
