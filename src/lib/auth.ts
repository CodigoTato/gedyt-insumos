import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash } from "node:crypto";

const COOKIE = "insumos_pin";

function hash(pin: string) {
  return createHash("sha256").update(`gedyt-insumos:${pin}`).digest("hex");
}

export async function isAuthed() {
  const jar = await cookies(); // siempre se lee: hace que la página se arme en cada pedido, con datos frescos
  const pin = process.env.APP_PIN;
  if (!pin) return process.env.NODE_ENV !== "production"; // sin PIN: libre en local, cerrado en producción
  return jar.get(COOKIE)?.value === hash(pin);
}

export async function requireAuth() {
  if (!(await isAuthed())) redirect("/");
}

export async function setAuthCookie() {
  const pin = process.env.APP_PIN ?? "";
  const jar = await cookies();
  jar.set(COOKIE, hash(pin), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 60,
    path: "/",
  });
}

export function pinMatches(input: string) {
  return !!process.env.APP_PIN && input.trim() === process.env.APP_PIN;
}
