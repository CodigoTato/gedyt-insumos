"use client";

import { useEffect, useState, useTransition } from "react";
import { confirmarPedido, interpretar } from "@/app/actions";
import type { Insumo, Sede } from "@/lib/db";

type Item = {
  key: string;
  insumo_id: number | null;
  descripcion: string;
  cantidad: number;
  unidad: string;
  urgente: boolean;
};

const EJEMPLO = "Hola! En Juncal PB falta yerba (2), azúcar, y una caja de biromes. Se terminó el alcohol en gel, es urgente.";

let seq = 0;
const nuevaKey = () => `i${++seq}`;

export function PedidoForm({ sedes, insumos }: { sedes: Sede[]; insumos: Insumo[] }) {
  const [sede, setSede] = useState("");
  const [nombre, setNombre] = useState("");
  const [texto, setTexto] = useState("");
  const [items, setItems] = useState<Item[] | null>(null);
  const [dudas, setDudas] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [enviado, setEnviado] = useState<number | null>(null);
  const [interpretando, startInterpretar] = useTransition();
  const [guardando, startGuardar] = useTransition();

  // Recordar sede y nombre en este dispositivo. Se lee después de montar para no romper la hidratación.
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSede(localStorage.getItem("insumos.sede") ?? "");
      setNombre(localStorage.getItem("insumos.nombre") ?? "");
    } catch {}
  }, []);

  function recordar(k: string, v: string) {
    try {
      localStorage.setItem(k, v);
    } catch {}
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
      setDudas(r.data.dudas);
    });
  }

  function actualizar(key: string, patch: Partial<Item>) {
    setItems((prev) => prev?.map((i) => (i.key === key ? { ...i, ...patch } : i)) ?? null);
  }

  function elegirInsumo(key: string, value: string) {
    const ins = insumos.find((i) => String(i.id) === value);
    if (ins) actualizar(key, { insumo_id: ins.id, descripcion: ins.nombre, unidad: ins.unidad });
    else actualizar(key, { insumo_id: null });
  }

  function agregarFila() {
    setItems((prev) => [...(prev ?? []), { key: nuevaKey(), insumo_id: null, descripcion: "", cantidad: 1, unidad: "unidad", urgente: false }]);
  }

  function onConfirmar() {
    if (!items) return;
    setError(null);
    startGuardar(async () => {
      const r = await confirmarPedido({
        sede_id: sede,
        solicitante: nombre,
        texto_original: texto,
        items: items.map((i) => ({
          insumo_id: i.insumo_id,
          descripcion: i.descripcion,
          cantidad: i.cantidad,
          unidad: i.unidad,
          urgente: i.urgente,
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
    setDudas([]);
    setEnviado(null);
    setError(null);
  }

  if (enviado) {
    const nombreSede = sedes.find((s) => s.id === sede)?.nombre ?? sede;
    return (
      <section className="grid gap-4 rounded-lg border border-ok bg-ok-soft p-6">
        <h1 className="font-display text-2xl font-bold text-ok">Pedido #{enviado} enviado a Compras</h1>
        <p>
          {items?.length} {items?.length === 1 ? "ítem" : "ítems"} para {nombreSede}. Compras lo ve ahora en su tablero.
        </p>
        <button onClick={reiniciar} className="justify-self-start rounded-md bg-accent px-4 py-2 font-medium text-accent-fg">
          Hacer otro pedido
        </button>
      </section>
    );
  }

  const listoParaInterpretar = texto.trim().length >= 3 && !interpretando;
  const listoParaConfirmar = !!items && items.length > 0 && sede && nombre.trim().length >= 2 && items.every((i) => i.descripcion.trim() && i.cantidad > 0);

  return (
    <div className="grid gap-6">
      <section className="grid gap-4">
        <h1 className="font-display text-2xl font-bold">¿Qué falta en la sede?</h1>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1">
            <label htmlFor="sede" className="text-sm font-medium">Sede</label>
            <select
              id="sede"
              value={sede}
              onChange={(e) => {
                setSede(e.target.value);
                recordar("insumos.sede", e.target.value);
              }}
              className="rounded-md border border-line bg-surface px-3 py-2"
            >
              <option value="">Elegí la sede</option>
              {sedes.map((s) => (
                <option key={s.id} value={s.id}>{s.nombre}</option>
              ))}
            </select>
          </div>
          <div className="grid gap-1">
            <label htmlFor="nombre" className="text-sm font-medium">Tu nombre</label>
            <input
              id="nombre"
              value={nombre}
              onChange={(e) => {
                setNombre(e.target.value);
                recordar("insumos.nombre", e.target.value);
              }}
              placeholder="Nombre y apellido"
              className="rounded-md border border-line bg-surface px-3 py-2"
            />
          </div>
        </div>
        <div className="grid gap-1">
          <label htmlFor="texto" className="text-sm font-medium">Escribilo como te salga</label>
          <textarea
            id="texto"
            rows={5}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder={EJEMPLO}
            className="rounded-md border border-line bg-surface px-3 py-2"
          />
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onInterpretar}
              disabled={!listoParaInterpretar}
              className="rounded-md bg-accent px-4 py-2 font-medium text-accent-fg disabled:opacity-50"
            >
              {interpretando ? "Armando el pedido…" : items ? "Volver a interpretar" : "Armar pedido"}
            </button>
            {!texto && (
              <button onClick={() => setTexto(EJEMPLO)} className="text-sm text-accent underline underline-offset-2">
                Probar con un ejemplo
              </button>
            )}
          </div>
        </div>
      </section>

      {error && <p className="rounded-md bg-bad-soft px-3 py-2 text-sm text-bad" role="alert">{error}</p>}

      {items && (
        <section className="grid gap-4">
          <div>
            <h2 className="font-display text-xl font-bold">Revisá el pedido</h2>
            <p className="text-sm text-muted">Corregí lo que haga falta. Nada se envía hasta que confirmes.</p>
          </div>

          {dudas.length > 0 && (
            <div className="rounded-md border border-warn bg-warn-soft px-4 py-3 text-sm">
              <p className="font-medium text-warn">Revisá esto:</p>
              <ul className="mt-1 list-disc pl-5">
                {dudas.map((d, i) => <li key={i}>{d}</li>)}
              </ul>
            </div>
          )}

          <ul className="grid gap-3">
            {items.map((it) => (
              <li key={it.key} className="grid gap-3 rounded-lg border border-line bg-surface p-3 sm:grid-cols-[1fr_6rem_9rem_auto] sm:items-end">
                <div className="grid min-w-0 gap-1">
                  <label htmlFor={`ins-${it.key}`} className="text-xs text-muted">Insumo</label>
                  <select
                    id={`ins-${it.key}`}
                    value={it.insumo_id ?? ""}
                    onChange={(e) => elegirInsumo(it.key, e.target.value)}
                    className="rounded-md border border-line bg-surface px-2 py-1.5"
                  >
                    <option value="">Otro (no está en la lista)</option>
                    {insumos.map((i) => (
                      <option key={i.id} value={i.id}>{i.nombre}</option>
                    ))}
                  </select>
                  {it.insumo_id === null && (
                    <input
                      aria-label="Descripción del insumo"
                      value={it.descripcion}
                      onChange={(e) => actualizar(it.key, { descripcion: e.target.value })}
                      placeholder="¿Qué es?"
                      className="rounded-md border border-warn bg-surface px-2 py-1.5"
                    />
                  )}
                </div>
                <div className="grid gap-1">
                  <label htmlFor={`cant-${it.key}`} className="text-xs text-muted">Cantidad</label>
                  <input
                    id={`cant-${it.key}`}
                    type="number"
                    min={1}
                    step="any"
                    value={it.cantidad}
                    onChange={(e) => actualizar(it.key, { cantidad: Number(e.target.value) })}
                    className="rounded-md border border-line bg-surface px-2 py-1.5"
                  />
                </div>
                <div className="grid gap-1">
                  <label htmlFor={`un-${it.key}`} className="text-xs text-muted">Unidad</label>
                  <input
                    id={`un-${it.key}`}
                    value={it.unidad}
                    onChange={(e) => actualizar(it.key, { unidad: e.target.value })}
                    className="rounded-md border border-line bg-surface px-2 py-1.5"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-sm">
                    <input type="checkbox" checked={it.urgente} onChange={(e) => actualizar(it.key, { urgente: e.target.checked })} />
                    Urgente
                  </label>
                  <button
                    onClick={() => setItems((p) => p?.filter((x) => x.key !== it.key) ?? null)}
                    className="rounded px-2 py-1 text-sm text-bad hover:bg-bad-soft"
                    aria-label={`Quitar ${it.descripcion}`}
                  >
                    Quitar
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-3">
            <button onClick={agregarFila} className="rounded-md border border-line bg-surface px-3 py-2 text-sm">
              + Agregar ítem
            </button>
            <button
              onClick={onConfirmar}
              disabled={!listoParaConfirmar || guardando}
              className="rounded-md bg-accent px-4 py-2 font-medium text-accent-fg disabled:opacity-50"
            >
              {guardando ? "Enviando…" : "Confirmar y enviar a Compras"}
            </button>
            {!sede && <span className="text-sm text-muted">Falta elegir la sede.</span>}
            {sede && nombre.trim().length < 2 && <span className="text-sm text-muted">Falta tu nombre.</span>}
          </div>
        </section>
      )}
    </div>
  );
}
