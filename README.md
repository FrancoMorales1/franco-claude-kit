# franco-claude-kit

Kit personal de desarrollo con agentes de código. Es un **marketplace de Claude Code con un plugin, `franco-kit`**,
y reúne en un solo repo versionado:

- **Setup de proyectos**: base de calidad para cualquier proyecto TypeScript y preset `next-nest` (Next.js + NestJS +
  Zod) con templates reales, tests y CI.
- **Reglas de trabajo importables**: TDD y permisos sobre tests, verificación estática, flujo ticket → worktree → PR,
  formatos de git, bitácora y tickets. Se copian a cada proyecto con un lock que detecta ediciones.
- **Arquitectura de contexto** para cualquier repo: invariantes, reglas por ruta, carga semántica, hooks, memoria de
  trabajo y fuentes de verdad (MCP).
- **Bucles de desarrollo**: TDD, verificación estática con hooks y tickets como especificación viva.
- **Herramientas de terceros evaluadas** con su instalación: Claude Code Setup, Context7, Grill Me,
  Elephant-Goldfish, Unslop, find-skills, agent-browser, Ponytail y Caveman.

Todo está en formatos abiertos (`AGENTS.md`, `SKILL.md`, Markdown, scripts Node sin dependencias), así que también
sirve para **Cursor, Codex** u otros agentes ([docs/other-agents.md](docs/other-agents.md)).

---

## Qué incluye

| Componente                               | Qué hace                                                                                                                                                                                                           |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Skill `/franco-kit:project-setup`        | Inicializa o audita un proyecto: Airbnb + Prettier, Husky, Conventional Commits, ramas `main`/`development`, `pnpm verify`, Testcontainers, CI/CD, hooks de Claude Code, `AGENTS.md`. Preset opcional `next-nest`. |
| Skill `/franco-kit:rules`                | Importa, revisa o actualiza las reglas de la librería en el proyecto.                                                                                                                                              |
| Skill `/franco-kit:context-architecture` | Arma la arquitectura de contexto en un repo existente o de otro stack (AGENTS.md, ARCHITECTURE.md, reglas por ruta, hooks, tickets, MCP).                                                                          |
| Skill `/franco-kit:ui-verify`            | Verifica cambios de UI en un navegador real con agent-browser (Playwright como alternativa).                                                                                                                       |
| Agente `franco-kit:goldfish-reviewer`    | Revisor sin contexto previo: solo ve el diff y el ticket. Para antes de abrir o mergear un PR.                                                                                                                     |
| Reglas `core`                            | `tdd` (TDD y permisos sobre tests), `verification` (bucle estático), `workflow` (ticket → worktree → PR), `git-conventions`, `memory-and-tickets`. Siempre activas.                                                |
| Reglas `next-nest`                       | `contracts` (Zod obligatorio en cada endpoint), `monorepo`, `api` y `web` (estas dos solo al tocar `apps/api/` o `apps/web/`).                                                                                     |
| Hooks del template                       | `guard-bash`, `protect-tests`, `format` (al editar) y `verify` (al terminar el turno). Se copian a cada proyecto.                                                                                                  |
| `global/CLAUDE.md`                       | Invariantes para todos los repos: TDD, KISS, manejo de errores, qué es "terminado", prohibiciones.                                                                                                                 |
| CLI `node src/cli.mjs`                   | `rules` (reglas del proyecto), `install` (este dispositivo) y `export` (skills y reglas para otros agentes).                                                                                                       |

Documentación:

- [docs/context-architecture.md](docs/context-architecture.md): el modelo de capas, los bucles y dónde va cada cosa.
- [docs/tools.md](docs/tools.md): herramientas de terceros (qué, por qué, alcance, instalación) y qué se descartó.
- [docs/other-agents.md](docs/other-agents.md): equivalencias para Cursor, Codex y claude.ai.
- [docs/decisions/](docs/decisions/): ADRs del kit.

---

## Instalación

### En cada dispositivo (una vez)

Requisitos: `git`, Node 22+, Claude Code. `npx` para las skills de terceros, `uv` para el MCP de Postgres.

```bash
git clone https://github.com/FrancoMorales1/franco-claude-kit.git ~/franco-claude-kit
cd ~/franco-claude-kit
node src/cli.mjs install --dry-run    # muestra todo lo que va a hacer
node src/cli.mjs install              # global + plugins + egm + skills + browser
node src/cli.mjs install --optional   # suma Ponytail y Caveman (leé docs/tools.md antes)
```

