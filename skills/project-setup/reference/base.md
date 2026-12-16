# Base: válida para cualquier proyecto TypeScript + pnpm

Copiar `templates/base/` a la raíz del proyecto (incluye archivos ocultos: `cp -rT`), reemplazar placeholders y seguir estos pasos. En modo auditoría, comparar cada archivo y mostrar diff antes de cambiarlo.

## 1. package.json

Si no existe: `pnpm init`. Después asegurar:

```jsonc
{
  "private": true,
  "type": "module",
  "packageManager": "pnpm@<salida de pnpm --version>",
  "engines": { "node": ">={{NODE_MAJOR}}" },
  "scripts": {
    "prepare": "husky",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "lint": "eslint . --cache",
    "typecheck": "tsc --noEmit",
    "test": "vitest run --coverage",
    "test:watch": "vitest",
    "test:int": "vitest run --config vitest.config.int.ts",
    "verify": "pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm test:int"
  }
}
```

`.nvmrc` con `{{NODE_MAJOR}}` (major de `node --version`).

En el preset `next-nest` los scripts de raíz cambian (ver ese archivo); el orden de `verify` es siempre el mismo: formato → lint → tipos → unitarios → integración.

## 2. Dependencias de desarrollo

```bash
pnpm add -D typescript@~6.0.3 @types/node \
  prettier eslint@9 @eslint/js@9 eslint-config-airbnb-extended eslint-config-prettier \
  husky lint-staged @commitlint/cli @commitlint/config-conventional \
  secretlint \
  vitest @vitest/coverage-v8 testcontainers semantic-release
```

Ver "Reglas del setup" en `SKILL.md` para las versiones fijadas de TypeScript y ESLint. secretlint 14 ya incluye las reglas recomendadas: `@secretlint/secretlint-rule-preset-recommend` está deprecado y no se instala (el id de regla en `.secretlintrc.json` sigue funcionando).

Solo base (sin preset): copiar también el contenido de `templates/base/standalone/` (tsconfig, eslint, vitest) a la raíz y borrar la carpeta `standalone/` copiada.

`eslint.config.mjs` toma la versión de Node de `engines.node` del `package.json` de la raíz (para `eslint-plugin-n`): mantener ese campo actualizado.

## 3. Husky

`pnpm install` corre `prepare` y deja `core.hooksPath` apuntando a `.husky/_`. Los hooks ya vienen en `templates/base/.husky/`:

| Hook         | Qué hace                                                                       |
| ------------ | ------------------------------------------------------------------------------ |
| `pre-commit` | `lint-staged`: ESLint `--fix`, Prettier y secretlint sobre los archivos staged |
| `commit-msg` | commitlint (Conventional Commits)                                              |
| `pre-push`   | valida el nombre de la branch y corre `pnpm verify` completo                   |

Dar permiso de ejecución: `chmod +x .husky/* scripts/*.sh`. Los hooks de Claude (`.claude/hooks/*.mjs`) se corren con `node` y no lo necesitan.

## 4. Formatos

**Commits**: Conventional Commits, validados por commitlint.
`tipo(scope opcional): descripción en minúscula` — tipos: `feat fix refactor perf test docs build ci chore revert style`.
Referencia al ticket en el footer: `Refs: T-012`.

**Branches** (validado por `scripts/check-branch-name.sh` en pre-push y CI):
`<tipo>/T-<número>-<slug-en-kebab-case>` → `feat/T-012-login-con-email`.
Tipos: `feat fix refactor perf test docs build ci chore revert hotfix`.
Permitidas además: `main`, `development`, `dependabot/*` y el mismo formato con prefijo `jarvis/` (ramas del agente Jarvis).

**PRs**: título en formato Conventional Commit (es el mensaje del squash; CI lo valida con commitlint). Cuerpo según `.github/pull_request_template.md`.

## 5. Ramas

- `main`: producción. Solo recibe merges desde `development` (PR con merge commit, título `chore(release): AAAA-MM-DD`) o desde `hotfix/*`.
- `development`: integración y rama por defecto. Recibe PRs de features con **squash**.
- Trabajo diario: worktrees en `.worktrees/` (ignorada por git) con branches que salen de `origin/development`. El flujo completo está en la regla `core/workflow.md` de franco-kit.

## 6. CI/CD (`templates/base/.github/`)

