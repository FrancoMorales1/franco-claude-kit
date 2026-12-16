import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['src/**/*.int-spec.ts', 'test/**/*.int-spec.ts'],
    // Levantar contenedores la primera vez (descarga de imágenes) puede tardar.
    testTimeout: 120_000,
    hookTimeout: 120_000,
  },
});
