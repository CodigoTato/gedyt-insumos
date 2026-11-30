import ExcelJS from "exceljs";
import { getSesion } from "@/lib/auth";
import { db, pedidosDePrueba, type EstadoItem } from "@/lib/db";

// Exportar a Excel (pedido de Compras, 27/11/2026): baja lo que se ve en el tablero para armar
// el pedido a cada proveedor y, más adelante, importarlo en Calypso. Respeta la solapa elegida (?estado=).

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
  pedido: { id: number; sector: string; solicitante: string; autoriza: string; creado_en: string; sede: { nombre: string; orden: number } };
};

const ESTADOS: (EstadoItem | "todos")[] = ["todos", "pendiente", "comprado", "entregado", "rechazado"];
const ESTADO_LABEL: Record<EstadoItem, string> = { pendiente: "Pedido", comprado: "Comprado", entregado: "Entregado", rechazado: "Rechazado" };
const URG_LABEL: Record<Urgencia, string> = { urgente: "Urgente", mediana: "Mediana", no_urgente: "No urgente" };
const PESO: Record<Urgencia, number> = { urgente: 0, mediana: 1, no_urgente: 2 };
const ORDEN_ESTADO: Record<EstadoItem, number> = { pendiente: 0, comprado: 1, entregado: 2, rechazado: 3 };

const fechaHora = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Argentina/Buenos_Aires",
});
const hoy = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires" }).format(new Date());

function encabezado(ws: ExcelJS.Worksheet) {
  const fila = ws.getRow(1);
  fila.font = { bold: true, color: { argb: "FFFFFFFF" } };
  fila.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1E3E6B" } };
  ws.views = [{ state: "frozen", ySplit: 1 }];
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: ws.columnCount } };
}

