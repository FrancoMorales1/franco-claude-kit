# Bucle de verificación estática

Tres niveles, del más rápido al más completo. Los dos primeros los corren los hooks de Claude Code solos:

1. **Al editar** (`format.mjs`, PostToolUse): Prettier y `eslint --fix` sobre el archivo. Si ESLint deja errores,
   llegan en el momento: corregirlos antes de seguir con otro archivo.
2. **Al terminar el turno** (`verify.mjs`, Stop): si hay cambios, corre `KIT_VERIFY_CMD` (lint + tipos). Si falla,
   el turno no termina: corregir y volver a intentar.
3. **Antes de push y en CI**: `pnpm verify` completo (formato, lint, tipos, unitarios, integración).

Cómo corregir:

- Agrupar los errores por causa (no por archivo) y arreglar la causa raíz de cada grupo.
- Tipar bien en vez de `any`, `as` o `@ts-expect-error`; resolver el lint en vez de `eslint-disable`. Si una
  supresión es inevitable: en la línea exacta y con el motivo.
- Código muerto que reporte `knip` o el compilador se borra (con sus tests y docs), no se silencia.
- Nunca cambiar la configuración de lint, tipos o coverage para que algo pase.
- Tres vueltas sin reducir los errores: frenar y explicar qué queda y por qué.
