# Bitácora y tickets

## Bitácora: `docs/memory/LOG.md`

Registrar decisiones y cambios relevantes (no cada commit). La hora siempre real:
`date '+%Y-%m-%d %H:%M %z'`. Nunca inventarla. Agregar al final:

```
## 2026-12-08 21:35 -0300 · T-012 · decisión
Qué se decidió o cambió, por qué, y qué alternativas se descartaron.
```

Tipos: `decisión`, `cambio`, `bug`, `descubrimiento`, `pendiente`. Una decisión de arquitectura lleva además un ADR en `docs/decisions/`.
Si hay conflicto de merge en el LOG: conservar ambas entradas en orden cronológico.

## Tickets: `docs/tickets/`

Un archivo por ticket desde `_TEMPLATE.md`. Todo pendiente que surja y no se haga en el momento va a un ticket nuevo, nunca queda solo en el chat.
