-- 30/11/2026 · Acceso de prueba para la revisión entre pares del curso (B2).
-- "visor": ve el tablero de Compras en solo lectura y SOLO pedidos de demostración o de la Sede de prueba.
-- Los PIN no van en este archivo: se cargan aparte (ver README) y se reparten en la entrega del curso.

alter table accesos drop constraint if exists accesos_rol_check;
alter table accesos add constraint accesos_rol_check check (rol in ('admin', 'sede', 'visor'));

insert into sedes (id, nombre, orden) values ('prueba', 'Sede de prueba', 99)
on conflict (id) do update set nombre = excluded.nombre, orden = excluded.orden;
