# Preset next-nest

Monorepo pnpm (workspaces) con `apps/web` (Next.js) y `apps/api` (NestJS) y `packages/contracts`
(esquemas zod compartidos: la misma validación en el form y en el endpoint).

## Web (`apps/web`)
- **Next.js** (App Router, TypeScript estricto).
- **UI**: Material UI (tema único derivado del `DESIGN.md` del proyecto; tomá uno de getdesign.md si no hay).
- **Animación**: GSAP + `@gsap/react` (`useGSAP`, con `prefers-reduced-motion`) + Lenis para scroll suave.
- **Datos**: TanStack Query. **Formularios**: React Hook Form + `@hookform/resolvers/zod`.
- **Diseño**: pantallas nuevas primero en Stitch (o la herramienta de diseño del proyecto) y después código.

## API (`apps/api`)
- **NestJS** con DTOs validados por zod (pipe de validación global con los esquemas de `packages/contracts`).
- Filtro de excepciones global que mapea errores de dominio → HTTP (`{ error: { code, message, details? } }`).
- Config validada con zod al arrancar. ORM a elección en la spec (Prisma o Drizzle) con migraciones versionadas.

## Tests y calidad
- **Unit/integración**: Vitest (web) / Jest o Vitest (api), Testing Library, Supertest para endpoints.
- **MSW** para mockear la red en el front.
- **E2E**: Playwright (flujos críticos), corre en CI.
- **Mutation testing**: Stryker en los módulos de dominio (no en todo).
- **Código muerto**: knip en `verify`.
- `verify` = `eslint . && tsc -b && vitest run && next build && knip`.
