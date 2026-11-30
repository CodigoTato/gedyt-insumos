import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSesion } from "@/lib/auth";
import { getSedes } from "@/lib/db";
import { LoginForm } from "@/components/LoginForm";
import { Header, Logo } from "@/components/Header";

async function HomeContent() {
  const sesion = await getSesion();
  if (!sesion) {
    return (
      <main className="grid min-h-dvh place-items-center px-4 py-10">
        <div className="grid w-full max-w-sm gap-8 rounded-3xl border border-line bg-surface p-8 shadow-soft">
          <div className="grid gap-4">
            <Logo className="justify-self-start" />
            <div>
              <h1 className="font-display text-2xl font-bold text-brand-deep">Insumos de sedes</h1>
              <p className="mt-1 text-muted">Pedí lo que falta en tu sede en un minuto.</p>
            </div>
          </div>
          <LoginForm />
        </div>
      </main>
    );
  }

  if (sesion.rol === "visor") redirect("/compras");
  const sede = sesion.rol === "sede" ? (await getSedes()).find((s) => s.id === sesion.sedeId)?.nombre : null;

  return (
    <>
      <Header />
      <main className="mx-auto grid max-w-5xl gap-10 px-4 py-10 sm:py-14">
        <section className="grid gap-4">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand">
            {sede ? `Sede ${sede}` : "Compras no productivas · Habituales"}
          </p>
          <h1 className="max-w-2xl font-display text-4xl font-bold leading-tight text-brand-deep sm:text-5xl">
            Lo que falta en la sede, pedido en un solo mensaje.
          </h1>
          <p className="max-w-xl text-lg text-muted">
            Escribilo como te sale. La app arma el pedido, vos lo revisás y Compras lo recibe ordenado por sede y por artículo.
          </p>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <Card
            href="/pedir"
            etiqueta="Coordinadores de sede"
            titulo="Hacer un pedido"
            texto="Librería, supermercado, imprenta y cajas de Archibaires. Varios artículos en un solo pedido."
            principal
          />
          {sesion.rol === "admin" ? (
            <Card
              href="/compras"
              etiqueta="Departamento de Compras"
              titulo="Ver pedidos"
              texto="Todo lo pendiente sumado por artículo y separado por sede."
            />
          ) : (
            <Card
              href="/mis-pedidos"
              etiqueta={`Sede ${sede ?? ""}`}
              titulo="Mis pedidos"
              texto="Lo que pidió tu sede y en qué estado está: pendiente, comprado o entregado."
            />
          )}
        </section>

        <section className="grid gap-3 rounded-3xl bg-surface-2 p-6 sm:grid-cols-3">
          <Paso n="1" titulo="Escribís" texto="“En Juncal faltan 2 yerbas y biromes.”" />
          <Paso n="2" titulo="Revisás" texto="La app lo convierte en artículos con cantidad y urgencia." />
          <Paso n="3" titulo="Compras recibe" texto="Un tablero con todas las sedes juntas." />
        </section>
      </main>
    </>
  );
}

function Card({ href, etiqueta, titulo, texto, principal = false }: { href: string; etiqueta: string; titulo: string; texto: string; principal?: boolean }) {
  return (
    <Link
      href={href}
      className={`group grid content-start gap-3 rounded-3xl p-7 shadow-soft transition-transform hover:-translate-y-0.5 ${
        principal ? "bg-brand text-brand-fg" : "border border-line bg-surface"
      }`}
    >
      <span className={`text-xs font-semibold uppercase tracking-[0.14em] ${principal ? "opacity-80" : "text-muted"}`}>{etiqueta}</span>
      <span className="font-display text-2xl font-bold">
        {titulo} <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span>
      </span>
      <span className={principal ? "opacity-90" : "text-muted"}>{texto}</span>
    </Link>
  );
}

function Paso({ n, titulo, texto }: { n: string; titulo: string; texto: string }) {
  return (
    <div className="flex gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface font-display text-sm font-bold text-brand">{n}</span>
      <div>
        <p className="font-semibold">{titulo}</p>
        <p className="text-sm text-muted">{texto}</p>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<p className="px-4 py-10 text-center text-muted">Cargando…</p>}>
      <HomeContent />
    </Suspense>
  );
}
