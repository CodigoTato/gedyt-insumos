import { Suspense } from "react";
import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { db, type EstadoItem } from "@/lib/db";
import { cambiarEstado } from "@/app/actions";
import { Header } from "@/components/Header";


type Row = {
  id: number;
  descripcion: string;
  cantidad: number;
  unidad: string;
  urgente: boolean;
  estado: EstadoItem;
  pedido: { id: number; solicitante: string; creado_en: string; sede: { id: string; nombre: string } };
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

const fecha = new Intl.DateTimeFormat("es-AR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Argentina/Buenos_Aires" });

function fmtCant(n: number) {
  return Number.isInteger(n) ? String(n) : n.toLocaleString("es-AR");
}

async function ComprasContent({ searchParams }: { searchParams: PageProps<"/compras">["searchParams"] }) {
  await requireAuth();
  const sp = await searchParams;
  const estado = (TABS.find((t) => t.id === sp.estado)?.id ?? "pendiente") as EstadoItem;

  const { data, error } = await db()
    .from("pedido_items")
    .select("id, descripcion, cantidad, unidad, urgente, estado, pedido:pedidos!inner(id, solicitante, creado_en, sede:sedes!inner(id, nombre))")
    .eq("estado", estado)
    .order("id", { ascending: false })
    .limit(500);
  if (error) throw error;
  const rows = data as unknown as Row[];

  // Consolidado por insumo
  type Grupo = { descripcion: string; unidad: string; total: number; urgente: boolean; ids: number[]; sedes: Map<string, number> };
  const porInsumo = new Map<string, Grupo>();
  for (const r of rows) {
    const k = `${r.descripcion.toLowerCase()}|${r.unidad.toLowerCase()}`;
    const g: Grupo = porInsumo.get(k) ?? { descripcion: r.descripcion, unidad: r.unidad, total: 0, urgente: false, ids: [], sedes: new Map<string, number>() };
    g.total += Number(r.cantidad);
    g.urgente ||= r.urgente;
    g.ids.push(r.id);
    g.sedes.set(r.pedido.sede.nombre, (g.sedes.get(r.pedido.sede.nombre) ?? 0) + Number(r.cantidad));
    porInsumo.set(k, g);
  }
  const consolidado = [...porInsumo.values()].sort((a, b) => Number(b.urgente) - Number(a.urgente) || a.descripcion.localeCompare(b.descripcion));

  // Por sede y pedido
  const porSede = new Map<string, { nombre: string; pedidos: Map<number, { id: number; solicitante: string; creado_en: string; items: Row[] }> }>();
  for (const r of rows) {
    const s = porSede.get(r.pedido.sede.id) ?? { nombre: r.pedido.sede.nombre, pedidos: new Map() };
    const p = s.pedidos.get(r.pedido.id) ?? { id: r.pedido.id, solicitante: r.pedido.solicitante, creado_en: r.pedido.creado_en, items: [] };
    p.items.push(r);
    s.pedidos.set(r.pedido.id, p);
    porSede.set(r.pedido.sede.id, s);
  }

  const urgentes = rows.filter((r) => r.urgente).length;
  const siguiente = SIGUIENTE[estado];

  return (
    <>
      <Header titulo="Tablero de Compras" />
      <main className="mx-auto grid max-w-5xl gap-8 px-4 py-6">
        <nav className="flex flex-wrap gap-2" aria-label="Estado">
          {TABS.map((t) => (
            <Link
              key={t.id}
              href={`/compras?estado=${t.id}`}
              className={`rounded-full border px-3 py-1 text-sm ${t.id === estado ? "border-accent bg-accent text-accent-fg" : "border-line bg-surface hover:border-accent"}`}
              aria-current={t.id === estado ? "page" : undefined}
            >
              {t.label}
            </Link>
          ))}
        </nav>

        <section className="grid grid-cols-3 gap-3">
          <Stat label="Ítems" value={rows.length} />
          <Stat label="Urgentes" value={urgentes} tone={urgentes ? "bad" : undefined} />
          <Stat label="Sedes" value={porSede.size} />
        </section>

        {rows.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line bg-surface p-6 text-center text-muted">
            No hay ítems {TABS.find((t) => t.id === estado)?.label.toLowerCase()}. Cuando una sede haga un pedido, aparece acá.
          </p>
        ) : (
          <>
            <section className="grid gap-3">
              <h2 className="font-display text-xl font-bold">Por insumo</h2>
              <div className="overflow-x-auto rounded-lg border border-line bg-surface">
                <table className="w-full text-sm">
                  <thead className="text-left text-xs uppercase tracking-wider text-muted">
                    <tr>
                      <th className="px-3 py-2 font-medium">Insumo</th>
                      <th className="px-3 py-2 text-right font-medium">Total</th>
                      <th className="px-3 py-2 font-medium">Por sede</th>
                      {siguiente && <th className="px-3 py-2" />}
                    </tr>
                  </thead>
                  <tbody>
                    {consolidado.map((g) => (
                      <tr key={g.ids.join("-")} className="border-t border-line align-top">
                        <td className="px-3 py-2">
                          <span className="font-medium">{g.descripcion}</span>
                          {g.urgente && <span className="ml-2 rounded bg-bad-soft px-1.5 py-0.5 text-xs font-medium text-bad">Urgente</span>}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-right">
                          <span className="font-medium">{fmtCant(g.total)}</span> <span className="text-muted">{g.unidad}</span>
                        </td>
                        <td className="px-3 py-2 text-muted">
                          {[...g.sedes.entries()].map(([s, c]) => `${s} ${fmtCant(c)}`).join(" · ")}
                        </td>
                        {siguiente && (
                          <td className="px-3 py-2 text-right">
                            <form action={cambiarEstado.bind(null, g.ids, siguiente.estado)}>
                              <button className="whitespace-nowrap rounded-md border border-accent px-2 py-1 text-xs font-medium text-accent hover:bg-accent-soft">
                                {siguiente.label}
                              </button>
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
                  <div key={id} className="grid content-start gap-3 rounded-lg border border-line bg-surface p-4">
                    <h3 className="font-display text-lg font-bold">{s.nombre}</h3>
                    {[...s.pedidos.values()].map((p) => (
                      <div key={p.id} className="grid gap-2 border-t border-line pt-3 first:border-t-0 first:pt-0">
                        <p className="text-xs text-muted">
                          Pedido #{p.id} · {p.solicitante} · {fecha.format(new Date(p.creado_en))}
                        </p>
                        <ul className="grid gap-1 text-sm">
                          {p.items.map((i) => (
                            <li key={i.id} className="flex flex-wrap items-baseline justify-between gap-2">
                              <span>
                                {fmtCant(Number(i.cantidad))} {i.unidad} · {i.descripcion}
                                {i.urgente && <span className="ml-2 text-xs font-medium text-bad">urgente</span>}
                              </span>
                              {siguiente && (
                                <form action={cambiarEstado.bind(null, [i.id], siguiente.estado)}>
                                  <button className="text-xs text-accent underline underline-offset-2">{siguiente.label}</button>
                                </form>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone?: "bad" }) {
  return (
    <div className={`rounded-lg border p-3 ${tone === "bad" ? "border-bad bg-bad-soft" : "border-line bg-surface"}`}>
      <div className="text-xs uppercase tracking-wider text-muted">{label}</div>
      <div className={`font-display text-2xl font-bold ${tone === "bad" ? "text-bad" : ""}`}>{value}</div>
    </div>
  );
}

export default function ComprasPage(props: PageProps<"/compras">) {
  return (
    <Suspense fallback={<p className="px-4 py-10 text-center text-muted">Cargando…</p>}>
      <ComprasContent searchParams={props.searchParams} />
    </Suspense>
  );
}
