# franco-kit

Kit personal de desarrollo con agentes de código (repo público `franco-claude-kit`). El repo es a la vez el marketplace (`.claude-plugin/marketplace.json`) y su único plugin, `franco-kit`, que es la raíz. Decisiones: ADR 0001 (diseño) y 0002 (consolidación).

## Estructura

| Ruta                              | Qué es                                                                                                                                                                                           |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `.claude-plugin/plugin.json`      | Manifiesto del plugin. Su `version` decide cuándo los usuarios reciben una actualización.                                                                                                        |
| `skills/<nombre>/SKILL.md`        | Skills, invocados como `/franco-kit:<nombre>`.                                                                                                                                                   |
| `agents/<nombre>.md`              | Subagentes, `franco-kit:<nombre>` (`goldfish-reviewer`).                                                                                                                                         |
| `rules/<set>/*.md`                | Reglas que se copian a los proyectos con `/franco-kit:rules add <set>`.                                                                                                                          |
| `src/`                            | CLI (`node src/cli.mjs rules`, `install`, `export`): reglas, instalación por dispositivo y exportación a otros agentes. No va en `bin/`: claude.ai y Cowork no instalan plugins con esa carpeta. |
| `skills/project-setup/templates/` | Archivos que se copian a cada proyecto (no se lintean acá: se verifican en el proyecto).                                                                                                         |
| `global/CLAUDE.md`                | Instrucciones globales para todos los repos (`install --only global` las enlaza en `~/.claude/`).                                                                                                |
| `docs/`                           | Arquitectura de contexto, herramientas de terceros, otros agentes, ADRs, bitácora y tickets.                                                                                                     |
| `tests/`                          | node:test: CLI de reglas, hooks de los templates y estructura de la librería.                                                                                                                    |

## Comandos

| Comando                 | Qué hace                                                                                                               |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `pnpm verify`           | Formato, lint (Airbnb), tests con coverage (≥ 90% en `src/`) y `claude plugin validate --strict`. Lo corre `pre-push`. |
| `pnpm test`             | Solo los tests.                                                                                                        |
| `claude --plugin-dir .` | Abre una sesión con la versión local del plugin (para probar un skill o agente sin publicar).                          |

## Reglas de trabajo

Las de `rules/core/` rigen también acá (`.claude/rules/core` es un symlink a esa carpeta): ticket, worktree desde `development`, TDD, bitácora. Diferencias con un proyecto generado:

- **Ramas de Jarvis**: el agente solo puede pushear `jarvis/*`, así que usa `jarvis/<tipo>/T-<n>-<slug>` (lo acepta `check-branch-name.sh`).
- **Rama por defecto: `main`**, porque es la que clona el marketplace: los proyectos solo reciben lo liberado. El trabajo igual sale de `origin/development` y los PRs van a `development` (`gh pr create --base development`).
- **Release**: PR de `development` a `main` (merge commit) con la versión subida en `.claude-plugin/plugin.json` y su entrada en `CHANGELOG.md`. El CI lo exige: sin cambio de versión, Claude Code no trae la actualización. No hay semantic-release.
  - **major**: obliga a tocar algo en los proyectos (renombrar o borrar un set o una regla, cambiar el CLI o el lock).
  - **minor**: skills, agentes, reglas o presets nuevos.
  - **patch**: correcciones y aclaraciones.

## Agregar cosas

- **Skill**: `skills/<nombre>/SKILL.md` con `name` igual a la carpeta y `description` (qué hace y cuándo usarlo, hasta 1536 caracteres). Menos de 500 líneas: el detalle va en archivos al lado, referenciados con `${CLAUDE_SKILL_DIR}`. Para archivos del plugin fuera del skill, `${CLAUDE_PLUGIN_ROOT}`.
- **Agente**: `agents/<nombre>.md` con `name`, `description` (cuándo delegarle) y opcionales `tools`, `disallowedTools`, `model`, `effort`, `skills`, `memory`, `isolation`. En plugins Claude Code ignora `hooks`, `mcpServers`, `permissionMode` e `initialPrompt`: el test falla si aparecen.
- **Regla**: `rules/<set>/<nombre>.md` con título `# ...`. Frontmatter opcional, solo `paths` (lista de globs) para cargarla únicamente cuando Claude toca esos archivos. Nada que no sea una regla dentro de `rules/` (ni README): en el proyecto todo `.md` se carga.
- **Set nuevo** (por ejemplo, otro stack): carpeta nueva en `rules/`.
- **Herramienta de terceros**: documentarla en `docs/tools.md` (qué, por qué, alcance, instalación) y, si se instala por defecto, sumarla a `src/install.mjs`.
- **Contenido público**: nada de IPs, nombres de máquinas, mails ni datos personales.
- Cambiar una regla existente cambia lo que reciben todos los proyectos al hacer `rules update`: anotarlo en el CHANGELOG.

## Probar y publicar

- Antes de liberar, probar el skill o agente nuevo con `claude --plugin-dir <ruta de este repo>` desde un proyecto de prueba.
- Después del merge a `main`, en cada máquina: `claude plugin marketplace update franco-kit` y `claude plugin update franco-kit@franco-kit` (o auto-update activado en `/plugin`).
