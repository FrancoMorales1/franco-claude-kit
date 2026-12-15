---
description: Componentes, páginas y estilos de la interfaz web
paths:
  - "src/app/**"
  - "src/components/**"
  - "src/pages/**"
  - "apps/web/**"
  - "**/*.tsx"
---

# Frontend — UI

- **Design system único**: los colores, espacios y tipografías salen del tema (p. ej. tema MUI / tokens de `DESIGN.md`).
  Nada de valores mágicos sueltos en componentes.
- Componentes chicos y de una responsabilidad; la lógica de datos va en hooks (`useXxx`), no en el JSX.
- **Datos remotos** con la librería del proyecto (p. ej. TanStack Query): sin `fetch` sueltos en `useEffect`.
- **Formularios** con React Hook Form + el mismo esquema zod que valida el backend cuando sea posible.
- **Animaciones** (GSAP): siempre vía `useGSAP` con cleanup y respetando `prefers-reduced-motion`.
- **Accesibilidad**: elementos semánticos, `label` en inputs, foco visible, contraste AA, navegable con teclado.
- Estados de carga, vacío y error en toda vista que trae datos.
- **Tests**: Testing Library por comportamiento (lo que ve el usuario), no por implementación; MSW para la red.
- **Verificación visual**: después de cambiar UI, verificá en el navegador real (skill `ui-verify`) antes de dar por terminado.
