import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { getSesion } from "@/lib/auth";
import { getSedes } from "@/lib/db";
import { salir } from "@/app/actions";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`logo-wrap inline-flex rounded-lg px-1.5 py-1 ${className}`}>
      <Image src="/logo-gedyt.png" alt="Gedyt" width={640} height={278} className="h-9 w-auto" priority />
    </span>
  );
}

export function Header({ seccion }: { seccion?: string }) {
  return (
    <header className="sticky top-0 z-10 border-t-[6px] border-t-brand border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-3" aria-label="Ir al inicio">
          <Logo />
          <span className="hidden border-l border-line pl-3 text-sm font-medium text-muted sm:inline">Insumos de sedes</span>
        </Link>
        <Suspense fallback={null}>
          <Nav seccion={seccion} />
        </Suspense>
      </div>
    </header>
  );
}

async function Nav({ seccion }: { seccion?: string }) {
  const sesion = await getSesion();
  if (!sesion) return null;
  const sede = sesion.rol === "sede" ? (await getSedes()).find((s) => s.id === sesion.sedeId)?.nombre : null;
  return (
    <nav className="flex items-center gap-1 text-sm">
      {sesion.rol !== "visor" && <NavLink href="/pedir" activo={seccion === "pedir"}>Pedir</NavLink>}
      {sesion.rol !== "sede" ? (
        <NavLink href="/compras" activo={seccion === "compras"}>Compras</NavLink>
      ) : (
        <NavLink href="/mis-pedidos" activo={seccion === "mis-pedidos"}>Mis pedidos</NavLink>
      )}
      <span className="ml-2 hidden rounded-full bg-surface-2 px-3 py-1 text-xs font-semibold text-muted md:inline">
        {sesion.rol === "admin" ? "Admin" : sesion.rol === "visor" ? "Solo lectura" : sede}
      </span>
      <form action={salir}>
        <button className="rounded-full px-3 py-1.5 font-medium text-muted hover:text-fg">Salir</button>
      </form>
    </nav>
  );
}

function NavLink({ href, activo, children }: { href: string; activo: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={activo ? "page" : undefined}
      className={`rounded-full px-3.5 py-1.5 font-medium transition-colors ${activo ? "bg-brand-soft text-brand" : "text-muted hover:text-fg"}`}
    >
      {children}
    </Link>
  );
}
