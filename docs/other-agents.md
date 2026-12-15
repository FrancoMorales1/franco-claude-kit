# Usar el kit con otros agentes (Cursor, Codex, etc.)

El kit está escrito en formatos abiertos para no depender de Claude Code:

| Pieza | Formato | Claude Code | Cursor | Codex CLI |
|---|---|---|---|---|
| Instrucciones del repo | `AGENTS.md` | vía `CLAUDE.md` → `@AGENTS.md` | lo lee nativo | lo lee nativo |
| Instrucciones globales | `global/CLAUDE.md` (markdown plano) | `~/.claude/CLAUDE.md` | pegarlo en *Settings → Rules → User Rules* | `~/.codex/AGENTS.md` (symlink) |
| Skills | `skills/*/SKILL.md` (estándar abierto) | plugin `franco-kit` | `~/.cursor/skills/` o `~/.agents/skills/` | `~/.agents/skills/` |
| Reglas por ruta | `.claude/rules/*.md` (`paths:`) | nativo | `.cursor/rules/*.mdc` (`globs:`) | sin equivalente: resumilas en `AGENTS.md` |
| Hooks | scripts Python que leen JSON por stdin | nativo | adaptar a *Cursor hooks* (`.cursor/hooks.json`) | sin equivalente: usá hooks de git + CI |
| Subagente revisor | `agents/goldfish-reviewer.md` | nativo | usalo como prompt en una conversación nueva | ídem |
| MCP | `.mcp.json` | nativo | `.cursor/mcp.json` (mismo formato `mcpServers`) | `~/.codex/config.toml` (`[mcp_servers.x]`) |

## Comandos

```bash
# Skills del kit para Cursor/Codex (global)
bin/kit-export skills ~/.agents/skills

# Skills dentro de un repo (las ve cualquier agente que lo abra)
bin/kit-export skills <repo>/.agents/skills

# Reglas por ruta → Cursor
bin/kit-export cursor-rules <repo>

# Instrucciones globales → Codex
ln -s "$PWD/global/CLAUDE.md" ~/.codex/AGENTS.md

# Skills de terceros para varios agentes a la vez
bin/kit-install --only skills --skills-agents claude-code,cursor,codex
```

## claude.ai (cuenta)
Las skills que subís a claude.ai (*Configuración → Capacidades → Skills*) te siguen en la app web, el desktop,
el celular y (sincronizadas) en Claude Code de cualquier dispositivo. Generá un zip por skill:

```bash
bin/kit-export zips ./dist      # dist/<skill>.zip
```

Solo viajan las skills: hooks, reglas, subagentes y plugins se instalan por dispositivo (`bin/kit-install`) o por repo.
