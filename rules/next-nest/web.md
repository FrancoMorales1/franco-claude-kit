---
paths:
  - 'apps/web/**'
---

# Web (Next.js)

- **UI**: componentes de MUI importados por ruta (`import Button from '@mui/material/Button'`), estilos con `sx` o `styled`, colores y tipografía desde `src/theme.ts`. Sin CSS global nuevo salvo que haga falta.
- **Datos del servidor**: TanStack Query + `apiGet`/`apiPost`. Query keys como arrays que empiezan por el recurso: `['users', id]`. Mutaciones con `useMutation` e invalidación de esas keys.
- **Formularios**: `useZodForm(schema)` + `FormTextField` de `src/components/form/`, con el mismo `...BodySchema` de `@repo/shared` que valida la API.
- **Animaciones**: GSAP solo desde `@/lib/gsap` y solo en componentes `'use client'`. Siempre `useGSAP` (limpia al desmontar) y `gsap.matchMedia('(prefers-reduced-motion: no-preference)')`, como en `src/components/motion/fade-in.tsx`. El scroll suave (Lenis) ya es global en `providers.tsx`: no crear otra instancia.
- **Variables de entorno**: agregarlas a `src/env.ts` (las del navegador con prefijo `NEXT_PUBLIC_`) y a `.env.example`; leerlas con `env.X`. Las `NEXT_PUBLIC_*` se fijan al compilar.
- **Tests**: `renderWithProviders` de `src/test/render.tsx` (devuelve `user` y `queryClient`). La API se mockea con MSW: handlers por defecto en `src/test/msw/handlers.ts`, construidos con `contractJson(schema, data)` para que un mock no pueda devolver algo que la API real rechazaría; casos puntuales con `server.use(...)`. Datos de prueba con `@faker-js/faker`. Un request sin handler hace fallar el test.
- **Verificación visual**: después de cambiar una pantalla, `/franco-kit:ui-verify` en el navegador real antes de dar la tarea por terminada.
- **E2E**: los flujos críticos (login, alta, pago...) tienen un test en `apps/web/e2e/`. Corren contra la app completa en el job `e2e` de CI; localmente con `pnpm test:e2e` (necesita `docker compose up -d` y las migraciones).
