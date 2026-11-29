-- Pedidos DE DEMOSTRACIÓN (datos inventados) para probar el tablero. Todos llevan [DEMO] al inicio del texto.
-- Se borran con supabase/demo-borrar.sql
begin;
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('vof', 'Recepción', 'Laura Gómez', 'Jefa de Connect 360', '[DEMO] En recepción pedimos leche (1) y café (2).', '2026-10-31T08:23:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 61, 'Leche x 1 litro', 1, 'Unidad', 'no_urgente', 'entregado', '2026-10-31T08:23:00-03:00'),
  ((select id from p), 55, 'Café x 1 kg', 2, 'Unidad', 'no_urgente', 'comprado', '2026-10-31T08:23:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('vdp', 'Cocina / Office', 'Martín Ríos', 'Coordinación de sede', '[DEMO] En cocina / office falta rejillas (3), leche (1), yerba (6) y té (2).', '2026-11-04T09:22:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 68, 'Trapo rejilla', 3, 'Unidad', 'no_urgente', 'entregado', '2026-11-04T09:22:00-03:00'),
  ((select id from p), 61, 'Leche x 1 litro', 1, 'Unidad', 'mediana', 'entregado', '2026-11-04T09:22:00-03:00'),
  ((select id from p), 75, 'Yerba x 1 kg', 6, 'Unidad', 'mediana', 'entregado', '2026-11-04T09:22:00-03:00'),
  ((select id from p), 66, 'Té (caja x 50 saquitos)', 2, 'Caja', 'mediana', 'entregado', '2026-11-04T09:22:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('azcuenaga', 'Administración', 'Carolina Paz', 'Coordinación de sede', '[DEMO] En administración pedimos folios (100), broches de abrochadora (1), cinta scotch (4), clips (6) y resmas A4 (5).', '2026-11-11T08:21:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 15, 'Folios A4', 100, 'Unidad', 'mediana', 'entregado', '2026-11-11T08:21:00-03:00'),
  ((select id from p), 4, 'Broches N° 50 MIT', 1, 'Caja', 'no_urgente', 'comprado', '2026-11-11T08:21:00-03:00'),
  ((select id from p), 11, 'Cinta scotch', 4, 'Unidad', 'mediana', 'entregado', '2026-11-11T08:21:00-03:00'),
  ((select id from p), 12, 'Clips', 6, 'Caja', 'no_urgente', 'entregado', '2026-11-11T08:21:00-03:00'),
  ((select id from p), 36, 'Resma A4', 5, 'Unidad', 'mediana', 'entregado', '2026-11-11T08:21:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('juncal-pb', 'Limpieza', 'Diego Fernández', 'Jefa de Connect 360', '[DEMO] En limpieza falta papel higiénico (2) y jabón líquido (3).', '2026-11-19T11:23:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 64, 'Papel higiénico', 2, 'Bolsón', 'urgente', 'comprado', '2026-11-19T11:23:00-03:00'),
  ((select id from p), 59, 'Jabón líquido x 5 litros', 3, 'Unidad', 'urgente', 'comprado', '2026-11-19T11:23:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('juncal-3', 'Enfermería', 'Sofía Benítez', 'Coordinación de sede', '[DEMO] En enfermería falta folios (50), consentimientos de VEDA (4), biromes azules (50) y consentimientos de VCC (3).', '2026-11-09T04:47:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 15, 'Folios A4', 50, 'Unidad', 'urgente', 'entregado', '2026-11-09T04:47:00-03:00'),
  ((select id from p), 81, 'Cuestionario y consentimiento VEDA', 4, 'Block', 'urgente', 'comprado', '2026-11-09T04:47:00-03:00'),
  ((select id from p), 18, 'Lapicera azul', 50, 'Unidad', 'urgente', 'entregado', '2026-11-09T04:47:00-03:00'),
  ((select id from p), 82, 'Cuestionario y consentimiento VCC', 3, 'Block', 'mediana', 'entregado', '2026-11-09T04:47:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('santa-fe', 'Administración', 'Pablo Ledesma', 'Jefa de Connect 360', '[DEMO] En administración pedimos resmas A4 (5), cinta scotch (4) y marcadores negros (1).', '2026-11-09T06:54:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 36, 'Resma A4', 5, 'Unidad', 'no_urgente', 'entregado', '2026-11-09T06:54:00-03:00'),
  ((select id from p), 11, 'Cinta scotch', 4, 'Unidad', 'no_urgente', 'entregado', '2026-11-09T06:54:00-03:00'),
  ((select id from p), 28, 'Marcador negro punta fina', 1, 'Unidad', 'no_urgente', 'entregado', '2026-11-09T06:54:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('aguero', 'Enfermería', 'Valeria Sosa', 'Coordinación de sede', '[DEMO] En enfermería pedimos instrucciones de alta (1) y folios (50).', '2026-11-04T11:50:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 90, 'Instrucciones de alta', 1, 'Block', 'no_urgente', 'entregado', '2026-11-04T11:50:00-03:00'),
  ((select id from p), 15, 'Folios A4', 50, 'Unidad', 'no_urgente', 'comprado', '2026-11-04T11:50:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('finochietto', 'Archivo', 'Lucía Herrera', 'Gerencia de Operaciones', '[DEMO] En archivo falta biblioratos (2) y precintos de Archibaires (100).', '2026-10-31T05:50:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 48, 'Biblioratos', 2, 'Unidad', 'urgente', 'comprado', '2026-10-31T05:50:00-03:00'),
  ((select id from p), 112, 'Precintos Archibaires', 100, 'Unidad', 'no_urgente', 'entregado', '2026-10-31T05:50:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('juncal-3', 'Limpieza', 'Federico Molina', 'Gerencia de Operaciones', '[DEMO] En limpieza pedimos papel higiénico (1), jabón líquido (6), lysoform (2), rejillas (4) y toallas para el dispenser del baño (3).', '2026-10-31T11:25:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 64, 'Papel higiénico', 1, 'Bolsón', 'no_urgente', 'comprado', '2026-10-31T11:25:00-03:00'),
  ((select id from p), 59, 'Jabón líquido x 5 litros', 6, 'Unidad', 'no_urgente', 'entregado', '2026-10-31T11:25:00-03:00'),
  ((select id from p), 62, 'Lysoform', 2, 'Unidad', 'no_urgente', 'entregado', '2026-10-31T11:25:00-03:00'),
  ((select id from p), 68, 'Trapo rejilla', 4, 'Unidad', 'no_urgente', 'comprado', '2026-10-31T11:25:00-03:00'),
  ((select id from p), 67, 'Toallas de papel para dispensers de baño', 3, 'Caja', 'no_urgente', 'entregado', '2026-10-31T11:25:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('itac', 'Enfermería', 'Romina Acosta', 'Jefa de Connect 360', '[DEMO] En enfermería falta instrucciones de alta (1), consentimientos de VEDA (3), consentimientos de VCC (6), fichas de anestesia (4) y biromes azules (20).', '2026-11-20T04:37:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 90, 'Instrucciones de alta', 1, 'Block', 'mediana', 'pendiente', '2026-11-20T04:37:00-03:00'),
  ((select id from p), 81, 'Cuestionario y consentimiento VEDA', 3, 'Block', 'mediana', 'pendiente', '2026-11-20T04:37:00-03:00'),
  ((select id from p), 82, 'Cuestionario y consentimiento VCC', 6, 'Block', 'no_urgente', 'pendiente', '2026-11-20T04:37:00-03:00'),
  ((select id from p), 83, 'Ficha de anestesia', 4, 'Block', 'mediana', 'pendiente', '2026-11-20T04:37:00-03:00'),
  ((select id from p), 18, 'Lapicera azul', 20, 'Unidad', 'mediana', 'pendiente', '2026-11-20T04:37:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('jonas-salk', 'Archivo', 'Gustavo Iglesias', 'Jefa de Connect 360', '[DEMO] En archivo pedimos biblioratos (1) y precintos de Archibaires (50).', '2026-11-23T09:30:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 48, 'Biblioratos', 1, 'Unidad', 'no_urgente', 'pendiente', '2026-11-23T09:30:00-03:00'),
  ((select id from p), 112, 'Precintos Archibaires', 50, 'Unidad', 'mediana', 'pendiente', '2026-11-23T09:30:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('ineba', 'Archivo', 'Natalia Ferreyra', 'Jefa de Connect 360', '[DEMO] En archivo pedimos precintos de Archibaires (100), cajas de Archibaires (6) y biblioratos (4).', '2026-11-04T03:31:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 112, 'Precintos Archibaires', 100, 'Unidad', 'no_urgente', 'comprado', '2026-11-04T03:31:00-03:00'),
  ((select id from p), 108, 'Caja de Archibaires completa (base, tapa, bolsa, precintos y etiquetas)', 6, 'Unidad', 'no_urgente', 'entregado', '2026-11-04T03:31:00-03:00'),
  ((select id from p), 48, 'Biblioratos', 4, 'Unidad', 'no_urgente', 'comprado', '2026-11-04T03:31:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('trinidad', 'Cocina / Office', 'Julieta Romero', 'Gerencia de Operaciones', '[DEMO] En cocina / office pedimos mate cocido (4), rollos de cocina (1), esponjas (1), rejillas (4) y edulcorante (1).', '2026-10-31T11:36:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 63, 'Mate cocido (caja x 50 saquitos)', 4, 'Caja', 'no_urgente', 'comprado', '2026-10-31T11:36:00-03:00'),
  ((select id from p), 53, 'Bobina de papel servilleta (pack x 4)', 1, 'Bolsón', 'no_urgente', 'entregado', '2026-10-31T11:36:00-03:00'),
  ((select id from p), 58, 'Esponja de cocina', 1, 'Unidad', 'no_urgente', 'comprado', '2026-10-31T11:36:00-03:00'),
  ((select id from p), 68, 'Trapo rejilla', 4, 'Unidad', 'no_urgente', 'entregado', '2026-10-31T11:36:00-03:00'),
  ((select id from p), 57, 'Edulcorante líquido', 1, 'Unidad', 'no_urgente', 'entregado', '2026-10-31T11:36:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('fleming', 'Consultorios', 'Hernán Castro', 'Coordinación de sede', '[DEMO] En consultorios pedimos instrucciones de alta (2) y post-it (3).', '2026-11-13T10:11:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 90, 'Instrucciones de alta', 2, 'Block', 'mediana', 'entregado', '2026-11-13T10:11:00-03:00'),
  ((select id from p), 24, 'Post-it', 3, 'Unidad', 'no_urgente', 'comprado', '2026-11-13T10:11:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('arcos', 'Limpieza', 'Mariela Quiroga', 'Coordinación de sede', '[DEMO] En limpieza falta lysoform (2) y papel higiénico (2).', '2026-11-09T05:32:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 62, 'Lysoform', 2, 'Unidad', 'mediana', 'entregado', '2026-11-09T05:32:00-03:00'),
  ((select id from p), 64, 'Papel higiénico', 2, 'Bolsón', 'no_urgente', 'entregado', '2026-11-09T05:32:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('juncal-3', 'Archivo', 'Federico Molina', 'Jefa de Connect 360', '[DEMO] En archivo pedimos marcadores negros (4), biblioratos (2) y cajas de Archibaires (4).', '2026-11-07T04:22:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 28, 'Marcador negro punta fina', 4, 'Unidad', 'mediana', 'entregado', '2026-11-07T04:22:00-03:00'),
  ((select id from p), 48, 'Biblioratos', 2, 'Unidad', 'mediana', 'comprado', '2026-11-07T04:22:00-03:00'),
  ((select id from p), 108, 'Caja de Archibaires completa (base, tapa, bolsa, precintos y etiquetas)', 4, 'Unidad', 'no_urgente', 'entregado', '2026-11-07T04:22:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('ineba', 'Archivo', 'Natalia Ferreyra', 'Jefa de Connect 360', '[DEMO] En archivo falta biblioratos (1), marcadores negros (4), cajas de Archibaires (1) y precintos de Archibaires (50).', '2026-10-28T09:13:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 48, 'Biblioratos', 1, 'Unidad', 'no_urgente', 'entregado', '2026-10-28T09:13:00-03:00'),
  ((select id from p), 28, 'Marcador negro punta fina', 4, 'Unidad', 'mediana', 'entregado', '2026-10-28T09:13:00-03:00'),
  ((select id from p), 108, 'Caja de Archibaires completa (base, tapa, bolsa, precintos y etiquetas)', 1, 'Unidad', 'no_urgente', 'entregado', '2026-10-28T09:13:00-03:00'),
  ((select id from p), 112, 'Precintos Archibaires', 50, 'Unidad', 'mediana', 'rechazado', '2026-10-28T09:13:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('juncal-3', 'Consultorios', 'Federico Molina', 'Jefa de Connect 360', '[DEMO] En consultorios falta recetarios Gedyt (3), post-it (2) y biromes azules (20).', '2026-11-13T05:10:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 101, 'Recetarios Gedyt', 3, 'Block', 'no_urgente', 'comprado', '2026-11-13T05:10:00-03:00'),
  ((select id from p), 24, 'Post-it', 2, 'Unidad', 'mediana', 'pendiente', '2026-11-13T05:10:00-03:00'),
  ((select id from p), 18, 'Lapicera azul', 20, 'Unidad', 'mediana', 'pendiente', '2026-11-13T05:10:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('jonas-salk', 'Recepción', 'Gustavo Iglesias', 'Coordinación de sede', '[DEMO] En recepción pedimos tarjetas Gedyt (200), edulcorante (2), rollos de posnet (20), vasitos del dispenser (10) y leche (2).', '2026-11-15T04:50:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 95, 'Tarjetas Gedyt', 200, 'Unidad', 'mediana', 'pendiente', '2026-11-15T04:50:00-03:00'),
  ((select id from p), 57, 'Edulcorante líquido', 2, 'Unidad', 'mediana', 'comprado', '2026-11-15T04:50:00-03:00'),
  ((select id from p), 38, 'Rollos de posnet', 20, 'Unidad', 'no_urgente', 'comprado', '2026-11-15T04:50:00-03:00'),
  ((select id from p), 69, 'Vasos de dispenser (tira x 100)', 10, 'Unidad', 'no_urgente', 'comprado', '2026-11-15T04:50:00-03:00'),
  ((select id from p), 61, 'Leche x 1 litro', 2, 'Unidad', 'no_urgente', 'comprado', '2026-11-15T04:50:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('fleming', 'Consultorios', 'Hernán Castro', 'Gerencia de Operaciones', '[DEMO] En consultorios pedimos post-it (6), recetarios Gedyt (2) y instrucciones de alta (2).', '2026-11-18T10:01:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 24, 'Post-it', 6, 'Unidad', 'no_urgente', 'comprado', '2026-11-18T10:01:00-03:00'),
  ((select id from p), 101, 'Recetarios Gedyt', 2, 'Block', 'no_urgente', 'comprado', '2026-11-18T10:01:00-03:00'),
  ((select id from p), 90, 'Instrucciones de alta', 2, 'Block', 'no_urgente', 'comprado', '2026-11-18T10:01:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('jonas-salk', 'Administración', 'Gustavo Iglesias', 'Coordinación de sede', '[DEMO] En administración falta resaltadores (4) y marcadores negros (3).', '2026-11-07T11:45:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 35, 'Resaltador', 4, 'Unidad', 'urgente', 'rechazado', '2026-11-07T11:45:00-03:00'),
  ((select id from p), 28, 'Marcador negro punta fina', 3, 'Unidad', 'no_urgente', 'entregado', '2026-11-07T11:45:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('juncal-3', 'Recepción', 'Federico Molina', 'Jefa de Connect 360', '[DEMO] En recepción pedimos talonarios de turnos (6), edulcorante (4), yerba (2), café (4) y vasitos del dispenser (10).', '2026-11-16T11:24:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 102, 'Talonario de turnos', 6, 'Block', 'no_urgente', 'pendiente', '2026-11-16T11:24:00-03:00'),
  ((select id from p), 57, 'Edulcorante líquido', 4, 'Unidad', 'no_urgente', 'comprado', '2026-11-16T11:24:00-03:00'),
  ((select id from p), 75, 'Yerba x 1 kg', 2, 'Unidad', 'no_urgente', 'comprado', '2026-11-16T11:24:00-03:00'),
  ((select id from p), 55, 'Café x 1 kg', 4, 'Unidad', 'no_urgente', 'entregado', '2026-11-16T11:24:00-03:00'),
  ((select id from p), 69, 'Vasos de dispenser (tira x 100)', 10, 'Unidad', 'no_urgente', 'pendiente', '2026-11-16T11:24:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('itac', 'Cocina / Office', 'Romina Acosta', 'Coordinación de sede', '[DEMO] En cocina / office falta edulcorante (2), mate cocido (2), café (2) y rollos de cocina (2).', '2026-11-22T07:47:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 57, 'Edulcorante líquido', 2, 'Unidad', 'no_urgente', 'pendiente', '2026-11-22T07:47:00-03:00'),
  ((select id from p), 63, 'Mate cocido (caja x 50 saquitos)', 2, 'Caja', 'mediana', 'pendiente', '2026-11-22T07:47:00-03:00'),
  ((select id from p), 55, 'Café x 1 kg', 2, 'Unidad', 'mediana', 'pendiente', '2026-11-22T07:47:00-03:00'),
  ((select id from p), 53, 'Bobina de papel servilleta (pack x 4)', 2, 'Bolsón', 'no_urgente', 'pendiente', '2026-11-22T07:47:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('vdp', 'Archivo', 'Martín Ríos', 'Coordinación de sede', '[DEMO] En archivo falta marcadores negros (2), precintos de Archibaires (100), cajas de Archibaires (4) y biblioratos (1).', '2026-11-13T07:21:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 28, 'Marcador negro punta fina', 2, 'Unidad', 'no_urgente', 'comprado', '2026-11-13T07:21:00-03:00'),
  ((select id from p), 112, 'Precintos Archibaires', 100, 'Unidad', 'mediana', 'entregado', '2026-11-13T07:21:00-03:00'),
  ((select id from p), 108, 'Caja de Archibaires completa (base, tapa, bolsa, precintos y etiquetas)', 4, 'Unidad', 'mediana', 'comprado', '2026-11-13T07:21:00-03:00'),
  ((select id from p), 48, 'Biblioratos', 1, 'Unidad', 'mediana', 'comprado', '2026-11-13T07:21:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('fleming', 'Archivo', 'Hernán Castro', 'Jefa de Connect 360', '[DEMO] En archivo falta precintos de Archibaires (100) y cajas de Archibaires (6).', '2026-11-18T08:17:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 112, 'Precintos Archibaires', 100, 'Unidad', 'mediana', 'comprado', '2026-11-18T08:17:00-03:00'),
  ((select id from p), 108, 'Caja de Archibaires completa (base, tapa, bolsa, precintos y etiquetas)', 6, 'Unidad', 'no_urgente', 'comprado', '2026-11-18T08:17:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('itac', 'Consultorios', 'Romina Acosta', 'Coordinación de sede', '[DEMO] En consultorios falta recetarios Gedyt (6) y biromes azules (20).', '2026-11-18T06:43:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 101, 'Recetarios Gedyt', 6, 'Block', 'mediana', 'comprado', '2026-11-18T06:43:00-03:00'),
  ((select id from p), 18, 'Lapicera azul', 20, 'Unidad', 'mediana', 'comprado', '2026-11-18T06:43:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('finochietto', 'Limpieza', 'Lucía Herrera', 'Jefa de Connect 360', '[DEMO] En limpieza falta lysoform (3), jabón líquido (6) y papel higiénico (3).', '2026-11-18T03:46:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 62, 'Lysoform', 3, 'Unidad', 'mediana', 'entregado', '2026-11-18T03:46:00-03:00'),
  ((select id from p), 59, 'Jabón líquido x 5 litros', 6, 'Unidad', 'mediana', 'pendiente', '2026-11-18T03:46:00-03:00'),
  ((select id from p), 64, 'Papel higiénico', 3, 'Bolsón', 'no_urgente', 'pendiente', '2026-11-18T03:46:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('vdp', 'Archivo', 'Martín Ríos', 'Jefa de Connect 360', '[DEMO] En archivo pedimos cajas de Archibaires (2) y marcadores negros (3).', '2026-11-23T04:38:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 108, 'Caja de Archibaires completa (base, tapa, bolsa, precintos y etiquetas)', 2, 'Unidad', 'no_urgente', 'pendiente', '2026-11-23T04:38:00-03:00'),
  ((select id from p), 28, 'Marcador negro punta fina', 3, 'Unidad', 'no_urgente', 'pendiente', '2026-11-23T04:38:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('juncal-pb', 'Recepción', 'Diego Fernández', 'Jefa de Connect 360', '[DEMO] En recepción pedimos talonarios de turnos (3) y biromes azules (20).', '2026-10-31T06:23:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 102, 'Talonario de turnos', 3, 'Block', 'no_urgente', 'entregado', '2026-10-31T06:23:00-03:00'),
  ((select id from p), 18, 'Lapicera azul', 20, 'Unidad', 'no_urgente', 'entregado', '2026-10-31T06:23:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('arcos', 'Consultorios', 'Mariela Quiroga', 'Coordinación de sede', '[DEMO] En consultorios pedimos instrucciones de alta (3), post-it (2) y biromes azules (20).', '2026-11-23T07:42:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 90, 'Instrucciones de alta', 3, 'Block', 'no_urgente', 'pendiente', '2026-11-23T07:42:00-03:00'),
  ((select id from p), 24, 'Post-it', 2, 'Unidad', 'no_urgente', 'pendiente', '2026-11-23T07:42:00-03:00'),
  ((select id from p), 18, 'Lapicera azul', 20, 'Unidad', 'no_urgente', 'pendiente', '2026-11-23T07:42:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('trinidad', 'Recepción', 'Julieta Romero', 'Jefa de Connect 360', '[DEMO] En recepción pedimos rollos de posnet (20), edulcorante (2) y leche (4).', '2026-11-22T03:16:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 38, 'Rollos de posnet', 20, 'Unidad', 'no_urgente', 'pendiente', '2026-11-22T03:16:00-03:00'),
  ((select id from p), 57, 'Edulcorante líquido', 2, 'Unidad', 'no_urgente', 'pendiente', '2026-11-22T03:16:00-03:00'),
  ((select id from p), 61, 'Leche x 1 litro', 4, 'Unidad', 'no_urgente', 'pendiente', '2026-11-22T03:16:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('juncal-3', 'Recepción', 'Federico Molina', 'Gerencia de Operaciones', '[DEMO] En recepción falta leche (2) y yerba (2).', '2026-10-31T08:07:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 61, 'Leche x 1 litro', 2, 'Unidad', 'urgente', 'entregado', '2026-10-31T08:07:00-03:00'),
  ((select id from p), 75, 'Yerba x 1 kg', 2, 'Unidad', 'urgente', 'entregado', '2026-10-31T08:07:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('fleming', 'Archivo', 'Hernán Castro', 'Jefa de Connect 360', '[DEMO] En archivo falta marcadores negros (2) y biblioratos (2).', '2026-11-23T11:19:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 28, 'Marcador negro punta fina', 2, 'Unidad', 'urgente', 'pendiente', '2026-11-23T11:19:00-03:00'),
  ((select id from p), 48, 'Biblioratos', 2, 'Unidad', 'mediana', 'pendiente', '2026-11-23T11:19:00-03:00');
with p as (insert into pedidos (sede_id, sector, solicitante, autoriza, texto_original, creado_en) values ('vof', 'Enfermería', 'Laura Gómez', 'Gerencia de Operaciones', '[DEMO] En enfermería pedimos folios (50), consentimientos de VCC (3), fichas de anestesia (2), biromes azules (50) y consentimientos de VEDA (2).', '2026-11-23T11:18:00-03:00') returning id)
insert into pedido_items (pedido_id, insumo_id, descripcion, cantidad, unidad, urgencia, estado, actualizado_en) values
  ((select id from p), 15, 'Folios A4', 50, 'Unidad', 'no_urgente', 'pendiente', '2026-11-23T11:18:00-03:00'),
  ((select id from p), 82, 'Cuestionario y consentimiento VCC', 3, 'Block', 'no_urgente', 'pendiente', '2026-11-23T11:18:00-03:00'),
  ((select id from p), 83, 'Ficha de anestesia', 2, 'Block', 'no_urgente', 'pendiente', '2026-11-23T11:18:00-03:00'),
  ((select id from p), 18, 'Lapicera azul', 50, 'Unidad', 'mediana', 'pendiente', '2026-11-23T11:18:00-03:00'),
  ((select id from p), 81, 'Cuestionario y consentimiento VEDA', 2, 'Block', 'no_urgente', 'pendiente', '2026-11-23T11:18:00-03:00');
commit;
