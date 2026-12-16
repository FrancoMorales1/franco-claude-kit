/**
 * Mutation testing: Stryker cambia el código (mutantes) y verifica que algún test falle.
 * Corre semanal en CI (.github/workflows/mutation.yml), no en verify: es lento.
 */
export default {
  testRunner: 'vitest',
  plugins: ['@stryker-mutator/vitest-runner'],
  vitest: { configFile: 'vitest.config.mts' },
  mutate: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.spec.{ts,tsx}',
    '!src/app/**',
    '!src/test/**',
    '!src/env.ts',
    '!src/theme.ts',
  ],
  coverageAnalysis: 'perTest',
  reporters: ['clear-text', 'progress', 'html'],
  thresholds: { high: 80, low: 60, break: 50 },
  tempDirName: '.stryker-tmp',
};
