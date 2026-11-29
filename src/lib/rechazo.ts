// Motivos de rechazo (pedido de Compras, 27/11/2026): que la sede sepa por qué no se compra algo,
// sin depender de un mail o un mensaje. Casos reales: aceite de oliva (no corresponde) y rollos de Postnet (los maneja Tesorería).

export const MOTIVOS_RECHAZO = [
  { id: "no_corresponde", label: "No corresponde pedirlo por este circuito" },
  { id: "otra_area", label: "Lo gestiona otra área" },
  { id: "repetido", label: "Pedido repetido o ya entregado" },
  { id: "otro", label: "Otro motivo" },
] as const;

export type MotivoRechazo = (typeof MOTIVOS_RECHAZO)[number]["id"];

/** Arma el texto que se guarda y ve la sede. Devuelve null si falta el detalle obligatorio. */
export function textoRechazo(motivo: string, detalle: string): string | null {
  const m = MOTIVOS_RECHAZO.find((x) => x.id === motivo);
  if (!m) return null;
  const d = detalle.trim().slice(0, 200);
  if (m.id === "otro") return d || null;
  return d ? `${m.label}: ${d}` : m.label;
}
