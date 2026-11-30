import { Suspense } from "react";
import Link from "next/link";
import { requireCompras } from "@/lib/auth";
import { db, pedidosDePrueba, type EstadoItem } from "@/lib/db";
import { cambiarEstado, rechazar } from "@/app/actions";
import { Header } from "@/components/Header";
import { RechazarForm } from "@/components/RechazarForm";

type Urgencia = "urgente" | "mediana" | "no_urgente";
type Row = {
  id: number;
  descripcion: string;
  cantidad: number;
  unidad: string;
  caracteristicas: string;
  urgencia: Urgencia;
  estado: EstadoItem;
  motivo_rechazo: string | null;
  pedido: { id: number; sector: string; solicitante: string; autoriza: string; creado_en: string; sede: { id: string; nombre: string } };
};

type Tab = EstadoItem | "todos";
const TABS: { id: Tab; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "pendiente", label: "Pendientes" },
  { id: "comprado", label: "Comprados" },
  { id: "entregado", label: "Entregados" },
  { id: "rechazado", label: "Rechazados" },
];

// Semáforo del estado: la línea entera lleva el color, con una barra a la izquierda y la etiqueta escrita.
const ESTADO: Record<EstadoItem, { label: string; fila: string; barra: string; pill: string; li: string }> = {
  pendiente: { label: "Pedido", fila: "bg-warn-soft", barra: "shadow-[inset_5px_0_0_var(--warn)]", pill: "border border-line bg-surface text-fg", li: "border-warn bg-warn-soft" },
  comprado: { label: "Comprado", fila: "bg-brand-soft", barra: "shadow-[inset_5px_0_0_var(--brand)]", pill: "border border-line bg-surface text-fg", li: "border-brand bg-brand-soft" },
  entregado: { label: "Entregado", fila: "bg-ok-soft", barra: "shadow-[inset_5px_0_0_var(--ok)]", pill: "border border-line bg-surface text-fg", li: "border-ok bg-ok-soft" },
  rechazado: { label: "Rechazado", fila: "bg-bad-soft", barra: "shadow-[inset_5px_0_0_var(--bad)]", pill: "border border-line bg-surface text-fg", li: "border-bad bg-bad-soft" },
};
const ORDEN_ESTADO: Record<EstadoItem, number> = { pendiente: 0, comprado: 1, entregado: 2, rechazado: 3 };

