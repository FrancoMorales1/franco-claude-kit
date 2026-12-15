# Specs vivas

Una spec por feature o cambio no trivial: `docs/specs/AAAA-MM-DD-<slug>.md`, a partir de `_template.md`.

- **Se escribe antes del código** (requisitos y criterios de aceptación) y **se actualiza mientras se trabaja**
  (tareas, decisiones, desvíos). Es la memoria del trabajo entre sesiones y entre agentes.
- Estado en el frontmatter: `draft` → `ready` → `in-progress` → `done` (o `dropped`).
- Los criterios de aceptación se convierten en tests (skill `tdd-loop`): cada criterio tiene al menos un test.
- Si la feature cambia la arquitectura, la spec enlaza un ADR en `docs/decisions/` y se actualiza `docs/ARCHITECTURE.md`.
- Las specs `done` de más de 3 meses se mueven a `docs/specs/archive/`.

## Índice
| Spec | Estado |
|---|---|
<!-- La skill spec-loop mantiene esta tabla. -->
