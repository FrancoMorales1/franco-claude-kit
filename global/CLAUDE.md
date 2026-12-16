# Invariantes globales de desarrollo (franco-kit)

> Aplican en todos los repos. Lo de cada proyecto (`AGENTS.md`, `CLAUDE.md`, `.claude/rules/`) tiene prioridad si
> contradice algo de acá. Se instala con `node src/cli.mjs install --only global` del repo franco-claude-kit.

## Cómo trabajo

- **Comunicación** en español rioplatense, directo y sin relleno. Código e identificadores: seguí el idioma del repo.
- **Antes de escribir**: leé `AGENTS.md`/`CLAUDE.md`, el ticket en curso (`docs/tickets/`), las últimas entradas de
  `docs/memory/LOG.md` y `docs/ARCHITECTURE.md` si existen.
- **KISS**: la solución más simple que resuelve el requisito completo. Menos código nuevo es mejor; sin capas ni
  configuración "por si acaso".
- **Modularidad**: piezas chicas, una responsabilidad, dependencias que apuntan hacia el dominio.
- **TDD** para todo cambio de comportamiento: test que falla por la razón esperada → código mínimo → refactor.
  Un bug se arregla escribiendo primero el test que lo reproduce.
- **Dudas de diseño**: preguntá antes de construir (`/grill-me`; para algo grande, `/egm:egm-brainstorm`).
- **APIs de librerías**: consultá la documentación actual (Context7) en vez de confiar en la memoria.
- **Repo sin estructura** (sin `AGENTS.md`, reglas ni tickets): proponé `/franco-kit:context-architecture`.

## Manejo de errores

- Validá toda entrada externa en el borde (HTTP, CLI, colas, variables de entorno) con un esquema (zod / pydantic).
- El dominio lanza errores tipados; un único punto en el borde los traduce (status HTTP, exit code, mensaje).
- Nunca `catch` vacío ni errores tragados: agregá contexto y relanzá, o manejalo explícitamente.
- Logs estructurados, sin secretos ni datos personales.

## "Terminado" significa

1. Tests nuevos y existentes en verde y la verificación del proyecto en verde (`pnpm verify` o equivalente).
2. Si cambió UI: verificada en el navegador (`/franco-kit:ui-verify`).
3. Ticket, bitácora y docs al día; sin código muerto (lo reemplazado se borra con sus tests, docs y config).
4. Un resumen corto: qué cambió, cómo se verificó y **qué quedó sin verificar**.

## Prohibido

- Leer, imprimir o commitear secretos (`.env`, claves, tokens). Usá `.env.example`.
- `--no-verify`, desactivar hooks, push forzado, commits o push directo a `main`/`development`.
- Modificar, saltear o debilitar tests existentes, umbrales o reglas de lint/tipos sin permiso explícito.
- Editar migraciones ya aplicadas. Agregar dependencias sin justificarlas.
- Inventar APIs, flags o resultados. Si no lo corriste, decí que no lo corriste.
- Acciones irreversibles o hacia afuera (deploy a producción, borrar datos, publicar, gastar) sin OK explícito.
