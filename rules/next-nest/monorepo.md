# Monorepo Next.js + NestJS

- Dependencias de un paquete: `pnpm --filter <api|web|@repo/shared> add <paquete>`. Si la usa más de un paquete, va al catálogo de `pnpm-workspace.yaml` y se instala con `<paquete>@catalog:`.
- `apps/api/AGENTS.md` y `apps/web/AGENTS.md` traen notas de las versiones actuales de Nest y Next: leerlas antes de usar APIs que no conozcas.

## Parches a dependencias

Nunca editar `node_modules`. Usar los parches nativos de pnpm:

```bash
pnpm patch <paquete>@<versión>         # muestra una carpeta temporal: editar ahí
pnpm patch-commit '<carpeta>'          # crea patches/<paquete>@<versión>.patch
```

Commitear `patches/` y el cambio en `patchedDependencies`, y anotar en la bitácora por qué hizo falta el parche y cuándo se puede quitar.

## Mutation testing

`pnpm test:mutation` (Stryker) corre semanal en CI. Mide si los tests detectan cambios en el código, no solo si lo recorren. Si el reporte (`<paquete>/reports/mutation/mutation.html`) muestra mutantes sobrevivientes en lógica de negocio, agregar el test que los mata. Los valores puramente de diseño (duraciones, colores) se excluyen con `// Stryker disable` y un motivo.
