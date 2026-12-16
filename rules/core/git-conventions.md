# Formatos de git y prohibiciones

## Formatos

- **Branch**: `<tipo>/T-<número>-<slug>` → `feat/T-012-login-con-email`. Lo valida `pre-push` y el CI.
- **Commit**: Conventional Commits → `feat(auth): agrega login con email`, footer `Refs: T-012`. Lo valida commitlint.
- **PR**: título Conventional Commit (es el mensaje del squash), cuerpo según `.github/pull_request_template.md`.
- Tipos: `feat fix refactor perf test docs build ci chore revert` (+ `hotfix` solo en branches).

## Prohibido (lo bloquean los hooks)

- `--no-verify`, `git commit -n`, `HUSKY=0`, cambiar `core.hooksPath`.
- Commits directos en `main` o `development`; push directo o forzado a esas ramas.
