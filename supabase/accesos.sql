-- Accesos por PIN (decisión 23/11/2026): un PIN por sede y un PIN admin. Sin mails ni usuarios personales.
-- Los PIN se guardan cifrados (bcrypt). La tabla no tiene políticas: nadie la lee con la clave publicable.
-- La app solo puede preguntar "¿de quién es este PIN?" con la función verificar_pin.
-- Los PIN en sí NO van en este archivo: se cargan aparte y la lista queda fuera del repo (~/Gedyt-Insumos/PINs-sedes.txt).

create table if not exists accesos (
  id bigint generated always as identity primary key,
  pin_hash text not null,
  rol text not null check (rol in ('admin','sede','visor')),
  sede_id text references sedes(id),
  activo boolean not null default true,
  creado_en timestamptz not null default now(),
  check ((rol = 'sede') = (sede_id is not null))
);

alter table accesos enable row level security;

create or replace function verificar_pin(p_pin text)
returns table (rol text, sede_id text)
language sql
security definer
set search_path = public, extensions
as $$
  select a.rol, a.sede_id
  from accesos a
  where a.activo and a.pin_hash = extensions.crypt(p_pin, a.pin_hash)
  limit 1;
$$;

revoke all on function verificar_pin(text) from public;
grant execute on function verificar_pin(text) to anon;
