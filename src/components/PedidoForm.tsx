"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { confirmarPedido, interpretar } from "@/app/actions";
import type { Insumo, Sede } from "@/lib/db";

type Urgencia = "urgente" | "mediana" | "no_urgente";
type Item = {
  key: string;
  insumo_id: number | null;
  descripcion: string;
  cantidad: number;
  unidad: string;
  caracteristicas: string;
  urgencia: Urgencia;
};
type Derivado = { descripcion: string; motivo: "productiva" | "especial" };

const URGENCIAS: { id: Urgencia; label: string }[] = [
  { id: "urgente", label: "Urgente" },
  { id: "mediana", label: "Mediana" },
  { id: "no_urgente", label: "No urgente" },
];

const EJEMPLO =
  "Hola! En recepción falta yerba (2), azúcar y una caja de biromes azules. Se terminó el alcohol en gel. Ah, y se rompió la silla del consultorio 3.";

const CAMPOS = ["sede", "sector", "nombre", "autoriza"] as const;
type Campo = (typeof CAMPOS)[number];

let seq = 0;
const nuevaKey = () => `i${++seq}`;

export function PedidoForm({ sedes, insumos, sedeFija }: { sedes: Sede[]; insumos: Insumo[]; sedeFija: Sede | null }) {
  // Con PIN de sede, la sede viene fija y no se puede cambiar. Con PIN admin se elige.
  const sedeFijaId = sedeFija?.id;
  const [quien, setQuien] = useState<Record<Campo, string>>({ sede: sedeFijaId ?? "", sector: "", nombre: "", autoriza: "" });
  const [texto, setTexto] = useState("");
  const [items, setItems] = useState<Item[] | null>(null);
  const [derivados, setDerivados] = useState<Derivado[]>([]);
  const [dudas, setDudas] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [enviado, setEnviado] = useState<number | null>(null);
  const [interpretando, startInterpretar] = useTransition();
  const [guardando, startGuardar] = useTransition();

  // Recordar quién pide en este dispositivo. Se lee después de montar para no romper la hidratación.
  useEffect(() => {
    try {
      const guardado = JSON.parse(localStorage.getItem("insumos.quien") ?? "{}");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setQuien((q) => ({ ...q, ...guardado, ...(sedeFijaId ? { sede: sedeFijaId } : {}) }));
    } catch {}
  }, [sedeFijaId]);

  function setCampo(c: Campo, v: string) {
    setQuien((q) => {
      const nuevo = { ...q, [c]: v };
      try {
        localStorage.setItem("insumos.quien", JSON.stringify(nuevo));
      } catch {}
      return nuevo;
    });
  }

  function onInterpretar() {
    setError(null);
    startInterpretar(async () => {
      const r = await interpretar(texto);
      if (!r.ok) {
        setError(r.error);
        return;
      }
      setItems(r.data.items.map((i) => ({ ...i, key: nuevaKey() })));
      setDerivados(r.data.derivados);
      setDudas(r.data.dudas);
    });
  }

  const actualizar = (key: string, patch: Partial<Item>) =>
    setItems((prev) => prev?.map((i) => (i.key === key ? { ...i, ...patch } : i)) ?? null);

  function elegirInsumo(key: string, value: string) {
    const ins = insumos.find((i) => String(i.id) === value);
    if (ins) actualizar(key, { insumo_id: ins.id, descripcion: ins.nombre, unidad: ins.unidad });
    else actualizar(key, { insumo_id: null });
  }

  function agregarFila() {
    setItems((prev) => [
      ...(prev ?? []),
      { key: nuevaKey(), insumo_id: null, descripcion: "", cantidad: 1, unidad: "unidad", caracteristicas: "", urgencia: "no_urgente" },
    ]);
  }

  function onConfirmar() {
    if (!items) return;
    setError(null);
    startGuardar(async () => {
      const r = await confirmarPedido({
        sede_id: quien.sede,
        sector: quien.sector,
        solicitante: quien.nombre,
        autoriza: quien.autoriza,
        texto_original: texto,
        items: items.map((i) => ({
          insumo_id: i.insumo_id,
          descripcion: i.descripcion,
          cantidad: i.cantidad,
          unidad: i.unidad,
          caracteristicas: i.caracteristicas,
          urgencia: i.urgencia,
        })),
      });
      if (!r.ok) {
        setError(r.error);
        return;
      }
      setEnviado(r.id);
    });
  }

  function reiniciar() {
    setTexto("");
    setItems(null);
    setDerivados([]);
    setDudas([]);
    setEnviado(null);
    setError(null);
  }

  const nombreSede = sedes.find((s) => s.id === quien.sede)?.nombre ?? "";
  const faltaQuien = CAMPOS.filter((c) => quien[c].trim().length < (c === "sede" ? 1 : 2));

  if (enviado) {
    return (
      <section className="grid justify-items-start gap-5 rounded-3xl border border-line bg-surface p-8 shadow-soft">
        <span className="grid size-12 place-items-center rounded-full bg-ok-soft text-2xl text-ok" aria-hidden>✓</span>
        <div>
          <h1 className="font-display text-2xl font-bold text-brand-deep">Pedido #{enviado} enviado a Compras</h1>
          <p className="mt-1 text-muted">
            {items?.length} {items?.length === 1 ? "artículo" : "artículos"} para {nombreSede}. Compras ya lo ve en su tablero.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button onClick={reiniciar} className="btn-primary">Hacer otro pedido</button>
          {sedeFija && (
            <Link href="/mis-pedidos" className="rounded-full border border-line px-5 py-2.5 font-semibold text-brand hover:bg-surface-2">
              Ver mis pedidos
            </Link>
          )}
        </div>
      </section>
    );
  }

  const listoParaConfirmar =
    !!items && items.length > 0 && faltaQuien.length === 0 && items.every((i) => i.descripcion.trim() && i.cantidad > 0);

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand">Nuevo pedido</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-brand-deep sm:text-4xl">¿Qué falta en la sede?</h1>
      </div>

      <Paso n={1} titulo="Quién pide" hecho={faltaQuien.length === 0}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo id="sede" label="Sede">
            {sedeFija ? (
              <input id="sede" value={sedeFija.nombre} readOnly className="field bg-surface-2 font-semibold" />
            ) : (
              <select id="sede" value={quien.sede} onChange={(e) => setCampo("sede", e.target.value)} className="field">
                <option value="">Elegí la sede</option>
                {sedes.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
              </select>
            )}
          </Campo>
          <Campo id="sector" label="Sector">
            <input id="sector" value={quien.sector} onChange={(e) => setCampo("sector", e.target.value)} placeholder="Ej.: Recepción" className="field" />
          </Campo>
          <Campo id="nombre" label="Tu nombre">
            <input id="nombre" value={quien.nombre} onChange={(e) => setCampo("nombre", e.target.value)} placeholder="Nombre y apellido" className="field" />
          </Campo>
          <Campo id="autoriza" label="Quién autoriza el pedido">
            <input id="autoriza" value={quien.autoriza} onChange={(e) => setCampo("autoriza", e.target.value)} placeholder="Tu superior" className="field" />
          </Campo>
        </div>
        <p className="text-xs text-muted">Queda guardado en este dispositivo para la próxima vez.</p>
      </Paso>

      <Paso n={2} titulo="Qué falta" hecho={!!items}>
        <label htmlFor="texto" className="sr-only">Escribí lo que falta</label>
        <textarea
          id="texto"
          rows={5}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder={EJEMPLO}
          className="field resize-y text-base"
        />
        <p className="text-sm text-muted">
          Escribilo como te salga, todo junto. Solo librería, supermercado (incluye limpieza), imprenta y cajas de Archibaires: lo médico y el equipamiento siguen por el formulario de siempre.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={onInterpretar} disabled={texto.trim().length < 3 || interpretando} className="btn-primary">
            {interpretando ? "Armando el pedido…" : items ? "Volver a armar" : "Armar pedido"}
          </button>
          {!texto && (
            <button onClick={() => setTexto(EJEMPLO)} className="text-sm font-medium text-brand underline-offset-4 hover:underline">
              Probar con un ejemplo
            </button>
          )}
        </div>
      </Paso>

      {error && <p className="rounded-2xl bg-bad-soft px-4 py-3 text-sm text-bad" role="alert">{error}</p>}

      {items && (
        <Paso n={3} titulo="Revisá y confirmá" hecho={false}>
          {derivados.length > 0 && (
            <div className="rounded-2xl bg-surface-2 px-4 py-3 text-sm">
              <p className="font-semibold">Esto no entra en este pedido</p>
              <ul className="mt-1 grid gap-1 text-muted">
                {derivados.map((d, i) => (
                  <li key={i}>
                    <span className="text-fg">{d.descripcion}</span>:{" "}
                    {d.motivo === "productiva"
                      ? "es un insumo médico. Pedilo por el circuito de insumos médicos de Compras."
                      : "es una compra especial. Cargala en el Formulario de requerimiento de Compras."}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {dudas.length > 0 && (
            <div className="rounded-2xl bg-warn-soft px-4 py-3 text-sm">
              <p className="font-semibold text-warn">Revisá esto antes de enviar</p>
              <ul className="mt-1 list-disc pl-5">{dudas.map((d, i) => <li key={i}>{d}</li>)}</ul>
            </div>
          )}

          {items.length === 0 && <p className="text-muted">No quedó ningún artículo para este pedido. Agregá uno o volvé a escribir.</p>}

          <ul className="grid gap-3">
            {items.map((it) => (
              <li key={it.key} className="grid gap-4 rounded-2xl border border-line bg-surface p-4">
                <div className="grid gap-3 sm:grid-cols-[1fr_6.5rem_9rem]">
                  <Campo id={`ins-${it.key}`} label="Artículo">
                    <select id={`ins-${it.key}`} value={it.insumo_id ?? ""} onChange={(e) => elegirInsumo(it.key, e.target.value)} className="field">
                      <option value="">Otro (no está en la lista)</option>
                      {insumos.map((i) => <option key={i.id} value={i.id}>{i.nombre}</option>)}
                    </select>
                  </Campo>
                  <Campo id={`cant-${it.key}`} label="Cantidad">
                    <input id={`cant-${it.key}`} type="number" min={1} step="any" value={it.cantidad} onChange={(e) => actualizar(it.key, { cantidad: Number(e.target.value) })} className="field" />
                  </Campo>
                  <Campo id={`un-${it.key}`} label="Unidad">
                    <input id={`un-${it.key}`} value={it.unidad} onChange={(e) => actualizar(it.key, { unidad: e.target.value })} className="field" />
                  </Campo>
                </div>
                {it.insumo_id === null && (
                  <Campo id={`desc-${it.key}`} label="¿Qué es?">
                    <input id={`desc-${it.key}`} value={it.descripcion} onChange={(e) => actualizar(it.key, { descripcion: e.target.value })} className="field" />
                  </Campo>
                )}
                <Campo id={`car-${it.key}`} label="Características (opcional)">
                  <input id={`car-${it.key}`} value={it.caracteristicas} onChange={(e) => actualizar(it.key, { caracteristicas: e.target.value })} placeholder="Marca, color, medida…" className="field" />
                </Campo>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div role="radiogroup" aria-label="Urgencia" className="inline-flex rounded-full bg-surface-2 p-1">
                    {URGENCIAS.map((u) => {
                      const activo = it.urgencia === u.id;
                      const color = u.id === "urgente" ? "bg-bad text-brand-fg" : u.id === "mediana" ? "bg-warn text-brand-fg" : "bg-surface text-fg shadow-soft";
                      return (
                        <button
                          key={u.id}
                          role="radio"
                          aria-checked={activo}
                          onClick={() => actualizar(it.key, { urgencia: u.id })}
                          className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${activo ? color : "text-muted hover:text-fg"}`}
                        >
                          {u.label}
                        </button>
                      );
                    })}
                  </div>
                  <button onClick={() => setItems((p) => p?.filter((x) => x.key !== it.key) ?? null)} className="text-sm font-medium text-bad hover:underline" aria-label={`Quitar ${it.descripcion}`}>
                    Quitar
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <button onClick={agregarFila} className="btn-ghost justify-self-start text-sm">+ Agregar artículo</button>

          <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-3 border-t border-line bg-bg/95 px-4 py-4 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
            <button onClick={onConfirmar} disabled={!listoParaConfirmar || guardando} className="btn-primary">
              {guardando ? "Enviando…" : "Confirmar y enviar a Compras"}
            </button>
            {faltaQuien.length > 0 && <span className="text-sm text-muted">Completá el paso 1.</span>}
          </div>
        </Paso>
      )}
    </div>
  );
}

function Paso({ n, titulo, hecho, children }: { n: number; titulo: string; hecho: boolean; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 rounded-3xl border border-line bg-surface p-5 shadow-soft sm:p-7">
      <h2 className="flex items-center gap-3 font-display text-lg font-bold">
        <span className={`grid size-8 place-items-center rounded-full text-sm ${hecho ? "bg-ok-soft text-ok" : "bg-brand-soft text-brand"}`}>
          {hecho ? "✓" : n}
        </span>
        {titulo}
      </h2>
      {children}
    </section>
  );
}

function Campo({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="grid min-w-0 gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-muted">{label}</label>
      {children}
    </div>
  );
}
