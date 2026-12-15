---
name: context-architecture
description: Arma o actualiza la arquitectura de contexto de un repositorio de trabajo (AGENTS.md, CLAUDE.md, docs/ARCHITECTURE.md, reglas por ruta, hooks de verificación, specs y MCP) a partir de la plantilla de franco-claude-kit, adaptada al stack real del proyecto. Usar al integrar el kit en un proyecto nuevo o existente, o cuando el contexto del repo quedó desactualizado.
---

# Arquitectura de contexto para un repo

Tres capas, de lo siempre cargado a lo bajo demanda:

| Capa | Archivo | Se carga | Contiene |
|---|---|---|---|
| 1. Invariantes | `AGENTS.md` (+ `CLAUDE.md` que lo importa) | siempre | qué es, stack, mapa, comandos, invariantes, prohibiciones |
| 2. Reglas por ruta | `.claude/rules/*.md` con `paths:` | al tocar esos archivos | convenciones de un área (API, DB, UI, tests) |
| 3. Carga semántica | skills (`SKILL.md`) y `docs/` | si la tarea coincide con su descripción, o cuando se enlaza | procedimientos y detalle |

Más: **hooks** (lo que se tiene que cumplir sí o sí), **specs vivas** (`docs/specs/`) y **MCP** (fuentes de verdad).

## Procedimiento
1. **Copiar la plantilla** sin pisar nada: `<kit>/bin/kit-init <repo>` (o copiá a mano `templates/project/`).
   Lo que ya existía queda listado: integralo a mano en vez de reemplazarlo.
2. **Relevar el proyecto** (leé, no supongas): manifiestos (`package.json`, `pyproject.toml`, lockfiles), estructura de
   carpetas, configs de lint/tests/CI, README, docs existentes, `git log --oneline -30`.
3. **Completar `AGENTS.md`**: todos los `<!-- COMPLETAR -->` con datos reales. Corré cada comando que anotes para
   confirmar que funciona. Invariantes: 5-10, solo las que de verdad no se negocian. < 120 líneas.
4. **`docs/ARCHITECTURE.md`**: estado actual (capas, errores, datos, config, testing). Si algo no está decidido,
   dejalo como pregunta abierta y consultá al usuario; no inventes arquitectura.
5. **Reglas por ruta**: ajustá los `paths:` de cada regla a las carpetas reales; borrá las que no aplican (p. ej. sin
   DB → sin `database.md`); creá las que falten por área con convenciones propias. Cada regla: 10-30 líneas,
   accionable, sin repetir lo global.
6. **Hooks**: en `.claude/settings.json` poné `KIT_VERIFY_CMD` = verificación rápida (lint + tipos, < 1-2 min).
   Si el proyecto no tiene script de verificación, crealo (`verify:fast` / `verify`). Probalo.
7. **MCP**: si hay base de datos de desarrollo, renombrá `.mcp.json.example` → `.mcp.json` y documentá en `AGENTS.md`
   la variable `DATABASE_URI_READONLY` (rol de solo lectura, nunca producción). Si no, borrá el ejemplo.
8. **Otros agentes**: `<kit>/bin/kit-export cursor-rules <repo>` genera `.cursor/rules/*.mdc` desde `.claude/rules/`.
   `AGENTS.md` ya lo leen Cursor, Codex y Copilot.
9. **Specs**: si hay trabajo en curso, creá su spec con `spec-loop`.
10. **Validar**: abrí una sesión nueva y pedí "resumí la arquitectura y los comandos de este repo": si la respuesta es
    correcta sin leer código, el contexto está bien. Proponé el cambio en un PR (`chore: arquitectura de contexto`).

## Criterios de calidad
- Cada línea responde "¿el agente lo haría mal sin esto?". Si no, se borra.
- Nada de lo que el agente puede deducir leyendo el código en 1 paso (no listar todas las dependencias, por ejemplo).
- Lo obligatorio va en hooks o CI, no solo en texto.
- Sin contradicciones entre capas: lo específico gana, pero mejor no repetir.
