#!/usr/bin/env sh
# Valida el formato de la branch. Uso: check-branch-name.sh [branch]
# Sin argumento usa la branch actual. Formato: <tipo>/T-<número>-<slug>
# Prefijo opcional jarvis/: el agente Jarvis solo puede pushear ramas jarvis/*.
branch="${1:-$(git rev-parse --abbrev-ref HEAD)}"

case "$branch" in
  main | development | dependabot/*) exit 0 ;;
esac

pattern='^(jarvis/)?(feat|fix|refactor|perf|test|docs|build|ci|chore|revert|hotfix)/T-[0-9]{3,}-[a-z0-9]+(-[a-z0-9]+)*$'
if printf '%s' "$branch" | grep -Eq "$pattern"; then
  exit 0
fi

echo "✖ Nombre de branch inválido: '$branch'" >&2
echo "  Formato: <tipo>/T-<número>-<slug>   ej: feat/T-012-login-con-email" >&2
echo "  Tipos: feat fix refactor perf test docs build ci chore revert hotfix" >&2
echo "  Renombrar con: git branch -m <nuevo-nombre>" >&2
exit 1