- `workflows/ci.yml`: en PRs a `development`/`main` y pushes a esas ramas. Valida nombre de branch y título del PR, corre secretlint y `pnpm verify` (los runners `ubuntu-latest` traen Docker, así que Testcontainers funciona sin configurar nada). El job se llama `verify`: ese es el check obligatorio de la protección de ramas.
- `workflows/release.yml`: en push a `main`, semantic-release calcula la versión a partir de los commits, crea el tag y el GitHub Release con las notas. No commitea nada a `main`, así `main` y `development` no divergen. El CHANGELOG vive en los Releases de GitHub.
- `dependabot.yml`: semanal, apunta a `development`, agrupa minor/patch.
- `pull_request_template.md`.

## 7. GitHub: protección de ramas (confirmar antes con el usuario)

Requiere repo público, o plan Pro/Team para repos privados. Si no está disponible, avisar: quedan como control los hooks locales y el CI.

Crear un ruleset por rama con `gh api` (la API acepta `allowed_merge_methods` dentro de la regla `pull_request`):

```bash
ruleset() { # $1 = rama, $2 = método permitido (squash|merge)
gh api -X POST "repos/{owner}/{repo}/rulesets" --input - <<JSON
{
  "name": "protect-$1",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["refs/heads/$1"], "exclude": [] } },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    { "type": "pull_request", "parameters": {
        "required_approving_review_count": 0,
        "dismiss_stale_reviews_on_push": false,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": false,
        "allowed_merge_methods": ["$2"] } },
    { "type": "required_status_checks", "parameters": {
        "strict_required_status_checks_policy": false,
        "required_status_checks": [{ "context": "verify" }] } }
  ]
}
JSON
}
ruleset development squash
ruleset main merge
```

Si la API rechaza algún campo (cambió el esquema), leer el error, ajustar y anotarlo en el reporte.

## 8. Claude Code (`templates/base/.claude/`)

- `settings.json`: declara el marketplace `franco-kit` (`extraKnownMarketplaces`) y habilita su plugin (`enabledPlugins`), así en otra máquina Claude Code ofrece instalarlo; permisos para los comandos habituales, deny de lectura de `.env` y claves, `KIT_VERIFY_CMD` (verificación rápida: `pnpm lint && pnpm typecheck`) y estos hooks:
  - `protect-tests.mjs`: pide confirmación antes de editar o borrar un test que ya existe en `development`. Los tests nuevos de la tarea actual se editan libremente.
  - `guard-bash.mjs`: bloquea `--no-verify`, `HUSKY=0`, cambiar `core.hooksPath`, commits directos en `main`/`development`, pushes directos o forzados a esas ramas, y leer secretos (`cat .env`, claves). Pide confirmación para comandos que borran o mueven tests existentes.
  - `format.mjs` (PostToolUse): Prettier y `eslint --fix` sobre cada archivo que edita el agente; si quedan errores de lint, se los devuelve en el momento.
  - `verify.mjs` (Stop): si hay cambios, corre `KIT_VERIFY_CMD` antes de que el agente termine el turno; si falla, el agente sigue corrigiendo (un reintento, para no entrar en bucle).
- Los hooks nuevos se cargan al iniciar una sesión: avisar al usuario que abra una sesión nueva en el proyecto para que queden activos.

## 9. Documentación de trabajo

- `AGENTS.md`: fuente de verdad del proyecto para cualquier agente (Claude Code, Cursor, Codex). Completar "Qué es", "Stack", "Comandos" e invariantes. `CLAUDE.md` solo lo importa (`@AGENTS.md`) y suma lo propio de Claude Code.
- `docs/ARCHITECTURE.md`: estado actual de la arquitectura; se actualiza en el mismo PR que la cambia.
- Reglas de trabajo: Las reglas de trabajo no van acá: se importan de franco-kit a `.claude/rules/franco-kit/` (paso 3 de `SKILL.md`) y `.prettierignore` las excluye para que el formato del proyecto no las toque.
- `docs/memory/LOG.md`: bitácora con fecha, hora y minuto. `.gitattributes` le pone `merge=union` para que dos branches que agregan entradas no choquen al hacer merge local.
- `docs/tickets/`: un archivo por ticket (`T-012-slug.md`) desde `_TEMPLATE.md`.
- `docs/decisions/`: ADRs desde `0000-template.md`.

## 10. Variables de entorno

- `.env.example` commiteado con todas las variables y valores de ejemplo; `.env` en `.gitignore`.
- La app valida las variables al arrancar con un schema Zod y falla con un mensaje claro si falta alguna (en el preset: `apps/api/src/config/env.ts`).
