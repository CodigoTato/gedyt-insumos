import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db, type EstadoItem } from "@/lib/db";
import { cambiarEstado } from "@/app/actions";
import { Header } from "@/components/Header";

type Urgencia = "urgente" | "mediana" | "no_urgente";
type Row = {
  id: number;
  descripcion: string;
  cantidad: number;
  unidad: string;
  caracteristicas: string;
  urgencia: Urgencia;
  estado: EstadoItem;
  pedido: { id: number; sector: string; solicitante: string; autoriza: string; creado_en: string; sede: { id: string; nombre: string } };
};

const TABS: { id: EstadoItem; label: string }[] = [
  { id: "pendiente", label: "Pendientes" },
  { id: "comprado", label: "Comprados" },
  { id: "entregado", label: "Entregados" },
];

const SIGUIENTE: Partial<Record<EstadoItem, { estado: EstadoItem; label: string }>> = {
  pendiente: { estado: "comprado", label: "Marcar comprado" },
  comprado: { estado: "entregado", label: "Marcar entregado" },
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

function Urg({ u }: { u: Urgencia }) {
  if (u === "no_urgente") return null;
  return (
    <span className={`ml-2 inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${u === "urgente" ? "bg-bad-soft text-bad" : "bg-warn-soft text-warn"}`}>
      {u === "urgente" ? "Urgente" : "Mediana"}
    </span>
  );
}

async function ComprasContent({ searchParams }: { searchParams: PageProps<"/compras">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const estado = (TABS.find((t) => t.id === sp.estado)?.id ?? "pendiente") as EstadoItem;

  const { data, error } = await db()
    .from("pedido_items")
    .select(
      "id, descripcion, cantidad, unidad, caracteristicas, urgencia, estado, pedido:pedidos!inner(id, sector, solicitante, autoriza, creado_en, sede:sedes!inner(id, nombre))",
    )
    .eq("estado", estado)
    .order("id", { ascending: false })
    .limit(500);
  if (error) throw error;
  const rows = data as unknown as Row[];

  type Grupo = { descripcion: string; unidad: string; total: number; urgencia: Urgencia; ids: number[]; sedes: Map<string, number> };
  const porArticulo = new Map<string, Grupo>();
  for (const r of rows) {
    const k = `${r.descripcion.toLowerCase()}|${r.unidad.toLowerCase()}`;
    const g: Grupo = porArticulo.get(k) ?? { descripcion: r.descripcion, unidad: r.unidad, total: 0, urgencia: "no_urgente", ids: [], sedes: new Map<string, number>() };
    g.total += Number(r.cantidad);
    if (PESO[r.urgencia] < PESO[g.urgencia]) g.urgencia = r.urgencia;
    g.ids.push(r.id);
    g.sedes.set(r.pedido.sede.nombre, (g.sedes.get(r.pedido.sede.nombre) ?? 0) + Number(r.cantidad));
    porArticulo.set(k, g);
  }
  const consolidado = [...porArticulo.values()].sort((a, b) => PESO[a.urgencia] - PESO[b.urgencia] || a.descripcion.localeCompare(b.descripcion));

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
  const siguiente = SIGUIENTE[estado];

  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand">Departamento de Compras</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-brand-deep sm:text-4xl">Pedidos de las sedes</h1>
        </div>
        <nav className="inline-flex rounded-full bg-surface p-1 shadow-soft" aria-label="Estado">
          {TABS.map((t) => (
            <Link
              key={t.id}
              href={`/compras?estado=${t.id}`}
              aria-current={t.id === estado ? "page" : undefined}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${t.id === estado ? "bg-brand text-brand-fg" : "text-muted hover:text-fg"}`}
            >
              {t.label}
            </Link>
          ))}
        </nav>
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
          <section className="grid gap-3">
            <h2 className="font-display text-xl font-bold">Por artículo</h2>
            <div className="overflow-x-auto rounded-3xl border border-line bg-surface shadow-soft">
              <table className="w-full text-sm">
                <thead className="bg-surface-2 text-left text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Artículo</th>
                    <th className="px-4 py-3 text-right font-semibold">Total</th>
                    <th className="px-4 py-3 font-semibold">Por sede</th>
                    {siguiente && <th className="px-4 py-3"><span className="sr-only">Acción</span></th>}
                  </tr>
                </thead>
                <tbody>
                  {consolidado.map((g) => (
                    <tr key={g.ids.join("-")} className="border-t border-line align-top">
                      <td className="px-4 py-3 font-medium">{g.descripcion}<Urg u={g.urgencia} /></td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <span className="font-semibold">{fmtCant(g.total)}</span> <span className="text-muted">{g.unidad}</span>
                      </td>
                      <td className="px-4 py-3 text-muted">{[...g.sedes.entries()].map(([s, c]) => `${s} ${fmtCant(c)}`).join(" · ")}</td>
                      {siguiente && (
                        <td className="px-4 py-3 text-right">
                          <form action={cambiarEstado.bind(null, g.ids, siguiente.estado)}>
                            <button className="whitespace-nowrap rounded-full bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand hover:brightness-95">{siguiente.label}</button>
                          </form>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="grid gap-3">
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
                        {p.items.map((i) => (
                          <li key={i.id} className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="min-w-0">
                              <span className="font-medium">{fmtCant(Number(i.cantidad))} {i.unidad}</span> · {i.descripcion}
                              <Urg u={i.urgencia} />
                              {i.caracteristicas && <span className="block text-xs text-muted">{i.caracteristicas}</span>}
                            </span>
                            {siguiente && (
                              <form action={cambiarEstado.bind(null, [i.id], siguiente.estado)}>
                                <button className="text-xs font-semibold text-brand hover:underline">{siguiente.label}</button>
                              </form>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </article>
              ))}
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
