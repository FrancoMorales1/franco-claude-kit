---
id: T-001
title: Definir los agentes de la librería
status: open # open | in-progress | done | cancelled
type: feat # feat | fix | refactor | perf | test | docs | build | ci | chore
created: 2026-12-12 03:42 -0300
updated: 2026-12-12 03:42 -0300
branch: # feat/T-001-slug
pr: # URL del PR
---

## Contexto

La librería ya soporta agentes (`agents/<nombre>.md`, validados por `tests/library.test.mjs`), pero todavía no tiene ninguno. Franco va a indicar exactamente cuáles quiere y cómo deben trabajar.

## Criterios de aceptación

- [ ] Cada agente pedido existe en `agents/` con `name`, `description` y las herramientas que corresponden
- [ ] Probado con `claude --plugin-dir .` en un proyecto de prueba
- [ ] Documentado en el README y en el CHANGELOG (minor)

## Tests planeados

- Estructura: los chequeos de `tests/library.test.mjs` ya cubren el frontmatter de `agents/`.

## Notas
