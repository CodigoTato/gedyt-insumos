-- Abastecimiento de sedes Gedyt · esquema MVP (B2)
-- Basado en PSO 85-10 "Compra de bienes, insumos y servicios" y el Formulario de requerimiento de Compras.

create table if not exists sedes (
  id text primary key,
  nombre text not null,
  orden int not null default 0
);

create table if not exists insumos (
  id bigint generated always as identity primary key,
  nombre text not null unique,
  unidad text not null,
  categoria text not null check (categoria in ('librería','supermercado','limpieza','otros')),
  activo boolean not null default true
);

create table if not exists pedidos (
  id bigint generated always as identity primary key,
  sede_id text not null references sedes(id),
  sector text not null,
  solicitante text not null,
  autoriza text not null,
  texto_original text not null,
  creado_en timestamptz not null default now()
);

create table if not exists pedido_items (
  id bigint generated always as identity primary key,
  pedido_id bigint not null references pedidos(id) on delete cascade,
  insumo_id bigint references insumos(id),
  descripcion text not null,
  cantidad numeric not null check (cantidad > 0),
  unidad text not null,
  caracteristicas text not null default '',
  urgencia text not null default 'no_urgente' check (urgencia in ('urgente','mediana','no_urgente')),
  -- PSO 85-10 §5.1: dos clasificaciones independientes
  clasificacion text not null default 'no_productiva' check (clasificacion in ('no_productiva','productiva')),
  tipo text not null default 'habitual' check (tipo in ('habitual','especial','directa')),
  estado text not null default 'pendiente' check (estado in ('pendiente','comprado','entregado','rechazado')),
  actualizado_en timestamptz not null default now()
);

create index if not exists pedido_items_estado_idx on pedido_items(estado);
create index if not exists pedidos_sede_idx on pedidos(sede_id, creado_en desc);

-- La app solo accede desde el servidor con la clave publicable (nunca desde el navegador).
alter table sedes enable row level security;
alter table insumos enable row level security;
alter table pedidos enable row level security;
alter table pedido_items enable row level security;

drop policy if exists "app lee sedes" on sedes;
create policy "app lee sedes" on sedes for select to anon using (true);
drop policy if exists "app lee insumos" on insumos;
create policy "app lee insumos" on insumos for select to anon using (true);
drop policy if exists "app lee pedidos" on pedidos;
create policy "app lee pedidos" on pedidos for select to anon using (true);
drop policy if exists "app crea pedidos" on pedidos;
create policy "app crea pedidos" on pedidos for insert to anon with check (true);
drop policy if exists "app lee items" on pedido_items;
create policy "app lee items" on pedido_items for select to anon using (true);
drop policy if exists "app crea items" on pedido_items;
create policy "app crea items" on pedido_items for insert to anon with check (true);
drop policy if exists "app actualiza estado" on pedido_items;
create policy "app actualiza estado" on pedido_items for update to anon using (true) with check (true);

-- Las 16 opciones de sede del Formulario de requerimiento de Compras.
insert into sedes (id, nombre, orden) values
  ('vof','Virrey Olaguer y Feliú',1),
  ('vdp','Virrey del Pino',2),
  ('azcuenaga','Azcuénaga',3),
  ('juncal-pb','Juncal PB',4),
  ('juncal-3','Juncal 3º',5),
  ('santa-fe','Av. Santa Fe',6),
  ('aguero','Agüero',7),
  ('finochietto','Finochietto',8),
  ('guardia','Guardia GEDYT',9),
  ('itac','ITAC',10),
  ('jonas-salk','Jonas Salk',11),
  ('ineba','INEBA',12),
  ('trinidad','Trinidad',13),
  ('fleming','Fleming',14),
  ('arcos','Arcos',15),
  ('otra','Otra',16)
on conflict (id) do update set nombre = excluded.nombre, orden = excluded.orden;

-- Catálogo inicial de EJEMPLO para compras no productivas habituales. Validar con Compras.
insert into insumos (nombre, unidad, categoria) values
  ('Yerba mate','paquete 1 kg','supermercado'),
  ('Café','paquete 500 g','supermercado'),
  ('Azúcar','paquete 1 kg','supermercado'),
  ('Edulcorante','frasco','supermercado'),
  ('Té','caja x 50','supermercado'),
  ('Vasos descartables','paquete x 50','supermercado'),
  ('Agua bidón','bidón 20 L','supermercado'),
  ('Biromes','caja x 50','librería'),
  ('Resma A4','resma 500 hojas','librería'),
  ('Abrochadora','unidad','librería'),
  ('Broches','caja','librería'),
  ('Resaltadores','caja x 10','librería'),
  ('Cinta adhesiva','rollo','librería'),
  ('Sobres','paquete x 50','librería'),
  ('Rollo para impresora de tickets','rollo','librería'),
  ('Tóner impresora','unidad','librería'),
  ('Cajas de archivo','unidad','librería'),
  ('Papel higiénico','paquete x 4','limpieza'),
  ('Toallas de papel','rollo','limpieza'),
  ('Jabón líquido','bidón 5 L','limpieza'),
  ('Alcohol en gel','bidón 5 L','limpieza'),
  ('Lavandina','bidón 5 L','limpieza'),
  ('Bolsas de residuos','paquete x 10','limpieza'),
  ('Detergente','botella 750 ml','limpieza')
on conflict (nombre) do nothing;
