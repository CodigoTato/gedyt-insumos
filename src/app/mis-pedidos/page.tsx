import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { db, getSedes, type EstadoItem } from "@/lib/db";
import { Header } from "@/components/Header";

// Pantalla del coordinador: lo que pidió su sede y en qué estado está cada artículo.
// La sede sale de la sesión (el PIN), nunca de la URL.

type Item = { id: number; descripcion: string; cantidad: number; unidad: string; urgencia: string; estado: EstadoItem; motivo_rechazo: string | null };
type Pedido = { id: number; sector: string; solicitante: string; creado_en: string; items: Item[] };

const ESTADO: Record<EstadoItem, { label: string; clase: string }> = {
  pendiente: { label: "Pendiente", clase: "bg-warn-soft text-warn" },
  comprado: { label: "Comprado", clase: "bg-brand-soft text-brand" },
  entregado: { label: "Entregado", clase: "bg-ok-soft text-ok" },
  rechazado: { label: "Rechazado", clase: "bg-bad-soft text-bad" },
};

const fecha = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Argentina/Buenos_Aires",
});

const fmtCant = (n: number) => (Number.isInteger(n) ? String(n) : n.toLocaleString("es-AR"));

async function MisPedidosContent() {
  const sesion = await requireAuth();
  if (sesion.rol !== "sede") redirect("/compras");

  const [sedes, { data, error }] = await Promise.all([
    getSedes(),
    db()
      .from("pedidos")
      .select("id, sector, solicitante, creado_en, items:pedido_items(id, descripcion, cantidad, unidad, urgencia, estado, motivo_rechazo)")
      .eq("sede_id", sesion.sedeId)
      .order("creado_en", { ascending: false })
      .limit(30),
  ]);
  if (error) throw error;
  const pedidos = data as unknown as Pedido[];
  const sede = sedes.find((s) => s.id === sesion.sedeId)?.nombre ?? "";
  const pendientes = pedidos.flatMap((p) => p.items).filter((i) => i.estado === "pendiente").length;

  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand">Sede {sede}</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-brand-deep sm:text-4xl">Mis pedidos</h1>
          <p className="mt-1 text-muted">
            {pedidos.length === 0
              ? "Todavía no hay pedidos de esta sede."
              : `${pendientes} ${pendientes === 1 ? "artículo pendiente" : "artículos pendientes"} de compra.`}
          </p>
        </div>
        <Link href="/pedir" className="btn-primary">Hacer un pedido</Link>
      </div>

      {pedidos.length === 0 ? (
        <div className="grid place-items-center gap-2 rounded-3xl border border-dashed border-line bg-surface px-6 py-14 text-center">
          <p className="font-display text-lg font-bold">Sin pedidos por ahora</p>
          <p className="max-w-sm text-muted">Cuando hagas un pedido, aparece acá con el estado de cada artículo.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {pedidos.map((p) => (
            <article key={p.id} className="grid gap-4 rounded-3xl border border-line bg-surface p-5 shadow-soft">
              <p className="text-xs text-muted">
                Pedido #{p.id} · {fecha.format(new Date(p.creado_en))} · {p.sector} · Pidió {p.solicitante}
              </p>
              <ul className="grid gap-2 text-sm">
                {p.items.map((i) => (
                  <li key={i.id} className="flex flex-wrap items-baseline justify-between gap-2 border-t border-line pt-2 first:border-t-0 first:pt-0">
                    <span className="min-w-0">
                      <span className="font-medium">{fmtCant(Number(i.cantidad))} {i.unidad}</span> · {i.descripcion}
                      {i.estado === "rechazado" && i.motivo_rechazo && (
                        <span className="block text-xs font-medium text-bad">Motivo del rechazo: {i.motivo_rechazo}</span>
                      )}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ESTADO[i.estado].clase}`}>{ESTADO[i.estado].label}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MisPedidosPage() {
  return (
    <>
      <Header seccion="mis-pedidos" />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
        <Suspense fallback={<p className="py-10 text-center text-muted">Cargando…</p>}>
          <MisPedidosContent />
        </Suspense>
      </main>
    </>
  );
}
