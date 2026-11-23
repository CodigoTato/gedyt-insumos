import { Suspense } from "react";
import Link from "next/link";
import { isAuthed } from "@/lib/auth";
import { LoginForm } from "@/components/LoginForm";
import { Header } from "@/components/Header";

async function HomeContent() {
  const authed = await isAuthed();

  if (!authed) {
    return (
      <main className="mx-auto grid min-h-dvh max-w-sm content-center gap-6 px-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-accent">Insumos Gedyt</h1>
          <p className="mt-1 text-muted">Pedidos de insumos de las sedes.</p>
        </div>
        <LoginForm />
      </main>
    );
  }

  return (
    <>
      <Header titulo="Inicio" volver={false} />
      <main className="mx-auto grid max-w-5xl gap-6 px-4 py-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-balance">¿Qué necesitás hacer?</h1>
          <p className="mt-1 max-w-prose text-muted">
            Las sedes piden lo que les falta escribiéndolo como les sale. Compras ve todos los pedidos juntos.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/pedir"
            className="group grid gap-2 rounded-lg border border-line bg-surface p-5 hover:border-accent focus-visible:outline-2 focus-visible:outline-accent"
          >
            <span className="text-xs font-medium uppercase tracking-wider text-muted">Coordinadores de sede</span>
            <span className="font-display text-2xl font-bold group-hover:text-accent">Hacer un pedido →</span>
            <span className="text-sm text-muted">Escribí qué falta. La IA arma el pedido y vos lo confirmás.</span>
          </Link>
          <Link
            href="/compras"
            className="group grid gap-2 rounded-lg border border-line bg-surface p-5 hover:border-accent focus-visible:outline-2 focus-visible:outline-accent"
          >
            <span className="text-xs font-medium uppercase tracking-wider text-muted">Compras</span>
            <span className="font-display text-2xl font-bold group-hover:text-accent">Tablero de pedidos →</span>
            <span className="text-sm text-muted">Todo lo pendiente por insumo y por sede. Marcá lo comprado y lo entregado.</span>
          </Link>
        </div>
      </main>
    </>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<p className="px-4 py-10 text-center text-muted">Cargando…</p>}>
      <HomeContent />
    </Suspense>
  );
}
