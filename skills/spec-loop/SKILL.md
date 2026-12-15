---
name: spec-loop
description: Specs vivas en docs/specs — crear la spec de una feature antes del código, mantener su estado y tareas actualizados mientras se trabaja, y cerrarla con decisiones y verificación. Usar al empezar, retomar o terminar una feature o cambio no trivial.
---

# Bucle de specs vivas

La spec es la memoria del trabajo: cualquier sesión o agente nuevo tiene que poder retomar leyendo solo
`AGENTS.md` + la spec. Formato en `docs/specs/_template.md`; convenciones en `docs/specs/README.md`.
Si el repo no tiene `docs/specs/`, crealo con esos dos archivos (plantilla en el kit: `templates/project/docs/specs/`).

## Empezar (status: draft → ready)
1. Buscá si ya hay una spec para esto (`docs/specs/`, por título o slug). Si existe, retomala: no dupliques.
2. Creá `docs/specs/AAAA-MM-DD-<slug>.md` desde `_template.md`.
3. Completá *Contexto*, *Objetivo / fuera de alcance* y **criterios de aceptación verificables**.
   Si hay ambigüedad, entrevistá al usuario (skill `grill-me`) antes de seguir. Para algo grande o de arquitectura,
   usá `egm` (Elephant-Goldfish) para el diseño y resumí acá el resultado.
4. *Diseño* mínimo y *Plan de tareas* en pasos chicos (cada uno termina en verde).
5. Pedí OK del diseño si el cambio es grande; después `status: ready`, y agregala al índice de `docs/specs/README.md`.

## Durante (status: in-progress)
- Al arrancar cada sesión: leé la spec y seguí desde la primera tarea sin marcar.
- Al cerrar cada tarea: marcala `[x]`, actualizá `updated:` y anotá en *Decisiones y desvíos* lo que cambió y por qué.
- Si el diseño cambia de verdad, actualizá *Diseño* (la spec describe lo que es, no lo que se pensó al principio).
- Si aparece una decisión de arquitectura: ADR en `docs/decisions/` (plantilla `0000-template.md`) y enlace en `adr:`.

## Cerrar (status: done)
1. Todos los criterios con su test en verde; verificación completa del proyecto en verde.
2. Completá *Verificación* (qué se corrió y **qué quedó sin verificar**).
3. Si cambió la arquitectura, actualizá `docs/ARCHITECTURE.md` en el mismo PR.
4. `status: done`, índice actualizado. El PR enlaza la spec.

## Reglas
- Una spec por feature; corta. Si pasa de ~150 líneas, partila.
- No copies código en la spec: enlazá archivos y describí contratos.
- Estado de tareas en un solo lugar: si el proyecto usa issues de GitHub, la spec enlaza el issue y no duplica su checklist.
