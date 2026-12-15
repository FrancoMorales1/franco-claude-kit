---
description: Archivos de test (unitarios, integración y E2E)
paths:
  - "**/*.test.*"
  - "**/*.spec.*"
  - "**/test_*.py"
  - "**/tests/**"
  - "e2e/**"
---

# Tests (reglas del proyecto)

Las reglas generales de tests están en la regla global del kit (`~/.claude/rules/tests.md`). Acá va lo propio del proyecto:
<!-- COMPLETAR: framework, dónde viven los fixtures/factories, cómo levantar la base de test, convenciones de nombres. -->
- Factories/fixtures en <!-- ruta -->; nada de datos hardcodeados repetidos entre tests.
- E2E solo para flujos críticos del usuario; el resto se cubre con unit/integración.
