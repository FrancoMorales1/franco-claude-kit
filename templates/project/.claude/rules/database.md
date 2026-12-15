---
description: Esquema, migraciones y acceso a datos
paths:
  - "**/migrations/**"
  - "prisma/**"
  - "**/*.sql"
  - "**/repositories/**"
  - "**/db/**"
---

# Base de datos

- **Migraciones solo hacia adelante.** Una migración ya aplicada (en cualquier entorno compartido) no se edita: se agrega otra.
- Cada migración es chica, reversible cuando se pueda, y no mezcla cambios de esquema con cargas masivas de datos.
- Cambios destructivos (drop, rename, NOT NULL sobre datos existentes) en dos pasos: expandir → migrar datos → contraer.
- **Acceso a datos solo desde repositorios/adaptadores**; el dominio no conoce el ORM ni SQL.
- Consultas parametrizadas siempre. Nada de interpolar strings en SQL.
- Índices para toda columna usada en filtros o joins frecuentes; revisá el plan (`EXPLAIN`) en consultas nuevas pesadas.
- Transacciones explícitas cuando una operación toca más de una tabla.
- **Tests**: los repositorios se prueban contra una base real de test (contenedor o esquema efímero), no con mocks del ORM.
- El MCP de Postgres (si está) es de **solo lectura** y apunta a desarrollo: nunca a producción.
