---
id: T-002
title: Protección de ramas main y development en GitHub
status: open # open | in-progress | done | cancelled
type: ci # feat | fix | refactor | perf | test | docs | build | ci | chore
created: 2026-12-12 03:42 -0300
updated: 2026-12-12 03:42 -0300
branch: # ci/T-002-slug
pr: # URL del PR
---

## Contexto

Los rulesets de GitHub en repos privados requieren plan Pro o superior. Mientras no estén, los controles son los hooks locales (`guard-bash`, Husky) y el CI.

## Criterios de aceptación

- [ ] Ruleset en `development` (solo squash) y en `main` (solo merge commit), con el check `verify` obligatorio
- [ ] Si el plan no lo permite, decidir con Franco si se deja así o se cambia el plan

## Tests planeados

- Intentar push directo a `main` y verificar que GitHub lo rechaza.

## Notas

Comando de referencia: sección 7 de `skills/project-setup/reference/base.md`.
