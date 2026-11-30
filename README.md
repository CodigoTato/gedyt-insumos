# Insumos de sedes · Gedyt

App para que las sedes de Gedyt pidan insumos generales escribiendo en lenguaje libre. La IA arma el pedido, el coordinador lo confirma y Compras lo ve en un tablero.

- **Producción:** https://gedyt-insumos.vercel.app
- **Qué hace y por qué:** ver [SPEC.md](SPEC.md)
- Proyecto del programa AI-Centric Management (IAE, Universidad Austral), entregable B2.

## Cómo está armada

| Pieza | Para qué | Dónde |
|---|---|---|
| **Next.js 16** | Las pantallas y la lógica del servidor | `src/` |
| **Supabase** | La base compartida: sedes, catálogo, pedidos y PIN | Proyecto `aicm-curso` |
| **Vercel** | Publica la app y guarda las claves | Proyecto `gedyt-insumos` |
| **Claude Haiku** | Convierte el texto libre en artículos del catálogo | `src/lib/ai.ts` |

Pantallas:
- `/` entrada con PIN y menú según el rol.
- `/pedir` el pedido en texto libre, la revisión y la confirmación.
- `/mis-pedidos` (sede) el estado de los pedidos de la sede.
- `/compras` (admin) el tablero por artículo y por sede, con los cambios de estado.

## Correrla en tu compu

1. `npm install`
2. Copiar `.env.example` a `.env.local` y completar:
   - `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY`: en Supabase → Project Settings → API Keys.
   - `SESSION_SECRET`: cualquier texto largo al azar (`openssl rand -hex 32`).
   - La IA: `ANTHROPIC_API_KEY` (clave de console.anthropic.com) o, con Vercel AI Gateway, `vercel env pull`.
3. `npm run dev` y abrir http://localhost:3000

## Base de datos

Se crea corriendo, en este orden, en el SQL Editor de Supabase o con `supabase db query --remote=<ref> -f <archivo>`:
1. `supabase/schema.sql`: tablas, reglas de acceso (RLS), las 15 sedes y el catálogo.
2. `supabase/accesos.sql`: la tabla de PIN y la función `verificar_pin`.
3. `supabase/2026-11-29-rechazo-y-guardia.sql`: solo para una base creada antes del 29/11. Agrega el motivo del rechazo y saca la sede "Guardia GEDYT".

4. `supabase/2026-11-30-acceso-de-prueba.sql`: el rol "visor" (Compras en solo lectura, ve solo pedidos de demostración y de la Sede de prueba) y la Sede de prueba, para la revisión entre pares.

Pedidos de demostración (opcional): `supabase/demo-pedidos.sql` los carga y `supabase/demo-borrar.sql` los borra.

Los PIN no están en el repo. Se cargan cifrados con `extensions.crypt('<pin>', extensions.gen_salt('bf'))`, y la lista para repartir se guarda fuera del repo.

## Publicar

`vercel deploy --prod`. Las variables de entorno de producción se cargan en Vercel → Settings → Environment Variables: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SESSION_SECRET` y la de la IA.

## Seguridad (los seis chequeos de la Jornada 3)

1. **RLS activado en todas las tablas.** `accesos` no tiene ninguna política: no se lee desde afuera.
2. **Probado con dos usuarios.** El PIN de INEBA ve solo los pedidos de INEBA; el de otra sede no los ve; un PIN de sede que entra a `/compras` vuelve al inicio.
3. **Datos con la clave publicable.** La app usa solo la publishable, y siempre desde el servidor.
4. **Ningún secreto con `NEXT_PUBLIC_`.** Las claves viven en Vercel y solo las lee el servidor.
5. **`.env.local` en `.gitignore`** y repo privado.
6. **Base al día y `npm run build` verde.**

La sesión es una cookie `httpOnly` firmada con `SESSION_SECRET`: dice el rol y la sede, y no se puede falsificar a mano.
