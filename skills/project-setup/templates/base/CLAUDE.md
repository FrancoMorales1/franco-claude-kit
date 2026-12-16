@AGENTS.md

## Solo para Claude Code

- Hooks en `.claude/settings.json`: `guard-bash` y `protect-tests` (antes de cada comando o edición), `format`
  (formatea y lintea lo que editás) y `verify` (corre `KIT_VERIFY_CMD` al terminar; si falla, seguís corrigiendo).
- Skills de franco-kit: `/franco-kit:ui-verify` después de cambiar UI, `/franco-kit:rules` para las reglas,
  `/franco-kit:context-architecture` si el contexto del repo quedó desactualizado.
- Antes de diseñar algo: `/grill-me` (chico o mediano) o `/egm:egm-brainstorm` (grande o de arquitectura).
- Documentación de librerías: Context7. Revisión antes del PR: subagente `franco-kit:goldfish-reviewer`.
