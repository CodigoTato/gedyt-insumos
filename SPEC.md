# SPEC · Insumos de sedes Gedyt

## Problema
Hoy las sedes de Gedyt piden los insumos generales "por necesidad". Cada 15 días el coordinador recorre las áreas y le pide a Compras "más yerba", "más biromes": por mail en texto libre a compras@, o en la planilla quincenal de órdenes de compra. Compras tiene que leer cada pedido, pasarlo a su planilla y sumar a mano lo que piden todas las sedes. Nadie en la sede sabe en qué estado está lo que pidió.

Lo pidió la jefa de Connect 360, que tiene a cargo las recepciones de las sedes.

## Qué hace la app
1. El coordinador escribe lo que falta, como le sale: *"En recepción falta yerba (2), azúcar y una caja de biromes azules"*.
2. La IA lo convierte en artículos del catálogo de Compras, con cantidad, unidad y urgencia. Lo que no entra en este circuito (insumos médicos, equipamiento) lo separa y avisa que va por el circuito de siempre.
3. El coordinador revisa, corrige si hace falta y confirma.
4. Compras ve un tablero con todo lo pendiente, sumado por artículo y separado por sede, y marca cada cosa como comprada y después entregada. Si algo no corresponde, lo **rechaza con un motivo**.
5. Compras **exporta a Excel** lo que ve en el tablero: una solapa con el total por artículo y una columna por sede, y otra con el detalle de cada pedido.
6. La sede ve en "Mis pedidos" en qué estado está cada artículo y, si se rechazó, por qué.

## Alcance
- **Entra:** compras no productivas y habituales, según el PSO 85-10 "Compra de bienes, insumos y servicios": librería, supermercado (incluye limpieza), imprenta y cajas de Archibaires. El catálogo son los 113 artículos de la planilla quincenal real de Compras.
- **No entra (por ahora):** insumos médicos, ampollas y Propofol (se suman en el B3), equipamiento y pedidos especiales (siguen por el Google Form de Compras), presupuestos, proveedores y facturas.

## Usuarios y roles

| Rol | Quién | Entra con | Ve | Puede |
|---|---|---|---|---|
| **Sede** | Coordinadores de sede (14 sedes con PIN) | El PIN de su sede | Pedir, Mis pedidos | Pedir solo para su sede y ver el estado de los pedidos de su sede |
| **Admin** | Gerencia de Operaciones y Jefe de Compras | El PIN admin | Pedir, Compras | Ver los pedidos de todas las sedes y cambiar estados |

### Por qué PIN y no usuarios con mail
El riesgo de esta app es bajo: si alguien entra donde no debe, ve o pide yerba y biromes, y Compras lo puede rechazar. Lo que más importa en el piloto es que los coordinadores la usen, y un PIN por sede no les pide crear cuentas ni recordar contraseñas. Lo que se cede: no se sabe qué persona de la sede entró, solo qué sede (por eso cada pedido lleva el nombre de quien pide).

**Cuándo cambia:** cuando la app sume insumos médicos y Propofol, pasa a usuarios personales con Supabase Auth, porque ahí hay que saber quién hizo cada cosa (trazabilidad ANMAT).

## Reglas
1. Un PIN de sede solo pide para su sede. La sede la pone el servidor según el PIN, no el formulario.
2. Un PIN de sede solo ve los pedidos de su sede.
3. Solo el admin ve el tablero de Compras y cambia estados.
4. Estados de cada artículo: pendiente → comprado → entregado, o pendiente → rechazado. Solo se rechaza lo que todavía no se compró, y siempre con un motivo que ve la sede: "No corresponde pedirlo por este circuito", "Lo gestiona otra área", "Pedido repetido o ya entregado" u "Otro motivo" (con detalle obligatorio). Un rechazo por error se deshace con "Volver a pendiente".
5. Urgencia en tres niveles, como el formulario de Compras: urgente, mediana, no urgente.
6. Cada pedido lleva sede, sector, quién pide y quién autoriza, como el Formulario de requerimiento.
7. La IA nunca guarda sola: el coordinador siempre revisa y confirma.
8. Solo el admin exporta a Excel. La exportación respeta la solapa elegida (Pendientes, Comprados, etc.).

