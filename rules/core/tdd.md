# TDD y permisos sobre tests

## TDD

- Primero los tests, después el código: criterios de aceptación del ticket → tests en rojo → código mínimo → verde → refactor.
- Correr cada test nuevo y verlo fallar por la razón correcta antes de implementar.
- Todo código nuevo lleva tests:
  - `*.spec.ts`: unitarios, sin I/O, junto al código.
  - `*.int-spec.ts`: integración con servicios reales en contenedores (Postgres, Redis, colas, HTTP). Sin mocks de la base de datos.
- **Bugs**: primero un test de regresión que reproduce el bug y falla; después el fix. Nombrarlo con el ticket:
  `it('T-015: no duplica el pago al reintentar', ...)`.
- Nunca hacer pasar un test cambiándolo para que acepte un comportamiento incorrecto.

## Permisos sobre tests

- **Crear tests**: libre, sin pedir permiso.
- **Editar tests creados en la tarea actual** (no existen en `origin/development`): libre.
- **Modificar, borrar, saltear (`.skip`, `.only`, `.todo`) o debilitar un test existente** (relajar un assert, bajar el umbral de coverage, excluir archivos): solo con permiso explícito del usuario en el chat, explicando qué y por qué. El hook `protect-tests` pide la confirmación automáticamente.
