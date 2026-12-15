# Arquitectura de contexto

Cómo se organiza lo que un agente de código sabe de un proyecto. El objetivo es que el agente tenga **lo justo en
cada momento**: poco contexto fijo, reglas que aparecen cuando se tocan ciertos archivos, procedimientos que se cargan
solo si la tarea los necesita, y controles automáticos para lo que no se puede dejar librado al modelo.

## Las capas

```
                  siempre cargado                         bajo demanda
 ┌──────────────────────────────┐  ┌───────────────────────────┐  ┌──────────────────────────┐
 │ 1. Invariantes               │  │ 2. Reglas por ruta        │  │ 3. Carga semántica       │
 │ ~/.claude/CLAUDE.md (global) │  │ .claude/rules/*.md        │  │ skills/*/SKILL.md        │
 │ AGENTS.md / CLAUDE.md (repo) │  │ (paths: globs)            │  │ docs/ (enlazados)        │
 └──────────────────────────────┘  └───────────────────────────┘  └──────────────────────────┘
 ┌──────────────────────────────────────────────────────────────────────────────────────────┐
 │ Enforcement: hooks (guard de secretos, formato/lint al editar, verify al terminar) + CI   │
 ├──────────────────────────────────────────────────────────────────────────────────────────┤
 │ Memoria de trabajo: docs/specs/ (specs vivas) · docs/decisions/ (ADRs) · ARCHITECTURE.md  │
 ├──────────────────────────────────────────────────────────────────────────────────────────┤
 │ Fuentes de verdad: MCP / CLIs (Postgres RO, GitHub vía gh, Context7, navegador)           │
 └──────────────────────────────────────────────────────────────────────────────────────────┘
```

### 1. Invariantes (siempre cargado)
- **Global** (`global/CLAUDE.md` → `~/.claude/CLAUDE.md`): cómo se trabaja en cualquier repo (TDD, KISS, manejo de
  errores estándar, definición de terminado, prohibiciones). Igual para todos los proyectos.
- **Proyecto** (`AGENTS.md`, importado por `CLAUDE.md`): stack, mapa del repo, comandos, invariantes del proyecto.
  Gana sobre el global si se contradicen.
- Presupuesto: global < 80 líneas, proyecto < 120. Cada línea tiene que evitar un error concreto.

### 2. Reglas por ruta (al tocar archivos)
- `.claude/rules/<área>.md` con frontmatter `paths:` (globs). Claude Code las inyecta cuando el agente lee o edita
  archivos que coinciden. Ejemplo: tocar `src/api/**` carga "validá entradas con zod en el borde".
- Una regla por área (API, DB, UI, tests…), 10–30 líneas, accionables.
- Reglas globales por ruta en `~/.claude/rules/` (p. ej. `tests.md`, que aplica en cualquier repo).
- En Cursor se exportan a `.cursor/rules/*.mdc` (`globs:`) con `bin/kit-export cursor-rules`.

### 3. Carga semántica (si la tarea coincide)
- **Skills**: el agente ve solo `name` + `description` de cada una y carga el cuerpo cuando la tarea coincide.
  Por eso la `description` dice **qué hace y cuándo usarla**. Formato abierto (`SKILL.md`) que leen Claude, Cursor y Codex.
- **Docs enlazados**: `docs/ARCHITECTURE.md`, specs y ADRs se leen cuando `AGENTS.md` o una skill los señala.
- Pocas skills con descripciones que no se pisen. Auditalas con `skill-creator` si se disparan mal.

### Enforcement (hooks y CI)
El texto es una sugerencia; un hook es una garantía. Lo que **tiene** que cumplirse va acá:
- `hooks/guard.py` (plugin, en todos los proyectos): bloquea leer/editar secretos, `git push --force`, `--no-verify`.
- `.claude/hooks/format.py` (proyecto, `PostToolUse`): formatea y lintea el archivo editado; si quedan errores, el
  agente los ve en el momento.
- `.claude/hooks/verify.py` (proyecto, `Stop`): si hay cambios, corre `KIT_VERIFY_CMD`; si falla, el agente no
  puede terminar el turno hasta corregir (un reintento, para no entrar en bucle).
- CI corre la verificación completa en cada PR.

### Memoria de trabajo
- **Specs vivas** (`docs/specs/`): requisitos, criterios de aceptación, plan y estado. Permiten retomar entre
  sesiones y agentes sin depender del chat.
- **ADRs** (`docs/decisions/`): por qué se decidió algo de arquitectura.
- **`docs/ARCHITECTURE.md`**: cómo es el sistema hoy.

### Fuentes de verdad
Preferí CLIs cuando existen (menos tokens) y MCP cuando no hay CLI o aporta estructura:

| Fuente | Herramienta | Alcance |
|---|---|---|
| Docs de librerías | Context7 (plugin o conector) | global |
| Base de datos | `postgres-mcp --access-mode=restricted`, rol de solo lectura, solo desarrollo | por proyecto (`.mcp.json`) |
| GitHub (issues, PRs) | `gh` CLI (o conector de GitHub en claude.ai) | global |
| Navegador | `agent-browser` CLI (skill `ui-verify`); Playwright para E2E versionados | global |

## Bucles de desarrollo

```
 grill-me / egm ──► spec (draft→ready) ──► tdd-loop ──► static-check-loop ──► ui-verify ──► goldfish-reviewer ──► PR
                         ▲                    │ rojo→verde→refactor  │ hooks + verify                         │
                         └──── spec-loop: tareas [x], decisiones, estado ◄─────────────────────────────────────┘
```

1. **Entender**: `grill-me` (chico/mediano) o `egm` (grande) hasta que los criterios sean verificables.
2. **Spec**: `spec-loop` crea `docs/specs/<fecha>-<slug>.md` con criterios de aceptación y plan.
3. **TDD**: `tdd-loop` — test que falla por la razón esperada → mínimo código → refactor. Por criterio.
4. **Estático**: hooks en cada edición + `static-check-loop` antes del commit.
5. **UI**: `ui-verify` en el navegador real si cambió la interfaz.
6. **Revisión**: `goldfish-reviewer` (sin contexto) + `/code-review`.
7. **Cerrar**: spec `done`, ARCHITECTURE/ADR si corresponde, PR.

## Dónde va cada cosa (regla rápida)
| Si es… | Va en… |
|---|---|
| Algo que vale para todos mis proyectos | `global/CLAUDE.md` o `global/rules/` |
| Algo que vale para todo este repo | `AGENTS.md` |
| Algo que vale para una carpeta / tipo de archivo | `.claude/rules/<área>.md` |
| Un procedimiento de varios pasos | una skill |
| Algo que no se puede violar nunca | un hook o un chequeo de CI |
| Estado de un trabajo en curso | una spec |
| Por qué se eligió algo | un ADR |
