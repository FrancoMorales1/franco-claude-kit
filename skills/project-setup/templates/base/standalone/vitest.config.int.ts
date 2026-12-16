import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    include: ['src/**/*.int-spec.ts', 'test/**/*.int-spec.ts'],
    exclude: [...configDefaults.exclude, '.worktrees/**', '.claude/worktrees/**'],
    passWithNoTests: true,
    // Levantar contenedores la primera vez (descarga de imágenes) puede tardar.
    testTimeout: 120_000,
    hookTimeout: 120_000,
  },
});