## Datos (Supabase)
- `sedes`: las opciones del Formulario de requerimiento, menos "Guardia GEDYT" (15, con "Otra").
- `insumos`: catálogo (nombre, unidad, categoría).
- `pedidos`: sede, sector, quién pide, quién autoriza, texto original y fecha.
- `pedido_items`: cada artículo del pedido, con cantidad, unidad, urgencia, clasificación, tipo, estado y motivo del rechazo.
- `accesos`: los PIN, cifrados, con su rol y su sede. No se puede leer desde afuera; la app solo pregunta "¿de quién es este PIN?" con la función `verificar_pin`.

## Validación con Compras (27/11/2026)
La compradora a cargo de todo lo no productivo usó la app compartiendo pantalla. Contó cómo trabaja hoy: el día 20 de cada mes el coordinador de recepción le manda un Excel "Pedido Sedes" con solapas por rubro. Ella lo divide a mano por proveedor y le manda a cada uno su tabla con la sede, la dirección y a nombre de quién. El proveedor presupuesta, ella compara con las facturas del mes anterior, aprueba y después coteja los remitos.

Lo que dijo de la app: es mejor que el Excel, que "muchas veces se rompía". Validó los estados y que los urgentes aparezcan primero.

| Pedido de Compras | Estado |
|---|---|
| Botón para rechazar (casos: aceite de oliva, rollos de Postnet que maneja Tesorería) | **Hecho 29/11**, con motivo visible para la sede |
| Exportar a Excel desde "Por artículo" | **Hecho 29/11**. Importarlo en Calypso sirve cuando entre lo productivo: los proveedores de no productivos no trabajan con OC |
| Sacar la sede "Guardia GEDYT" | **Hecho 29/11** |
| Foto del remito desde el celular, en "Entregados", para cotejar con lo pedido | Próximo paso |
| Datos para el proveedor por sede: dirección, horarios, referente que recibe | Próximo paso |
| Autorización del coordinador del área antes de Compras (hoy el filtro es el criterio del comprador) | Próximo paso |
| Fecha de entrega visible para la sede | Próximo paso |

## Bugs de la Actividad 2 (Jornada 3)
1. **Faltaba el botón Rechazar.** `/compras?estado=pendiente`. Pasos: entrar como admin, ir a Pendientes, buscar "Rollos de Postnet" (los maneja Tesorería). Se esperaba poder rechazarlo. Pasó que solo existía "Marcar comprado", aunque la base ya tenía el estado "rechazado". Lo encontró la usuaria (Compras) en la prueba del 27/11. Arreglo: botón Rechazar con motivo obligatorio, visible para la sede, y "Volver a pendiente".
2. **En el celular la página se desplazaba hacia el costado.** `/compras` en 390 px. Se esperaba que todo entrara en el ancho. Pasó que se desplazaba 88 px. Causa: el texto oculto para lectores de pantalla del encabezado de la tabla (posición absoluta) se escapaba del contenedor con scroll, y las 5 solapas de estado no entraban. Arreglo: el contenedor de la tabla pasó a ser su referencia de posición, las solapas se deslizan dentro de su barra y las columnas tienen ancho máximo.
3. **El formulario de rechazo se vaciaba.** Rechazar → "Otro motivo" sin detalle → Confirmar. Se esperaba que pidiera el detalle sin perder lo elegido. Pasó que el servidor devolvía el error y el formulario se vaciaba (React lo reinicia después de cada envío). Arreglo: si el motivo es "Otro", el navegador exige el detalle antes de enviar; el servidor lo sigue validando.

## Próximos pasos
1. Piloto con un coordinador real.
2. Validar el catálogo y las unidades con Compras (la compradora, a la vuelta de sus vacaciones) y con la jefa de Connect 360.
3. Los pedidos de Compras que quedaron pendientes (tabla de arriba): remito con foto, ficha de cada sede, autorización del área, fecha de entrega y agrupar por proveedor.
4. B3: insumos médicos, con una previsión según la agenda de procedimientos.
5. Usuarios personales cuando entren insumos médicos y Propofol.
