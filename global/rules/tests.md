---
description: Reglas generales para escribir tests en cualquier proyecto
paths:
  - "**/*.test.*"
  - "**/*.spec.*"
  - "**/test_*.py"
  - "**/*_test.py"
  - "**/*_test.go"
  - "**/tests/**"
---

# Tests (global)

- Un test = un comportamiento. Nombre que describe el comportamiento, no la implementación
  (`rechaza montos negativos`, no `test_validate_2`).
- Estructura Arrange / Act / Assert visible. Sin lógica (if/for) dentro de los tests.
- Probá por la interfaz pública. No testees detalles privados ni mockees lo que es tuyo y es barato de usar de verdad.
- Mockeá solo bordes externos (red, reloj, azar, servicios de terceros). Base de datos: real de test cuando se pueda.
- Determinísticos: sin sleeps, sin depender del orden ni de la hora actual (inyectá el reloj).
- Un test nuevo **tiene que fallar primero por la razón esperada** (aserción), no por import, sintaxis o setup.
- Nunca borres, saltees (`skip`, `only`, `xfail`) ni aflojes una aserción para que algo pase sin decirlo explícitamente.