export async function GET(request: Request) {
  const sesion = await getSesion();
  if (sesion?.rol !== "admin" && sesion?.rol !== "visor") return new Response("Solo Compras puede exportar los pedidos.", { status: 401 });

  const pedido = new URL(request.url).searchParams.get("estado");
  const estado = ESTADOS.find((e) => e === pedido) ?? "pendiente";

  let query = db()
    .from("pedido_items")
    .select(
      "id, descripcion, cantidad, unidad, caracteristicas, urgencia, estado, motivo_rechazo, pedido:pedidos!inner(id, sector, solicitante, autoriza, creado_en, sede:sedes!inner(nombre, orden))",
    );
  if (estado !== "todos") query = query.eq("estado", estado);
  if (sesion.rol === "visor") query = query.in("pedido_id", await pedidosDePrueba()); // solo datos de prueba
  const { data, error } = await query.order("id", { ascending: false }).limit(2000);
  if (error) {
    console.error("exportar", error);
    return new Response("No se pudo armar el Excel. Probá de nuevo.", { status: 500 });
  }
  const rows = data as unknown as Row[];

  // Sedes presentes, en el orden del Formulario de requerimiento: una columna por sede.
  const sedes = [...new Map(rows.map((r) => [r.pedido.sede.nombre, r.pedido.sede.orden])).entries()]
    .sort((a, b) => a[1] - b[1])
    .map(([nombre]) => nombre);

  // Misma suma que el tablero: por artículo, unidad y estado.
  type Grupo = { descripcion: string; unidad: string; estado: EstadoItem; urgencia: Urgencia; total: number; sedes: Map<string, number>; motivos: Set<string> };
  const grupos = new Map<string, Grupo>();
  for (const r of rows) {
    const k = `${r.descripcion.toLowerCase()}|${r.unidad.toLowerCase()}|${r.estado}`;
    const g = grupos.get(k) ?? { descripcion: r.descripcion, unidad: r.unidad, estado: r.estado, urgencia: "no_urgente", total: 0, sedes: new Map(), motivos: new Set() };
    const cant = Number(r.cantidad);
    g.total += cant;
    if (PESO[r.urgencia] < PESO[g.urgencia]) g.urgencia = r.urgencia;
    g.sedes.set(r.pedido.sede.nombre, (g.sedes.get(r.pedido.sede.nombre) ?? 0) + cant);
    if (r.motivo_rechazo) g.motivos.add(r.motivo_rechazo);
    grupos.set(k, g);
  }
  const consolidado = [...grupos.values()].sort(
    (a, b) => ORDEN_ESTADO[a.estado] - ORDEN_ESTADO[b.estado] || PESO[a.urgencia] - PESO[b.urgencia] || a.descripcion.localeCompare(b.descripcion, "es"),
  );

  const wb = new ExcelJS.Workbook();
  wb.creator = "Insumos de sedes Gedyt";
  wb.created = new Date();

  const ws1 = wb.addWorksheet("Por artículo");
  ws1.columns = [
    { header: "Artículo", key: "descripcion", width: 38 },
    { header: "Unidad", key: "unidad", width: 12 },
    { header: "Estado", key: "estado", width: 12 },
    { header: "Urgencia", key: "urgencia", width: 12 },
    { header: "Total", key: "total", width: 9 },
    ...sedes.map((s, i) => ({ header: s, key: `sede${i}`, width: Math.max(10, s.length + 2) })),
    { header: "Motivo del rechazo", key: "motivo", width: 40 },
  ];
  for (const g of consolidado) {
    const fila: Record<string, string | number | null> = {
      descripcion: g.descripcion,
      unidad: g.unidad,
      estado: ESTADO_LABEL[g.estado],
      urgencia: URG_LABEL[g.urgencia],
      total: g.total,
      motivo: [...g.motivos].join(" · ") || null,
    };
    sedes.forEach((s, i) => (fila[`sede${i}`] = g.sedes.get(s) ?? null));
    ws1.addRow(fila);
  }
  encabezado(ws1);

  const ws2 = wb.addWorksheet("Detalle");
  ws2.columns = [
    { header: "Sede", key: "sede", width: 22 },
    { header: "Pedido", key: "pedido", width: 9 },
    { header: "Fecha", key: "fecha", width: 18 },
    { header: "Sector", key: "sector", width: 18 },
    { header: "Pide", key: "pide", width: 20 },
    { header: "Autoriza", key: "autoriza", width: 20 },
    { header: "Artículo", key: "descripcion", width: 38 },
    { header: "Cantidad", key: "cantidad", width: 10 },
    { header: "Unidad", key: "unidad", width: 12 },
    { header: "Características", key: "caracteristicas", width: 30 },
    { header: "Urgencia", key: "urgencia", width: 12 },
    { header: "Estado", key: "estado", width: 12 },
    { header: "Motivo del rechazo", key: "motivo", width: 40 },
  ];
  const detalle = [...rows].sort(
    (a, b) => a.pedido.sede.orden - b.pedido.sede.orden || a.pedido.id - b.pedido.id || a.id - b.id,
  );
  for (const r of detalle) {
    ws2.addRow({
      sede: r.pedido.sede.nombre,
      pedido: r.pedido.id,
      fecha: fechaHora.format(new Date(r.pedido.creado_en)),
      sector: r.pedido.sector,
      pide: r.pedido.solicitante,
      autoriza: r.pedido.autoriza,
      descripcion: r.descripcion,
      cantidad: Number(r.cantidad),
      unidad: r.unidad,
      caracteristicas: r.caracteristicas || null,
      urgencia: URG_LABEL[r.urgencia],
      estado: ESTADO_LABEL[r.estado],
      motivo: r.motivo_rechazo,
    });
  }
  encabezado(ws2);

  const buffer = await wb.xlsx.writeBuffer();
  const sufijo = { todos: "todos", pendiente: "pendientes", comprado: "comprados", entregado: "entregados", rechazado: "rechazados" }[estado];
  const nombre = `pedidos-sedes-${sufijo}-${hoy()}.xlsx`;
  return new Response(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${nombre}"`,
      "Cache-Control": "no-store",
    },
  });
}
