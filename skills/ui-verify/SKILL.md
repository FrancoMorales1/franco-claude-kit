---
name: ui-verify
description: Verifica cambios de interfaz web en un navegador real con agent-browser (CLI de bajo consumo de tokens), con Playwright como alternativa. Usar después de cambiar UI, para reproducir un bug visual o de interacción, o antes de dar por terminada una tarea de frontend.
---

# Verificación de UI en el navegador

## Herramienta

- **agent-browser** (preferida): CLI con snapshots del árbol de accesibilidad y referencias cortas (`@e3`).
  Instalación: `npm i -g agent-browser && agent-browser install`. Referencia completa: `agent-browser skills get core --full`.
- **Playwright** (alternativa o para tests versionados): `npx playwright test` o un script corto con `chromium.launch()`.
- No uses un MCP de navegador salvo que el proyecto lo pida: consume mucho más contexto.

## Procedimiento

1. Levantá la app (comando de desarrollo de `AGENTS.md`/`CLAUDE.md`, p. ej. `pnpm dev`) en segundo plano y esperá
   a que responda.
2. Abrí la URL de la pantalla afectada: `agent-browser open http://localhost:3000/ruta`.
3. `agent-browser snapshot -i` para ver los elementos interactivos; interactuá con las refs
   (`click @e2`, `fill @e5 "texto"`) reproduciendo el flujo del criterio de aceptación.
4. Comprobá: el contenido esperado aparece, estados de carga/vacío/error, sin errores en consola
   (`agent-browser console`), y foco/teclado en lo interactivo.
5. Si importa lo visual, `agent-browser screenshot` y mirá la imagen (también en ancho de celular, 390px).
6. Cerrá (`agent-browser close`) y frená el servidor que levantaste.

## Salida

Qué flujo se verificó, en qué URL y anchos, qué se vio y cualquier error de consola. Si no se pudo verificar
(no levanta, falta navegador), decilo explícitamente: no lo des por verificado.

Si el flujo es crítico, convertilo en un test E2E de Playwright versionado en el repo.
