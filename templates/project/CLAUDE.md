@AGENTS.md

## Solo para Claude Code
- Reglas por ruta en `.claude/rules/`; hooks en `.claude/settings.json` (formateo al editar, verificación al terminar).
- La verificación del hook `Stop` usa `KIT_VERIFY_CMD` (en `.claude/settings.json` → `env`).
- Skills del kit: `/franco-kit:tdd-loop`, `/franco-kit:static-check-loop`, `/franco-kit:spec-loop`, `/franco-kit:ui-verify`.
- Antes de diseñar algo grande: `/grill-me` (chico/mediano) o `/egm:egm-brainstorm` (grande).
- Documentación de librerías: usá Context7 en vez de recordar APIs.
- Revisión antes del PR: subagente `goldfish-reviewer` (solo ve el diff y la spec).
