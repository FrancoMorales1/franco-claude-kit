# Herramientas de terceros: evaluación e instalación

Todo lo que instala `node src/cli.mjs install`, con por qué está y qué se descartó. Antes de sumar una skill o plugin de
internet, leé su `SKILL.md`/hooks: es código y prompt que corre con tus permisos.

## Incluidas

| Herramienta                                                                                                 | Qué es                                                                                              | Alcance                                         | Instalación                                                                                                           |
| ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **Claude Code Setup** (oficial Anthropic)                                                                   | Analiza un repo y recomienda hooks, MCP, skills y subagentes. Solo lectura.                         | global                                          | `claude plugin install claude-code-setup@claude-plugins-official`                                                     |
| **Context7**                                                                                                | Documentación actualizada de librerías por MCP.                                                     | global                                          | `claude plugin install context7@claude-plugins-official` · o conector en claude.ai con `https://mcp.context7.com/mcp` |
| **LSP** (pyright, typescript)                                                                               | Diagnósticos de tipos en vivo mientras el agente edita.                                             | global                                          | `claude plugin install pyright-lsp@claude-plugins-official` (ídem `typescript-lsp`)                                   |
| **claude-md-management**                                                                                    | Mantener los `CLAUDE.md` cortos y al día.                                                           | global                                          | `claude plugin install claude-md-management@claude-plugins-official`                                                  |
| **Grill Me** ([mattpocock/skills](https://github.com/mattpocock/skills))                                    | Te interroga sobre un plan hasta cerrar ambigüedades.                                               | global                                          | `npx skills add mattpocock/skills --skill grill-me --skill grilling -g`                                               |
| **Elephant-Goldfish** ([google/elephant-goldfish-model](https://github.com/google/elephant-goldfish-model)) | Diseño con todo el contexto + revisión con subagentes sin contexto.                                 | global, **solo features grandes** (gasta mucho) | `claude plugin marketplace add google/elephant-goldfish-model` + `claude plugin install egm@egm`                      |
| **Unslop** ([theclaymethod/unslop](https://github.com/theclaymethod/unslop))                                | Saca el "tono IA" de textos (README, PRs, ADRs). Pensada en inglés: revisá el resultado en español. | global                                          | `npx skills add theclaymethod/unslop -g`                                                                              |
| **find-skills** ([vercel-labs/skills](https://github.com/vercel-labs/skills))                               | Busca skills en skills.sh. **Solo para descubrir**: instalar = revisar + PR a este kit.             | global                                          | `npx skills add vercel-labs/skills --skill find-skills -g`                                                            |
| **agent-browser** ([vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser))               | CLI de navegador para agentes con snapshots compactos. Base de la skill `ui-verify`.                | global (CLI por dispositivo)                    | `npm i -g agent-browser && agent-browser install` + `npx skills add vercel-labs/agent-browser -g`                     |

## Opcionales (`install --optional`)

| Herramienta                                                                          | Por qué es opcional                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Ponytail** ([DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail)) | Modo "lazy senior dev": menos código. Útil, pero trae **hooks siempre activos** (Node) y se solapa con KISS + `/simplify`. El autor dice −54% de código; [JetBrains midió ~15%](https://blog.jetbrains.com/ai/2026/07/ponytail-skill-claude-tested/). Mejor habilitarlo **por proyecto** (ver abajo). |
| **Caveman** ([JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman))      | Respuestas telegráficas para ahorrar tokens de salida. Choca con respuestas claras en español; usalo solo si medís el ahorro y te sirve.                                                                                                                                                              |

Habilitar Ponytail solo en un repo, en su `.claude/settings.json`:

```json
"extraKnownMarketplaces": { "ponytail": { "source": { "source": "github", "repo": "DietrichGebert/ponytail" } } },
"enabledPlugins": { "ponytail@ponytail": true }
```

## Navegador: agent-browser vs MCP

|           | agent-browser (CLI)                        | Playwright MCP                 | Playwright Test            |
| --------- | ------------------------------------------ | ------------------------------ | -------------------------- |
| Uso       | el agente verifica UI en el momento        | ídem                           | E2E versionados en el repo |
| Tokens    | bajos (refs `@e1`, árbol de accesibilidad) | altos (5-10× según benchmarks) | n/a (corre en CI)          |
| Madurez   | pre-1.0, solo Chromium                     | estable                        | estable                    |
| Veredicto | **para verificar mientras se desarrolla**  | no se usa                      | **para flujos críticos**   |

Benchmark abierto para comparar: [web-agent-bench](https://github.com/nsosio/web-agent-bench).

## MCP por proyecto

- **PostgreSQL**: [`postgres-mcp`](https://github.com/crystaldba/postgres-mcp) en modo `restricted` (solo lectura),
  con un rol de solo lectura y contra desarrollo. Plantilla: `skills/project-setup/templates/next-nest/.mcp.json`
  (la URL sale del entorno, nunca se escribe en el archivo).
- **GitHub**: alcanza `gh` CLI. El conector de GitHub en claude.ai sirve si querés issues/projects desde cualquier
  dispositivo sin configurar nada.

## Descartadas o no incluidas

- **Playwright MCP / Puppeteer MCP**: reemplazados por agent-browser (menos contexto).
- **Fetch MCP**: los agentes ya traen fetch web.
- **Superpowers** (obra/superpowers): muy completo pero se superpone con las reglas `core` (TDD, flujo) y suma
  mucho contexto. Buena fuente para mejorar las reglas propias.
- **Plugins con hooks globales en máquinas que corren agentes sin humano**: si un dispositivo corre jobs headless,
  esos jobs tienen que arrancar con `--setting-sources project` (o sin plugins) para no heredar hooks de usuario.
