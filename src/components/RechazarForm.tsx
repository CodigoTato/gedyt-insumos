"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { MOTIVOS_RECHAZO } from "@/lib/rechazo";

type Estado = { error?: string; ok?: boolean } | undefined;

/** Botón "Rechazar" de Compras: abre un panel para elegir el motivo, que después ve la sede. */
export function RechazarForm({
  action,
  cantidad = 1,
  boton = "link",
  flotante = true,
}: {
  action: (prev: Estado, formData: FormData) => Promise<Estado>;
  cantidad?: number;
  boton?: "link" | "pill";
  /** false: el panel se abre dentro de la fila (para tablas con scroll, donde un panel flotante quedaría cortado). */
  flotante?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const ref = useRef<HTMLDetailsElement>(null);
  const [motivo, setMotivo] = useState("");

  useEffect(() => {
    if (state?.ok && ref.current) ref.current.open = false;
  }, [state]);

  return (
    <details ref={ref} className="relative">
      <summary
        className={`cursor-pointer list-none whitespace-nowrap text-xs font-semibold text-bad [&::-webkit-details-marker]:hidden ${
          boton === "pill" ? "rounded-full bg-surface px-3 py-1.5 shadow-soft hover:brightness-95" : "hover:underline"
        }`}
      >
        Rechazar
      </summary>
      <form
        action={formAction}
        className={`relative ${flotante ? "sm:absolute sm:right-0 sm:z-20" : ""} mt-2 grid w-72 max-w-full gap-2 rounded-2xl border border-line bg-surface p-4 text-left text-sm shadow-soft`}
      >
        <p className="font-semibold text-fg">
          {cantidad > 1 ? `Rechazar en los ${cantidad} pedidos` : "Rechazar artículo"}
        </p>
        <label className="grid gap-1">
          <span className="text-xs font-medium text-muted">Motivo (lo ve la sede)</span>
          <select name="motivo" required value={motivo} onChange={(e) => setMotivo(e.target.value)} className="field py-2 text-sm">
            <option value="" disabled>Elegí un motivo</option>
            {MOTIVOS_RECHAZO.map((m) => (
              <option key={m.id} value={m.id}>{m.label}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1">
          <span className="text-xs font-medium text-muted">{motivo === "otro" ? "¿Cuál es el motivo?" : "Detalle (opcional)"}</span>
          <input name="detalle" required={motivo === "otro"} maxLength={200} placeholder="Ej.: lo coordina Tesorería" className="field py-2 text-sm" />
        </label>
        {state?.error && <p className="rounded-xl bg-bad-soft px-3 py-2 text-xs text-bad" role="alert">{state.error}</p>}
        <button disabled={pending} className="mt-1 rounded-full bg-bad px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {pending ? "Rechazando…" : "Confirmar rechazo"}
        </button>
      </form>
    </details>
  );
}
