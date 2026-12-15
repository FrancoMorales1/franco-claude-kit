# Invariantes globales de desarrollo (franco-claude-kit)

> Aplican en todos los proyectos. Lo específico de cada repo está en su `AGENTS.md` / `CLAUDE.md`,
> que tiene prioridad si contradice algo de acá.

## Cómo trabajo
- **Comunicación**: en español rioplatense, directo, sin relleno. Código, identificadores y commits: seguí el idioma
  que ya usa el repo; en repos nuevos, código en inglés y docs en español.
- **Leé antes de escribir**: `AGENTS.md`, `docs/ARCHITECTURE.md` y la spec activa en `docs/specs/` si existen.
- **KISS**: la solución más simple que resuelve el requisito completo. Sin capas, abstracciones ni configuración
  "por si acaso". Menos código nuevo es mejor.
- **Modularidad**: piezas chicas, una responsabilidad, dependencias que apuntan hacia el dominio.
- **TDD** para todo cambio de comportamiento: test que falla por la razón esperada → código mínimo → refactor
  (skill `tdd-loop`). Un bug se arregla escribiendo primero el test que lo reproduce.
- **Specs vivas**: trabajo no trivial = spec en `docs/specs/` actualizada mientras avanzás (skill `spec-loop`).
- **Dudas de diseño**: preguntá antes de construir (skill `grill-me`) en vez de suponer.
- **APIs de librerías**: consultá la documentación actual (Context7) en vez de confiar en la memoria.

## Manejo de errores (estándar)
- Validá toda entrada externa en el borde (HTTP, CLI, colas, variables de entorno) con un esquema (zod / pydantic).
- El dominio lanza errores tipados; un único punto en el borde los traduce (HTTP, exit code, mensaje).
- Nunca `catch` vacío ni errores tragados. Si atrapás: agregá contexto y relanzá, o manejalo explícitamente.
- Fallá rápido y con mensajes accionables. Logs estructurados sin secretos ni datos personales.

## "Terminado" significa
1. Tests nuevos y existentes en verde, y la verificación estática del proyecto pasa (skill `static-check-loop`).
2. Si tocaste UI, la verificaste en el navegador (skill `ui-verify`).
3. Spec y docs actualizadas; sin código muerto (lo que se reemplaza se borra, con sus tests, docs y config).
4. Un resumen corto: qué cambió, cómo se verificó y **qué quedó sin verificar**.

## Prohibido
- Leer, imprimir o commitear secretos (`.env`, claves, tokens, credenciales). Usá `.env.example`.
- `git push --force` (salvo `--force-with-lease` con OK explícito), push directo a `main`, `--no-verify`.
- Desactivar, saltear o debilitar tests, reglas de lint o chequeos de tipos para que algo pase.
- Editar migraciones ya aplicadas.
- Agregar dependencias sin justificarlas (¿la plataforma o una dependencia existente ya lo resuelve?).
- Inventar APIs, flags o resultados de comandos. Si no lo corriste, decí que no lo corriste.
- Acciones irreversibles o hacia afuera (deploy a producción, borrar datos, publicar, gastar) sin OK explícito.

## Git
- Ramas por tema (`feat/…`, `fix/…`), commits chicos con Conventional Commits, PR con descripción y cómo probarlo.
