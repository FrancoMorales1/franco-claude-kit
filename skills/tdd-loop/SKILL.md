---
name: tdd-loop
description: Bucle de desarrollo guiado por tests (rojo → verde → refactor) a partir de requisitos o criterios de aceptación. Usar al implementar una feature, corregir un bug o cambiar comportamiento en cualquier proyecto con tests.
---

# Bucle TDD

Objetivo: que cada comportamiento nuevo quede respaldado por un test que **primero falló por la razón correcta**.

## 0. Entrada
- Requisitos: la spec activa (`docs/specs/*.md`, sección *Criterios de aceptación*) o el pedido del usuario.
- Si los criterios no son verificables o son ambiguos, **pará y preguntá** (o usá `grill-me`). No inventes requisitos.
- Ubicá el comando de tests del proyecto en `AGENTS.md` (sección *Comandos*). Si no está, buscalo en
  `package.json` / `pyproject.toml` / `Makefile` y anotalo en `AGENTS.md`.

## 1. Lista de tests (antes de escribir código)
Convertí cada criterio de aceptación en uno o más casos y escribilos como lista en la spec (o en tu respuesta):
- caso feliz, bordes (vacío, límites, duplicados), errores esperados (entrada inválida, permisos, no encontrado).
- Elegí el nivel: **unit** para lógica pura, **integración** para bordes reales (HTTP, DB), **E2E** solo para flujos críticos.
- Empezá por el caso más simple que aporte algo.

## 2. Rojo — escribir el test y confirmar que falla bien
1. Escribí **un** test (o un grupo chico del mismo comportamiento).
2. Corré solo ese archivo/test.
3. Confirmá que falla **por la razón esperada**: una aserción sobre el comportamiento que falta.
   - Si falla por import, sintaxis, fixture o setup → arreglá el test/la infraestructura y volvé a correr.
   - Si **pasa** sin código nuevo → el test no prueba lo que creés, o el comportamiento ya existe. Revisalo antes de seguir.
4. Anotá en una línea por qué falla (ej.: `esperaba 422, recibió 200`).

## 3. Verde — el mínimo código
- Escribí lo mínimo para que ese test pase. Sin generalizar todavía, sin features extra.
- Corré el test → verde. Después corré **la suite del módulo** para no romper otros.

## 4. Refactor
- Con todo verde: eliminá duplicación, mejorá nombres, extraé funciones. Sin cambiar comportamiento.
- Corré la suite de nuevo. Después, el bucle de verificación estática (`static-check-loop`).

## 5. Repetir y cerrar
- Siguiente caso de la lista → volver a 2.
- Al terminar un criterio: marcalo `[x]` en la spec y hacé un commit chico (`test:` + `feat:`/`fix:` o uno solo).
- Al terminar todo: suite completa + verificación completa del proyecto.

## Reglas de corte
- **3 intentos sin progreso** en el mismo test (mismo error) → pará, explicá lo que probaste y pedí guía.
- Nunca: borrar o aflojar una aserción, `skip`/`only`/`xfail`, o mockear lo que estás probando para llegar a verde.
- Bugs: primero un test que reproduce el bug (rojo), después el fix.

## Salida esperada
Por cada ciclo, una línea: `CA1 · test X · rojo (motivo) → verde`. Al final: tests agregados, suite y verify en verde,
y qué no se pudo cubrir con tests (y por qué).
