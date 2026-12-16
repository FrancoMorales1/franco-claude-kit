import { readFileSync } from 'node:fs';
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import { configs, plugins } from 'eslint-config-airbnb-extended';
import prettierConfig from 'eslint-config-prettier';

// Archivos donde se permiten devDependencies (tests, configs, tooling).
const DEV_FILES = [
  '**/test/**',
  '**/*.spec.ts',
  '**/*.int-spec.ts',
  '**/vitest.config*.ts',
  '*.{js,mjs,cjs,ts}',
  'scripts/**',
  '.claude/**',
];
// Versión de Node para eslint-plugin-n: la misma que declara package.json (engines).
const { engines } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

export default defineConfig([
  globalIgnores(['dist/', 'coverage/', '.worktrees/', '.claude/worktrees/']),

  // Airbnb + TypeScript + Node.
  { name: 'js/recommended', ...js.configs.recommended },
  plugins.stylistic,
  plugins.importX,
  ...configs.base.recommended,
  plugins.typescriptEslint,
  ...configs.base.typescript,
  plugins.node,
  ...configs.node.recommended,
  { name: 'node-version', settings: { n: { version: engines.node } } },

  // Ajustes mínimos a Airbnb para TypeScript moderno y Node ESM.
  {
    name: 'airbnb-adjustments/all',
    rules: {
      // Exports con nombre (mejor para refactors y tree-shaking).
      'import-x/prefer-default-export': 'off',
      'import-x/no-extraneous-dependencies': ['error', { devDependencies: DEV_FILES }],
      // La razón original (regenerator-runtime) no aplica hoy; se mantiene el resto de la regla.
      'no-restricted-syntax': [
        'error',
        { selector: 'ForInStatement', message: 'Usar Object.keys/values/entries.' },
        { selector: 'LabeledStatement', message: 'Los labels son un GOTO encubierto.' },
        { selector: 'WithStatement', message: '`with` está prohibido.' },
      ],
    },
  },
  {
    name: 'airbnb-adjustments/esm-node',
    // Node ESM exige la extensión en imports relativos (.js en TS con nodenext, lo verifica tsc).
    files: ['**/*.ts', '**/*.mjs'],
    rules: { 'import-x/extensions': ['error', 'ignorePackages', { ts: 'never' }] },
  },
  {
    name: 'airbnb-adjustments/js-tooling',
    // Configs y hooks en JS: no tienen información de tipos (que n/no-sync necesita)
    // y son scripts cortos donde las llamadas sincrónicas son lo correcto.
    files: ['**/*.{js,mjs,cjs}'],
    rules: { 'n/no-sync': 'off' },
  },
  {
    name: 'airbnb-adjustments/tests',
    files: ['**/*.spec.ts', '**/*.int-spec.ts'],
    rules: { 'class-methods-use-this': 'off' },
  },

  prettierConfig,
]);
