# AGENTS.md — franco-claude-kit

Repo del kit de desarrollo (plugin de Claude Code + plantillas + scripts). Leé el README para el panorama.

## Comandos
| Para qué | Comando |
|---|---|
| Tests | `python3 -m unittest discover -s tests` |
| Validar plugin | `claude plugin validate .` |
| Probar instalación sin tocar nada | `bin/kit-install --dry-run` |

## Reglas
- Scripts en Python 3.10+ **solo stdlib**, ejecutables, con docstring de uso. Los hooks nunca rompen la sesión ante
  entradas raras (salen con 0) salvo para bloquear a propósito (2).
- TDD: todo cambio en `bin/`, `hooks/` o `templates/project/.claude/hooks/` empieza con un test en `tests/`.
- Skills: `skills/<nombre>/SKILL.md` con `name` = carpeta y una `description` que diga qué hace **y cuándo usarla**.
- Contenido genérico: es un repo **público**. Nada de IPs, nombres de máquinas, mails, tokens ni datos personales.
- Toda herramienta de terceros nueva se documenta en `docs/tools.md` (qué, por qué, alcance, instalación) y,
  si se instala por defecto, en `bin/kit-install`.
- Cambios por PR, con entrada en `CHANGELOG.md` (*Sin publicar*) y `version` de `.claude-plugin/plugin.json`
  incrementada al publicar.
