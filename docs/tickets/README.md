# Tickets

Un archivo por ticket: `T-<número>-<slug>.md`, copiado de `_TEMPLATE.md`.

- **Número**: el siguiente al mayor que exista en `origin/development` y en los PRs abiertos (hacer `git fetch` antes).
- **Status**: `open` → `in-progress` → `done` | `cancelled`. Se marca `done` en el mismo PR que lo resuelve.
- **Criterios de aceptación**: cada uno se convierte en al menos un test.
- Todo pendiente que surja y no se haga en el momento se registra como ticket nuevo.

Abiertos: `grep -lE '^status: (open|in-progress)' docs/tickets/T-*.md`
