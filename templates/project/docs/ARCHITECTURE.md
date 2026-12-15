# Arquitectura — <NOMBRE DEL PROYECTO>

> Estado actual, no historia. La historia está en `docs/decisions/` (ADRs) y en git.
> Se actualiza en el mismo PR que cambia la arquitectura.

## Contexto
<!-- COMPLETAR: actores, sistemas externos y límites. Un diagrama simple alcanza: -->
```mermaid
flowchart LR
  user[Usuario] --> web[Web]
  web --> api[API]
  api --> db[(PostgreSQL)]
```

## Capas y dependencias
<!-- COMPLETAR. Ejemplo (hexagonal liviana):
- `domain/`: entidades, reglas, errores tipados. No depende de nada.
- `application/`: casos de uso; orquesta dominio + puertos.
- `infrastructure/`: adaptadores (ORM, HTTP clients, colas). Implementa puertos.
- `interface/` (HTTP, CLI): valida entrada (zod), llama casos de uso, mapea errores a respuestas.
Regla: las dependencias apuntan hacia `domain`. -->

## Manejo de errores
<!-- COMPLETAR. Estándar sugerido:
- Dominio: `DomainError` (base) → `NotFoundError`, `ValidationError`, `ConflictError`, `ForbiddenError`.
- Borde HTTP: un solo filtro/middleware mapea errores → status + `{ error: { code, message, details? } }`.
- Errores inesperados: se loguean con contexto (request id, sin secretos ni PII) y se responde 500 genérico.
- Nunca `catch` vacío; si se atrapa, se agrega contexto y se relanza o se maneja explícitamente. -->

## Datos
<!-- COMPLETAR: esquema principal, dueño de cada tabla, migraciones (herramienta y reglas). -->

## Configuración y secretos
<!-- COMPLETAR: variables de entorno, dónde se validan (un módulo `env` con zod al arrancar), `.env.example`. -->

## Testing
<!-- COMPLETAR: pirámide (unit / integración / E2E), qué se mockea y qué no, datos de prueba. -->

## Observabilidad
<!-- COMPLETAR: logs (formato), métricas, errores (Sentry u otro). -->

## Decisiones vigentes
| ADR | Decisión |
|---|---|
| <!-- 0001 --> | <!-- Stack inicial --> |