| Grupo      | Qué instala                                                                                                            |
| ---------- | ---------------------------------------------------------------------------------------------------------------------- |
| `global`   | Enlaza `global/CLAUDE.md` → `~/.claude/CLAUDE.md` (nunca pisa uno existente: avisa para integrarlo a mano).            |
| `plugins`  | Este plugin y los oficiales: `claude-code-setup`, `context7`, `typescript-lsp`, `pyright-lsp`, `claude-md-management`. |
| `egm`      | Elephant-Goldfish Model (Google).                                                                                      |
| `skills`   | Con `npx skills`: grill-me, unslop, find-skills y la skill de agent-browser.                                           |
| `browser`  | CLI de agent-browser y su Chromium.                                                                                    |
| `optional` | Ponytail y Caveman (solo con `--optional`).                                                                            |

Grupos sueltos: `--only global,plugins`. Skills de terceros también para Cursor/Codex:
`--skills-agents claude-code,cursor,codex`. Si un paso falla (por ejemplo, porque ya estaba instalado), sigue con el
resto y lo lista al final.

Solo el plugin, sin el script:

```bash
claude plugin marketplace add FrancoMorales1/franco-claude-kit
claude plugin install franco-kit@franco-kit
```

Actualizar: `git pull` (el enlace de `global/` se actualiza solo) y `claude plugin update franco-kit@franco-kit`
(o auto-update en `/plugin` → Marketplaces).

### En tu cuenta de claude.ai

No hace falta subir las skills: en Claude Code llegan con el plugin, y subirlas además las cargaría dos veces. Lo
que sí vale configurar en la cuenta (sirve en cualquier dispositivo) son los **conectores** de GitHub y Context7.

---

## Usar en un proyecto

- **Proyecto nuevo** (TypeScript): en una carpeta vacía, `/franco-kit:project-setup`. Deja el entorno completo,
  importa las reglas, genera `AGENTS.md` y declara el plugin en `.claude/settings.json`.
- **Proyecto existente o de otro stack**: `/franco-kit:context-architecture`. Releva el repo, importa las reglas
  `core`, arma `AGENTS.md`, `docs/ARCHITECTURE.md`, reglas por ruta propias, hooks y tickets, y lo propone en un PR.
  Para auditar solo el entorno: `/franco-kit:project-setup` en modo auditoría (no toca nada sin preguntar).
- **Después de actualizar el kit**: `/franco-kit:rules update` en cada proyecto. Las reglas editadas en el proyecto
  no se pisan sin confirmación.
- **Recomendaciones extra para un repo**: `/claude-code-setup` (plugin oficial).

### Cómo llega cada cosa al proyecto

- **Skills y agentes** viven en el plugin y están disponibles donde está habilitado. Los proyectos lo declaran en su
  `.claude/settings.json`, así en otra máquina Claude Code ofrece instalarlo.
- **Reglas**: un plugin no puede traer reglas, así que se copian a `.claude/rules/franco-kit/` y se commitean con el
  proyecto. El lock `.claude/franco-kit.json` distingue una regla desactualizada de una editada (ADR 0001).
- **Hooks**: `project-setup` (o `context-architecture`) los copia al proyecto, para que funcionen aunque el plugin no
  esté instalado.

---

## Cómo trabajar

```
grill-me / egm ─► ticket ─► worktree ─► TDD ─► verificación ─► ui-verify ─► goldfish-reviewer ─► PR a development
```

1. **Aclarar**: `/grill-me` para algo chico o mediano; `/egm:egm-brainstorm` para algo grande o de arquitectura.
2. **Ticket** en `docs/tickets/` con criterios de aceptación y tests planeados (es la especificación viva del cambio).
3. **Worktree** desde `origin/development` con una branch `<tipo>/T-<n>-<slug>` (regla `core/workflow.md`).
4. **TDD**: cada test nuevo falla primero por la razón esperada; después el código mínimo y el refactor.
5. **Verificación**: los hooks formatean en cada edición y no dejan terminar con lint o tipos rotos; `pnpm verify`
   corre en `pre-push` y en CI.
6. **UI**: "verificá la pantalla con ui-verify".
7. **Revisión**: "revisá con goldfish-reviewer" + `/code-review`.
8. **Cerrar**: ticket `done`, entrada en la bitácora, ADR/`ARCHITECTURE.md` si cambió algo estructural, PR.

Otros usos: `/unslop` para textos que se publican (README, PRs), `/find-skills` para buscar skills (se evalúan y se
suman al kit por PR, no se instalan directo), "usá Context7" para la API actual de una librería.

---

## Desarrollo del kit

Estructura, comandos, cómo agregar skills, agentes y reglas, y cómo publicar una versión:
[`.claude/CLAUDE.md`](.claude/CLAUDE.md). En corto: `pnpm verify` (formato, lint, tests con coverage y
`claude plugin validate --strict`), ticket + branch + PR, versión en `plugin.json` y entrada en `CHANGELOG.md`.

## Licencia

MIT
