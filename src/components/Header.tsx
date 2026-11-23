import Link from "next/link";

export function Header({ titulo, volver = true }: { titulo: string; volver?: boolean }) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
        {volver && (
          <Link href="/" className="rounded px-2 py-1 text-sm text-muted hover:bg-accent-soft hover:text-accent focus-visible:outline-2 focus-visible:outline-accent">
            ← Inicio
          </Link>
        )}
        <div className="flex items-baseline gap-2">
          <span className="font-display text-lg font-bold text-accent">Insumos Gedyt</span>
          <span className="text-sm text-muted">· {titulo}</span>
        </div>
      </div>
    </header>
  );
}
