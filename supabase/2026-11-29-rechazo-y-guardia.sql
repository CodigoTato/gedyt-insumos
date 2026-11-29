-- 29/11/2026 · Cambios pedidos por Compras (reunión con la compradora, 27/11).

-- 1. Motivo del rechazo: Compras dice por qué rechaza un artículo y la sede lo ve en "Mis pedidos".
alter table pedido_items add column if not exists motivo_rechazo text;

-- 2. Se saca la sede "Guardia GEDYT". Sus pedidos eran todos de demostración: pasan a Juncal 3º.
--    Si hubiera un pedido real, el delete de la sede falla y no se borra nada (la transacción vuelve atrás).
begin;
update pedidos set sede_id = 'juncal-3' where sede_id = 'guardia' and texto_original like '[DEMO]%';
delete from accesos where sede_id = 'guardia';
delete from sedes where id = 'guardia';
commit;
