import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { getInsumos, getSedes } from "@/lib/db";
import { Header } from "@/components/Header";
import { PedidoForm } from "@/components/PedidoForm";

async function PedirContent() {
  const sesion = await requireAuth();
  if (sesion.rol === "visor") redirect("/compras");
  const [sedes, insumos] = await Promise.all([getSedes(), getInsumos()]);
  const sedeFija = sesion.rol === "sede" ? (sedes.find((s) => s.id === sesion.sedeId) ?? null) : null;
  return <PedidoForm sedes={sedes} insumos={insumos} sedeFija={sedeFija} />;
}

export default function PedirPage() {
  return (
    <>
      <Header seccion="pedir" />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
        <Suspense fallback={<p className="py-10 text-center text-muted">Cargando…</p>}>
          <PedirContent />
        </Suspense>
      </main>
    </>
  );
}
