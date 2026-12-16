# Usar el kit con otros agentes (Cursor, Codex, etc.)

El kit está en formatos abiertos para no depender de Claude Code:

| Pieza                  | Formato                                | Claude Code                    | Cursor                                          | Codex CLI                                  |
| ---------------------- | -------------------------------------- | ------------------------------ | ----------------------------------------------- | ------------------------------------------ |
| Instrucciones del repo | `AGENTS.md`                            | vía `CLAUDE.md` → `@AGENTS.md` | nativo                                          | nativo                                     |
| Instrucciones globales | `global/CLAUDE.md` (Markdown)          | `~/.claude/CLAUDE.md`          | pegarlo en _Settings → Rules → User Rules_      | `~/.codex/AGENTS.md` (symlink)             |
| Skills                 | `skills/*/SKILL.md` (estándar abierto) | plugin `franco-kit`            | `~/.cursor/skills/` o `~/.agents/skills/`       | `~/.agents/skills/`                        |
| Reglas por ruta        | `.claude/rules/**/*.md` (`paths:`)     | nativo                         | `.cursor/rules/*.mdc` (`globs:`)                | sin equivalente: resumirlas en `AGENTS.md` |
| Hooks                  | scripts Node que leen JSON por stdin   | nativo                         | adaptar a _Cursor hooks_ (`.cursor/hooks.json`) | sin equivalente: Husky + CI                |
| Subagente revisor      | `agents/goldfish-reviewer.md`          | nativo                         | usarlo como prompt en una conversación nueva    | ídem                                       |
| MCP                    | `.mcp.json`                            | nativo                         | `.cursor/mcp.json` (mismo formato)              | `~/.codex/config.toml` (`[mcp_servers.x]`) |

Los hooks de Husky y el CI valen para cualquier agente: son la red de seguridad cuando el agente no soporta hooks.

## Comandos

```bash
# Skills del kit para Cursor/Codex (global)
node src/cli.mjs export skills ~/.agents/skills

# Skills dentro de un repo (las ve cualquier agente que lo abra)
node src/cli.mjs export skills <repo>/.agents/skills

# Reglas por ruta del proyecto → Cursor
node src/cli.mjs export cursor-rules --dir <repo>

# Instrucciones globales → Codex
ln -s "$PWD/global/CLAUDE.md" ~/.codex/AGENTS.md

# Skills de terceros para varios agentes a la vez
node src/cli.mjs install --only skills --skills-agents claude-code,cursor,codex
```

## claude.ai (cuenta)

No hace falta subir las skills a la cuenta: en Claude Code llegan con el plugin. Subirlas además las cargaría dos
veces. Solo tiene sentido si las querés en el chat de claude.ai (web, desktop, celular): comprimí la carpeta de cada
skill y subila en _Configuración → Capacidades → Skills_.
