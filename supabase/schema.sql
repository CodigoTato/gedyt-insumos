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
  categoria text not null check (categoria in ('librería','supermercado','imprenta','archibaires')),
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
  motivo_rechazo text, -- lo completa Compras al rechazar; la sede lo ve en Mis pedidos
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
  ('itac','ITAC',10),
  ('jonas-salk','Jonas Salk',11),
  ('ineba','INEBA',12),
  ('trinidad','Trinidad',13),
  ('fleming','Fleming',14),
  ('arcos','Arcos',15),
  ('otra','Otra',16)
on conflict (id) do update set nombre = excluded.nombre, orden = excluded.orden;

-- Catálogo real: planilla quincenal de pedidos de Compras (solapas Librería, Supermercado, Imprenta y Caja Archibaires),
-- tomada de "PRIMERA QUINCENA DE DICIEMBRE 2025" (Drive, carpeta PEDIDOS). Insumos medicinales y ampollas quedan para B3.
-- Cada solapa además permite "Otros artículos": la IA acepta texto libre fuera del catálogo.
insert into insumos (nombre, unidad, categoria) values
  ('Abrochadora','Unidad','librería'),
  ('Bandas elásticas chicas','Paquete','librería'),
  ('Bandas elásticas grandes','Paquete','librería'),
  ('Broches N° 50 MIT','Caja','librería'),
  ('Broches N° 64 MIT','Caja','librería'),
  ('Carbónico','Unidad','librería'),
  ('CD con sobre','Unidad','librería'),
  ('Chinches','Caja','librería'),
  ('Cinta de embalar','Unidad','librería'),
  ('Cinta de papel','Unidad','librería'),
  ('Cinta scotch','Unidad','librería'),
  ('Clips','Caja','librería'),
  ('DVD con sobre','Unidad','librería'),
  ('Etiquetas blancas','Unidad','librería'),
  ('Folios A4','Unidad','librería'),
  ('Folios oficio','Unidad','librería'),
  ('Gomas de borrar lápiz','Unidad','librería'),
  ('Lapicera azul','Unidad','librería'),
  ('Lapicera de color','Unidad','librería'),
  ('Lápiz negro','Unidad','librería'),
  ('Liquid Paper','Unidad','librería'),
  ('Binder o manitos chicas','Unidad','librería'),
  ('Binder o manitos grandes','Unidad','librería'),
  ('Post-it','Unidad','librería'),
  ('Libros de actas','Unidad','librería'),
  ('Cuadernos rayados','Unidad','librería'),
  ('Cuadernos cuadriculados','Unidad','librería'),
  ('Marcador negro punta fina','Unidad','librería'),
  ('Marcador negro punta gruesa','Unidad','librería'),
  ('Ñepacos','Caja','librería'),
  ('Perforadora','Unidad','librería'),
  ('Pilas AA','Unidad','librería'),
  ('Pilas AAA','Unidad','librería'),
  ('Regla','Unidad','librería'),
  ('Resaltador','Unidad','librería'),
  ('Resma A4','Unidad','librería'),
  ('Resma oficio','Unidad','librería'),
  ('Rollos de posnet','Unidad','librería'),
  ('Sacapuntas','Unidad','librería'),
  ('Separadores A4','Unidad','librería'),
  ('Separadores oficio','Unidad','librería'),
  ('Sobres madera A4','Paquete','librería'),
  ('Sobres madera chicos','Paquete','librería'),
  ('Sobres madera oficio','Paquete','librería'),
  ('Tacos de colores','Paquete','librería'),
  ('Tijera','Unidad','librería'),
  ('Tinta para sello','Unidad','librería'),
  ('Biblioratos','Unidad','librería'),
  ('Cajas azules archivadoras','Unidad','librería'),
  ('Carpetas para legajos','Unidad','librería'),
  ('Voligoma','Unidad','librería'),
  ('Azúcar x 1 kg','Unidad','supermercado'),
  ('Bobina de papel servilleta (pack x 4)','Bolsón','supermercado'),
  ('Café instantáneo','Unidad','supermercado'),
  ('Café x 1 kg','Unidad','supermercado'),
  ('Desodorante de ambiente','Unidad','supermercado'),
  ('Edulcorante líquido','Unidad','supermercado'),
  ('Esponja de cocina','Unidad','supermercado'),
  ('Jabón líquido x 5 litros','Unidad','supermercado'),
  ('Leche en polvo','Unidad','supermercado'),
  ('Leche x 1 litro','Unidad','supermercado'),
  ('Lysoform','Unidad','supermercado'),
  ('Mate cocido (caja x 50 saquitos)','Caja','supermercado'),
  ('Papel higiénico','Bolsón','supermercado'),
  ('Bobina de papel 300 m','Unidad','supermercado'),
  ('Té (caja x 50 saquitos)','Caja','supermercado'),
  ('Toallas de papel para dispensers de baño','Caja','supermercado'),
  ('Trapo rejilla','Unidad','supermercado'),
  ('Vasos de dispenser (tira x 100)','Unidad','supermercado'),
  ('Aceite x 1 litro','Unidad','supermercado'),
  ('Escarbadientes','Unidad','supermercado'),
  ('Cepillos de uñas','Unidad','supermercado'),
  ('Vinagre x 1 litro','Unidad','supermercado'),
  ('Sal de mesa','Unidad','supermercado'),
  ('Yerba x 1 kg','Unidad','supermercado'),
  ('Carpetas Gedyt','Unidad','imprenta'),
  ('Certificado de trabajo','Block','imprenta'),
  ('Certificado para el acompañante','Block','imprenta'),
  ('Cuestionario y consentimiento Balón','Block','imprenta'),
  ('Cuestionario y consentimiento EUS','Block','imprenta'),
  ('Cuestionario y consentimiento VEDA','Block','imprenta'),
  ('Cuestionario y consentimiento VCC','Block','imprenta'),
  ('Ficha de anestesia','Block','imprenta'),
  ('Folletos Balón','Block','imprenta'),
  ('Folletos EUS','Unidad','imprenta'),
  ('Folletos VEDA','Unidad','imprenta'),
  ('Folletos VCC','Unidad','imprenta'),
  ('Folletos Test de Hidrógeno','Unidad','imprenta'),
  ('Hojas preimpresas salas de procedimientos','Unidad','imprenta'),
  ('Instrucciones de alta','Block','imprenta'),
  ('Recetarios Balón gástrico 0 días','Block','imprenta'),
  ('Recetarios Balón gástrico 90 días','Block','imprenta'),
  ('Recetarios Balón gástrico 180 días','Block','imprenta'),
  ('Talonario de alta post EUS','Block','imprenta'),
  ('Tarjetas Gedyt','Unidad','imprenta'),
  ('Tarjetas personales Dr. CC','Unidad','imprenta'),
  ('Tarjetas personales Dr. LC','Unidad','imprenta'),
  ('Recetarios Dr. Caro','Block','imprenta'),
  ('Recetarios Dr. Cerisoli','Block','imprenta'),
  ('Sobres inglés Gedyt','Unidad','imprenta'),
  ('Recetarios Gedyt','Block','imprenta'),
  ('Talonario de turnos','Block','imprenta'),
  ('Recetario recepción material histopatológico','Block','imprenta'),
  ('Recetario solicitud de laboratorio','Block','imprenta'),
  ('Recetario riesgo quirúrgico ECG','Block','imprenta'),
  ('Recetario riesgo quirúrgico estudio de sangre','Block','imprenta'),
  ('Sobres A3 Gedyt','Unidad','imprenta'),
  ('Caja de Archibaires completa (base, tapa, bolsa, precintos y etiquetas)','Unidad','archibaires'),
  ('Base de caja de Archibaires','Unidad','archibaires'),
  ('Bolsa Archibaires','Unidad','archibaires'),
  ('Etiquetas Archibaires','Unidad','archibaires'),
  ('Precintos Archibaires','Unidad','archibaires'),
  ('Tapa de caja de Archibaires','Unidad','archibaires')
on conflict (nombre) do nothing;
