# Flujo de trabajo

## Al empezar cada sesión

1. Leer las últimas entradas de la bitácora: `tail -n 60 docs/memory/LOG.md`.
2. Ver tickets abiertos: `grep -lE '^status: (open|in-progress)' docs/tickets/T-*.md`.
3. Confirmar worktree y branch: `git branch --show-current`. En `main` o `development` no se trabaja.

## Una tarea = un ticket = un worktree = un PR

1. **Ticket.** Usar uno existente o crearlo en `docs/tickets/` (ver su README). Pasarlo a `in-progress`.
2. **Worktree desde development.**
   ```bash
   git fetch origin
   git worktree add .worktrees/T-012 -b feat/T-012-slug origin/development
   cd .worktrees/T-012 && pnpm install
   cp ../../.env .env   # si el proyecto usa .env
   ```
   Si la sesión ya corre en un worktree creado por la app, renombrar la branch al formato:
   `git branch -m feat/T-012-slug`.
3. **Tests primero** (ver la regla de TDD). Verlos fallar.
4. **Implementar** lo mínimo para pasar a verde; después refactorizar con los tests en verde.
5. **Cerrar**: `pnpm verify` en verde, entrada en la bitácora, ticket en `done` con el link al PR.
6. **PR a development**: `gh pr create --base development` con título Conventional Commit y el cuerpo del template.
7. **Después del merge** (confirmar con `gh pr view <n> --json state` que dice `MERGED`):
   ```bash
   cd <raíz del repo>
   git worktree remove .worktrees/T-012
   git branch -D feat/T-012-slug   # -D: con squash el commit original no queda en development
   git fetch --prune
   ```

**Release** (solo cuando el usuario lo pide): PR de `development` a `main` con título
`chore(release): AAAA-MM-DD`, mergeado con merge commit. semantic-release crea el tag y el Release.

**Hotfix**: branch `hotfix/T-XXX-slug` desde `origin/main`, PR a `main`, y después PR de `main` a `development`.

## Definición de terminado

- [ ] Criterios de aceptación cubiertos por tests escritos antes que el código
- [ ] Bugs con test de regresión
- [ ] `pnpm verify` en verde local y en CI
- [ ] Entrada en la bitácora
- [ ] Ticket en `done` con link al PR
- [ ] PR mergeado a `development`
- [ ] Worktree y branch local eliminados
