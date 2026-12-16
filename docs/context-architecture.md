# Arquitectura de contexto

Cómo se organiza lo que un agente de código sabe de un proyecto. El objetivo: **lo justo en cada momento**. Poco
contexto fijo, reglas que aparecen al tocar ciertos archivos, procedimientos que se cargan solo si la tarea los
necesita, y controles automáticos para lo que no se puede dejar librado al modelo.

## Capas

```
                 siempre cargado                          bajo demanda
 ┌────────────────────────────────┐ ┌──────────────────────────────┐ ┌─────────────────────────────┐
 │ 1. Invariantes                 │ │ 2. Reglas por ruta           │ │ 3. Carga semántica          │
 │ ~/.claude/CLAUDE.md (global)   │ │ .claude/rules/**/*.md        │ │ skills (SKILL.md)           │
 │ AGENTS.md (+ CLAUDE.md que lo  │ │ con `paths:` (globs)         │ │ docs/ARCHITECTURE.md, ADRs  │
 │ importa) · reglas sin paths    │ │                              │ │ (enlazados desde AGENTS.md) │
 └────────────────────────────────┘ └──────────────────────────────┘ └─────────────────────────────┘
 ┌───────────────────────────────────────────────────────────────────────────────────────────────┐
 │ Enforcement: hooks de Claude Code (guard-bash, protect-tests, format, verify) · Husky · CI    │
 ├───────────────────────────────────────────────────────────────────────────────────────────────┤
 │ Memoria de trabajo: docs/tickets/ (requisitos y estado) · docs/memory/LOG.md · docs/decisions │
 ├───────────────────────────────────────────────────────────────────────────────────────────────┤
 │ Fuentes de verdad: Postgres (MCP solo lectura) · GitHub (gh) · Context7 · navegador (CLI)     │
 └───────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 1. Invariantes (siempre cargado)

- **Global** (`global/CLAUDE.md` → `~/.claude/CLAUDE.md`): cómo se trabaja en cualquier repo (TDD, KISS, manejo de
  errores, definición de terminado, prohibiciones). Lo enlaza `node src/cli.mjs install --only global`.
- **Proyecto** (`AGENTS.md`): qué es, stack, comandos, invariantes del proyecto. Es la fuente de verdad para
  cualquier agente; `CLAUDE.md` solo lo importa (`@AGENTS.md`) y suma lo propio de Claude Code.
- **Reglas sin `paths`** de `.claude/rules/` (por ejemplo `core/tdd.md`, `core/workflow.md`): se cargan siempre.
- Presupuesto: global < 80 líneas, `AGENTS.md` < 120. Cada línea tiene que evitar un error concreto.

### 2. Reglas por ruta (al tocar archivos)

- `.claude/rules/**/*.md` con frontmatter `paths:`. Claude Code las inyecta cuando el agente lee o edita archivos que
  coinciden. Ejemplo: tocar `apps/api/**` carga `next-nest/api.md`.
- Las **reglas de la librería** se copian a `.claude/rules/franco-kit/<set>/` con `/franco-kit:rules add <set>` y se
  sincronizan con un lock (ADR 0001): un plugin no puede traer reglas, y así quedan versionadas con el proyecto.
- Las **reglas propias** del proyecto van en `.claude/rules/<área>.md`, fuera de `franco-kit/`.
- En Cursor: `node src/cli.mjs export cursor-rules` las convierte a `.cursor/rules/*.mdc` (`globs:`).

### 3. Carga semántica (si la tarea coincide)

- **Skills**: el agente ve solo `name` + `description` y carga el cuerpo cuando la tarea coincide; por eso la
  descripción dice qué hace **y cuándo usarla**. Formato abierto (`SKILL.md`) que leen Claude, Cursor y Codex.
- **Docs enlazados**: `docs/ARCHITECTURE.md` y los ADRs se leen cuando `AGENTS.md`, una regla o una skill los señala.
- Pocas skills con descripciones que no se pisen.

### Enforcement

El texto es una sugerencia; un hook es una garantía. Lo que **tiene** que cumplirse va acá:

| Hook / control                   | Cuándo                  | Qué hace                                                                                                                           |
| -------------------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `guard-bash.mjs`                 | antes de cada comando   | Bloquea `--no-verify`, `HUSKY=0`, commits/push directo o forzado a `main`/`development`, leer secretos. Pide OK para borrar tests. |
| `protect-tests.mjs`              | antes de cada edición   | Pide OK para editar tests que ya existían en `development`.                                                                        |
| `format.mjs`                     | después de cada edición | Prettier + `eslint --fix` del archivo; devuelve los errores que quedan.                                                            |
| `verify.mjs`                     | al terminar el turno    | Si hay cambios, corre `KIT_VERIFY_CMD`; si falla, el agente sigue corrigiendo.                                                     |
| Husky (`pre-commit`, `pre-push`) | commit / push           | lint-staged + secretlint, commitlint, nombre de branch y `pnpm verify`.                                                            |
| CI                               | cada PR                 | `pnpm verify`, título del PR, secretlint.                                                                                          |

### Memoria de trabajo

- **Tickets** (`docs/tickets/T-XXX-*.md`): criterios de aceptación, tests planeados y estado. Una tarea = un ticket
  = un worktree = un PR. Son la "spec viva" de cada cambio: se escriben antes del código y se cierran con el PR.
- **Bitácora** (`docs/memory/LOG.md`): decisiones, cambios, bugs y descubrimientos, con hora real.
- **ADRs** (`docs/decisions/`) y **`docs/ARCHITECTURE.md`**: por qué se decidió algo y cómo es el sistema hoy.

### Fuentes de verdad

Preferí CLIs cuando existen (menos tokens) y MCP cuando aportan estructura:

| Fuente            | Herramienta                                                             | Alcance              |
| ----------------- | ----------------------------------------------------------------------- | -------------------- |
| Docs de librerías | Context7 (plugin oficial o conector de claude.ai)                       | dispositivo / cuenta |
| Base de datos     | `postgres-mcp --access-mode=restricted` contra desarrollo (`.mcp.json`) | proyecto             |
| GitHub            | `gh` CLI (o el conector de GitHub en claude.ai)                         | dispositivo / cuenta |
| Navegador         | `agent-browser` (skill `ui-verify`); Playwright para E2E versionados    | dispositivo          |

## Bucles de desarrollo

```
 grill-me / egm ──► ticket ──► worktree ──► TDD (rojo → verde → refactor) ──► verificación ──► ui-verify ──► goldfish-reviewer ──► PR
                     ▲                         │ core/tdd.md                    │ core/verification.md                           │
                     └──────── ticket y bitácora al día (core/workflow.md, core/memory-and-tickets.md) ◄───────────────────────┘
```

1. **Entender**: `/grill-me` (chico o mediano) o `/egm:egm-brainstorm` (grande o de arquitectura) hasta que los
   criterios de aceptación sean verificables.
2. **Ticket**: criterios de aceptación y tests planeados (`docs/tickets/_TEMPLATE.md`).
3. **TDD** (`core/tdd.md`): cada test nuevo falla primero por la razón esperada; después el código mínimo.
4. **Verificación estática** (`core/verification.md`): hooks en cada edición y al terminar; `pnpm verify` al final.
5. **UI**: `/franco-kit:ui-verify` en el navegador real si cambió la interfaz.
6. **Revisión**: subagente `franco-kit:goldfish-reviewer` (sin contexto) y `/code-review`.
7. **Cerrar**: ticket `done`, bitácora, ADR y `ARCHITECTURE.md` si cambió algo estructural, PR.

## Dónde va cada cosa

| Si es…                                           | Va en…                                                   |
| ------------------------------------------------ | -------------------------------------------------------- |
| Algo que vale para todos mis repos               | `global/CLAUDE.md`                                       |
| Una regla de trabajo para todos los proyectos    | `rules/<set>/` de este repo (se importa con `rules add`) |
| Algo que vale para todo un repo                  | su `AGENTS.md`                                           |
| Algo que vale para una carpeta / tipo de archivo | `.claude/rules/<área>.md` del repo, con `paths:`         |
| Un procedimiento de varios pasos                 | una skill                                                |
| Algo que no se puede violar nunca                | un hook o un chequeo de CI                               |
| El estado de una tarea                           | su ticket                                                |
| Por qué se eligió algo                           | un ADR (y una línea en la bitácora)                      |
