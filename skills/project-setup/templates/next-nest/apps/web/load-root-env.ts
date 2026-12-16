import { existsSync } from 'node:fs';
import path from 'node:path';

/** Sube desde `dir` hasta la raíz del monorepo (la carpeta con pnpm-workspace.yaml). */
function findWorkspaceRoot(dir: string): string | undefined {
  if (existsSync(path.join(dir, 'pnpm-workspace.yaml'))) return dir;
  const parent = path.dirname(dir);
  return parent === dir ? undefined : findWorkspaceRoot(parent);
}

// Monorepo: además del .env de apps/web (que Next carga solo), se lee el de la raíz, el mismo
// que usa la API. loadEnvFile no pisa variables ya definidas.
const root = findWorkspaceRoot(process.cwd());
try {
  if (root) process.loadEnvFile(path.join(root, '.env'));
} catch {
  // Sin .env en la raíz: las variables vienen del entorno (CI, producción).
}
