/**
 * En desarrollo carga el primer .env que exista (apps/api o la raíz del monorepo).
 * En producción las variables vienen del entorno y no hay archivo: no hace nada.
 */
export function loadDotEnv(files: readonly string[] = ['.env', '../../.env']): string | undefined {
  return files.find((file) => {
    try {
      process.loadEnvFile(file);
      return true;
    } catch {
      return false;
    }
  });
}
