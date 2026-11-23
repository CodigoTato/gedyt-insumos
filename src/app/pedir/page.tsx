import { Suspense } from "react";
import { requireAuth } from "@/lib/auth";
import { getInsumos, getSedes } from "@/lib/db";
import { Header } from "@/components/Header";
import { PedidoForm } from "@/components/PedidoForm";


async function PedirContent() {
  await requireAuth();
  const [sedes, insumos] = await Promise.all([getSedes(), getInsumos()]);
  return (
    <>
      <Header titulo="Nuevo pedido" />
      <main className="mx-auto max-w-3xl px-4 py-6">
        <PedidoForm sedes={sedes} insumos={insumos} />
      </main>
    </>
  );
}

export default function PedirPage() {
  return (
    <Suspense fallback={<p className="px-4 py-10 text-center text-muted">Cargando…</p>}>
      <PedirContent />
    </Suspense>
  );
}
