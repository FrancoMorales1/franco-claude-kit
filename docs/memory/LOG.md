# Bitácora del proyecto

Decisiones y cambios relevantes, en orden cronológico (lo más nuevo al final).
Hora real con `date '+%Y-%m-%d %H:%M %z'`. Formato:

```
## AAAA-MM-DD HH:MM ±ZZZZ · T-XXX · decisión | cambio | bug | descubrimiento | pendiente
Qué pasó, por qué, y qué alternativas se descartaron (1 a 5 líneas).
```

---

## 2026-12-12 03:42 -0300 · — · decisión

Se crea agents-library como marketplace privado de Claude Code con un plugin en la raíz, en lugar del skill de usuario `~/.claude/skills/project-setup`. Skills y agentes viajan en el plugin; las reglas se copian a `.claude/rules/agents-library/` de cada proyecto con un CLI y un lock, porque un plugin no puede traer reglas. Detalle en ADR 0001.

## 2026-12-12 03:42 -0300 · — · cambio

Migrado `project-setup` (base + preset next-nest). El `CLAUDE.md` generado queda con los datos del proyecto; las reglas de trabajo pasan a `rules/core` y `rules/next-nest`. Se agregan el skill `rules`, el CLI de reglas (`src/cli.mjs`) y tests para los hooks `protect-tests` y `guard-bash`, que no tenían.

## 2026-12-15 21:42 -0300 · T-003 · decisión

agents-library y franco-claude-kit se juntan en franco-claude-kit; el plugin pasa a llamarse `franco-kit` (2.0.0). Se queda el diseño de agents-library (reglas con lock, tickets, bitácora, development) y se suman del kit: AGENTS.md portable, hooks del bucle de verificación, ui-verify, context-architecture, goldfish-reviewer, `install`/`export` en el CLI y la evaluación de herramientas de terceros. Se descartan las skills de bucles (las cubren reglas siempre activas) y los scripts Python. ADR 0002.
