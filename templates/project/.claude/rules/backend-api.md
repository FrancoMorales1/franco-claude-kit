---
description: Endpoints, controladores y handlers HTTP del backend
paths:
  - "src/api/**"
  - "src/server/**"
  - "apps/api/**"
  - "**/*.controller.ts"
  - "**/routes/**"
  - "**/routers/**"
---

# Backend — endpoints

- **Validá toda entrada en el borde**: body, query, params y headers con un esquema (zod en TS, pydantic en Python).
  El handler recibe datos ya parseados y tipados (`z.infer<typeof Schema>`); nunca `any` ni `req.body` crudo.
- **Validá también la salida** cuando el endpoint es público: un esquema de respuesta evita filtrar campos internos.
- **Handlers finos**: parsear → llamar al caso de uso → mapear resultado. Sin lógica de negocio ni acceso a datos en el handler.
- **Errores**: el handler no arma respuestas de error a mano. Lanza/propaga errores tipados del dominio y un único
  middleware/filtro los traduce a `{ error: { code, message, details? } }` con el status correcto
  (validación → 400/422, no encontrado → 404, conflicto → 409, permiso → 403).
- **Autenticación y autorización explícitas** en cada ruta nueva; nunca confiar en ids que vienen del cliente sin chequear pertenencia.
- **Tests**: cada endpoint nuevo tiene un test de integración con casos felices, entrada inválida (400/422) y sin permiso.
- Paginación, límites de tamaño y timeouts en todo lo que lista o llama afuera.
