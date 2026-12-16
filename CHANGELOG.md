# Changelog

Versiones del plugin `franco-kit` (hasta 1.x `agents-library`) (`.claude-plugin/plugin.json`). Lo más nuevo arriba.

## 2.0.1 — 2026-12-15

- `context-architecture`: copiar también `docs/memory/LOG.md merge=union` de `.gitattributes` (al aplicarla en un repo real, dos ramas chocaron en la bitácora).

## 2.0.0 — 2026-12-15

Se juntan agents-library y franco-claude-kit en este repo (ADR 0002).

- **Breaking**: el plugin pasa a llamarse `franco-kit` (`franco-kit@franco-kit`, repo `FrancoMorales1/franco-claude-kit`); las reglas se importan a `.claude/rules/franco-kit/` y el lock pasa a `.claude/franco-kit.json`. Para migrar un proyecto: renombrar ese directorio y ese archivo, y actualizar `extraKnownMarketplaces` y `enabledPlugins` en su `.claude/settings.json`.
- Template base: `AGENTS.md` es la fuente de verdad (la leen Claude, Cursor y Codex) y `CLAUDE.md` la importa; nuevo `docs/ARCHITECTURE.md`.
- Bucle de verificación estática: hooks `format.mjs` (PostToolUse) y `verify.mjs` (Stop, con `KIT_VERIFY_CMD`) y regla `core/verification.md`.
- `guard-bash` bloquea leer secretos (`cat .env`, claves) y el template niega leer claves con `Read`.
- Preset `next-nest`: `.mcp.json` con Postgres de solo lectura (`postgres-mcp --access-mode=restricted`); la regla `web.md` pide verificar la UI en el navegador.
- Skills nuevas: `context-architecture` (repos existentes o de otros stacks) y `ui-verify` (agent-browser). Agente nuevo: `goldfish-reviewer`.
- CLI: `install` (instrucciones globales, plugins oficiales, Elephant-Goldfish, skills de terceros, agent-browser; `--dry-run`, `--only`, `--optional`) y `export` (`skills` para otros agentes, `cursor-rules`).
- `check-branch-name.sh` acepta el prefijo `jarvis/`.
- Docs: `global/CLAUDE.md`, `docs/context-architecture.md`, `docs/tools.md`, `docs/other-agents.md`.

## 1.0.0 — 2026-12-12

Primera versión de la librería.

- Skill `project-setup`, migrado desde `~/.claude/skills/project-setup`: base para cualquier stack y preset `next-nest` (Next.js + NestJS + Zod, Drizzle, Redis, MUI, TanStack Query, GSAP + Lenis, MSW, Playwright, Stryker, knip).
- Las reglas de trabajo dejan de ir dentro del `CLAUDE.md` generado: pasan a `rules/core` y `rules/next-nest`, y se importan a `.claude/rules/agents-library/`. `api.md` y `web.md` se cargan solo al tocar `apps/api/` o `apps/web/`.
- Skill `rules` y CLI de reglas (`src/cli.mjs rules`: `list`, `status`, `add`, `update`, `remove`) con lock `.claude/agents-library.json` para detectar reglas editadas en el proyecto.
- El `.claude/settings.json` generado declara el marketplace y habilita el plugin. `.prettierignore` excluye las reglas importadas.
- Tests de los hooks `protect-tests` y `guard-bash`.