function Pill({ e }: { e: EstadoItem }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${ESTADO[e].pill}`}>{ESTADO[e].label}</span>;
}

const SIGUIENTE: Partial<Record<EstadoItem, { estado: EstadoItem; label: string }>> = {
  pendiente: { estado: "comprado", label: "Marcar comprado" },
  comprado: { estado: "entregado", label: "Marcar entregado" },
  rechazado: { estado: "pendiente", label: "Volver a pendiente" },
};

const PESO: Record<Urgencia, number> = { urgente: 0, mediana: 1, no_urgente: 2 };

const fecha = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Argentina/Buenos_Aires",
});

const fmtCant = (n: number) => (Number.isInteger(n) ? String(n) : n.toLocaleString("es-AR"));

// La urgencia va con forma (no con color) para no confundirse con el semáforo del estado.
const URG: Record<Urgencia, { forma: string; label: string }> = {
  urgente: { forma: "▲", label: "Urgente" },
  mediana: { forma: "◆", label: "Mediana" },
  no_urgente: { forma: "○", label: "No urgente" },
};

function Urg({ u }: { u: Urgencia }) {
  return (
    <span className={`ml-2 inline-flex items-center gap-1 whitespace-nowrap text-xs ${u === "urgente" ? "font-bold text-fg" : "font-medium text-muted"}`}>
      <span aria-hidden="true" className={u === "urgente" ? "text-sm" : ""}>{URG[u].forma}</span>
      {URG[u].label}
    </span>
  );
}

async function ComprasContent({ searchParams }: { searchParams: PageProps<"/compras">["searchParams"] }) {
  const sesion = await requireCompras();
  const editable = sesion.rol === "admin"; // el visor (revisión entre pares) solo mira
  const sp = await searchParams;
  const estado: Tab = TABS.find((t) => t.id === sp.estado)?.id ?? "pendiente";

  let query = db()
    .from("pedido_items")
    .select(
      "id, descripcion, cantidad, unidad, caracteristicas, urgencia, estado, motivo_rechazo, pedido:pedidos!inner(id, sector, solicitante, autoriza, creado_en, sede:sedes!inner(id, nombre))",
    );
  if (estado !== "todos") query = query.eq("estado", estado);
  if (!editable) query = query.in("pedido_id", await pedidosDePrueba());
  const { data, error } = await query.order("id", { ascending: false }).limit(500);
  if (error) throw error;
  const rows = data as unknown as Row[];

  type Grupo = { descripcion: string; unidad: string; estado: EstadoItem; total: number; urgencia: Urgencia; ids: number[]; sedes: Map<string, number>; motivos: Set<string> };
  const porArticulo = new Map<string, Grupo>();
  for (const r of rows) {
    const k = `${r.descripcion.toLowerCase()}|${r.unidad.toLowerCase()}|${r.estado}`;
    const g: Grupo = porArticulo.get(k) ?? { descripcion: r.descripcion, unidad: r.unidad, estado: r.estado, total: 0, urgencia: "no_urgente", ids: [], sedes: new Map<string, number>(), motivos: new Set<string>() };
    g.total += Number(r.cantidad);
    if (PESO[r.urgencia] < PESO[g.urgencia]) g.urgencia = r.urgencia;
    g.ids.push(r.id);
    if (r.motivo_rechazo) g.motivos.add(r.motivo_rechazo);
    g.sedes.set(r.pedido.sede.nombre, (g.sedes.get(r.pedido.sede.nombre) ?? 0) + Number(r.cantidad));
    porArticulo.set(k, g);
  }
  const consolidado = [...porArticulo.values()].sort((a, b) => ORDEN_ESTADO[a.estado] - ORDEN_ESTADO[b.estado] || PESO[a.urgencia] - PESO[b.urgencia] || a.descripcion.localeCompare(b.descripcion));

  type PedidoAgr = { id: number; sector: string; solicitante: string; autoriza: string; creado_en: string; items: Row[] };
  const porSede = new Map<string, { nombre: string; pedidos: Map<number, PedidoAgr> }>();
  for (const r of rows) {
    const s = porSede.get(r.pedido.sede.id) ?? { nombre: r.pedido.sede.nombre, pedidos: new Map<number, PedidoAgr>() };
    const p = s.pedidos.get(r.pedido.id) ?? { ...r.pedido, items: [] };
    p.items.push(r);
    s.pedidos.set(r.pedido.id, p);
    porSede.set(r.pedido.sede.id, s);
  }

  const urgentes = rows.filter((r) => r.urgencia === "urgente").length;
  const hayAcciones = editable && rows.some((r) => SIGUIENTE[r.estado] || r.estado === "pendiente");

  return (
    <div className="grid grid-cols-1 gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand">Departamento de Compras</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-brand-deep sm:text-4xl">Pedidos de las sedes</h1>
        </div>
        <nav className="inline-flex max-w-full overflow-x-auto rounded-full bg-surface p-1 shadow-soft" aria-label="Estado">
          {TABS.map((t) => (
            <Link
              key={t.id}
              href={`/compras?estado=${t.id}`}
              aria-current={t.id === estado ? "page" : undefined}
              className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition-colors sm:px-4 ${t.id === estado ? "bg-brand text-brand-fg" : "text-muted hover:text-fg"}`}
            >
              {t.label}
            </Link>
          ))}
        </nav>
      </div>

      {!editable && (
        <p className="rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-muted">
          <span className="font-semibold text-fg">Acceso de prueba, solo lectura.</span> Ves los pedidos de demostración y los de la Sede de prueba. Compras, desde su acceso, marca cada artículo como comprado o entregado, o lo rechaza con un motivo.
        </p>
      )}

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted" aria-label="Referencias">
        <span className="flex flex-wrap items-center gap-2">Estado: {(Object.keys(ESTADO) as EstadoItem[]).map((e) => <Pill key={e} e={e} />)}</span>
        <span className="flex flex-wrap items-center gap-3">Urgencia: {(Object.keys(URG) as Urgencia[]).map((u) => <span key={u}><span aria-hidden="true">{URG[u].forma}</span> {URG[u].label}</span>)}</span>
      </div>

      <section className="grid grid-cols-3 gap-3">
        <Stat label="Artículos" value={rows.length} />
        <Stat label="Urgentes" value={urgentes} alerta={urgentes > 0} />
        <Stat label="Sedes" value={porSede.size} />
      </section>

      {rows.length === 0 ? (
        <div className="grid place-items-center gap-2 rounded-3xl border border-dashed border-line bg-surface px-6 py-14 text-center">
          <p className="font-display text-lg font-bold">No hay artículos {TABS.find((t) => t.id === estado)?.label.toLowerCase()}</p>
          <p className="max-w-sm text-muted">Cuando una sede confirme un pedido, aparece acá sumado por artículo y por sede.</p>
        </div>
      ) : (
        <>
          <section className="grid grid-cols-1 gap-3">
            <h2 className="font-display text-xl font-bold">Por sede</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {[...porSede.entries()].map(([id, s]) => (
                <article key={id} className="grid content-start gap-4 rounded-3xl border border-line bg-surface p-5 shadow-soft">
                  <h3 className="font-display text-lg font-bold text-brand-deep">{s.nombre}</h3>
                  {[...s.pedidos.values()].map((p) => (
                    <div key={p.id} className="grid gap-2 border-t border-line pt-4 first:border-t-0 first:pt-0">
                      <p className="text-xs text-muted">
                        Pedido #{p.id} · {fecha.format(new Date(p.creado_en))}
                        <br />
                        {p.sector} · Pide {p.solicitante} · Autoriza {p.autoriza}
                      </p>
                      <ul className="grid gap-2 text-sm">
                        {p.items.map((i) => {
                          const siguiente = SIGUIENTE[i.estado];
                          return (
                          <li key={i.id} className={`flex flex-wrap items-baseline justify-between gap-2 rounded-xl border-l-[5px] px-3 py-2 ${ESTADO[i.estado].li}`}>
                            <span className="min-w-0">
                              <span className="font-medium">{fmtCant(Number(i.cantidad))} {i.unidad}</span> · {i.descripcion}
                              <Urg u={i.urgencia} />
                              {i.caracteristicas && <span className="block text-xs text-muted">{i.caracteristicas}</span>}
                              {i.estado === "rechazado" && i.motivo_rechazo && <span className="block text-xs font-medium text-bad">Motivo: {i.motivo_rechazo}</span>}
                            </span>
                            <span className="flex flex-wrap items-center gap-3">
                              <Pill e={i.estado} />
                              {editable && siguiente && (
                                <form action={cambiarEstado.bind(null, [i.id], siguiente.estado)}>
                                  <button className="text-xs font-semibold text-brand hover:underline">{siguiente.label}</button>
                                </form>
                              )}
                              {editable && i.estado === "pendiente" && <RechazarForm action={rechazar.bind(null, [i.id])} />}
                            </span>
                          </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </article>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-1 gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold">Por artículo</h2>
              {/* <a> y no <Link>: es una descarga, no una página */}
              <a href={`/compras/exportar?estado=${estado}`} download className="btn-ghost text-sm">
                <span aria-hidden="true">↓</span> Exportar a Excel
              </a>
            </div>
            <div className="relative overflow-x-auto rounded-3xl border border-line bg-surface shadow-soft">
              <table className="w-full text-sm">
                <thead className="bg-surface-2 text-left text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Artículo</th>
                    <th className="px-4 py-3 font-semibold">Estado</th>
                    <th className="px-4 py-3 text-right font-semibold">Total</th>
                    <th className="px-4 py-3 font-semibold">Por sede</th>
                    {hayAcciones && <th className="px-4 py-3"><span className="sr-only">Acción</span></th>}
                  </tr>
                </thead>
                <tbody>
                  {consolidado.map((g) => {
                    const siguiente = SIGUIENTE[g.estado];
                    return (
                    <tr key={g.ids.join("-")} className={`border-t border-line align-top ${ESTADO[g.estado].fila}`}>
                      <td className={`px-4 py-3 font-medium ${ESTADO[g.estado].barra}`}>
                        {g.descripcion}<Urg u={g.urgencia} />
                        {g.motivos.size > 0 && <span className="block text-xs font-medium text-bad">Motivo: {[...g.motivos].join(" · ")}</span>}
                      </td>
                      <td className="px-4 py-3"><Pill e={g.estado} /></td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <span className="font-semibold">{fmtCant(g.total)}</span> <span className="text-muted">{g.unidad}</span>
                      </td>
                      <td className="px-4 py-3 text-muted">{[...g.sedes.entries()].map(([s, c]) => `${s} ${fmtCant(c)}`).join(" · ")}</td>
                      {hayAcciones && (
                        <td className="px-4 py-3 text-right">
                          <div className="flex flex-col items-end gap-2">
                            {siguiente && (
                              <form action={cambiarEstado.bind(null, g.ids, siguiente.estado)}>
                                <button className="whitespace-nowrap rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-brand shadow-soft hover:brightness-95">{siguiente.label}</button>
                              </form>
                            )}
                            {g.estado === "pendiente" && <RechazarForm action={rechazar.bind(null, g.ids)} cantidad={g.ids.length} boton="pill" flotante={false} />}
                          </div>
                        </td>
                      )}
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function Stat({ label, value, alerta = false }: { label: string; value: number; alerta?: boolean }) {
  return (
    <div className={`rounded-3xl p-4 shadow-soft sm:p-5 ${alerta ? "bg-bad-soft" : "bg-surface"}`}>
      <div className={`text-xs font-semibold uppercase tracking-wider ${alerta ? "text-bad" : "text-muted"}`}>{label}</div>
      <div className={`mt-1 font-display text-3xl font-bold ${alerta ? "text-bad" : "text-accent-ink"}`}>{value}</div>
    </div>
  );
}

export default function ComprasPage(props: PageProps<"/compras">) {
  return (
    <>
      <Header seccion="compras" />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
        <Suspense fallback={<p className="py-10 text-center text-muted">Cargando…</p>}>
          <ComprasContent searchParams={props.searchParams} />
        </Suspense>
      </main>
    </>
  );
}
