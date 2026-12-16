import { readFileSync } from 'node:fs';
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import { configs, plugins } from 'eslint-config-airbnb-extended';
import prettierConfig from 'eslint-config-prettier';

// Con defineConfig, `files` + `extends` aplica cada config extendida solo a la
// intersección de archivos: Node para la API y los paquetes, React/Next para la web.
const NODE_FILES = ['apps/api/**', 'packages/**', '*.{js,mjs,cjs,ts}', 'scripts/**', '.claude/**'];
const WEB_FILES = ['apps/web/**'];
const ESM_FILES = ['apps/api/**/*.ts', 'packages/**/*.ts', '**/*.mjs'];
// Archivos donde se permiten devDependencies (tests, configs, tooling).
const DEV_FILES = [
  '**/test/**',
  '**/*.spec.{ts,tsx}',
  '**/*.int-spec.ts',
  '**/vitest.config*.{ts,mts}',
  '**/vitest.setup.ts',
  '**/e2e/**',
  '**/playwright.config.ts',
  '**/stryker.config.mjs',
  '**/drizzle.config.ts',
  '*.{js,mjs,cjs,ts}',
  'scripts/**',
  '.claude/**',
];
// Versión de Node para eslint-plugin-n: la misma que declara package.json (engines).
const { engines } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

export default defineConfig([
  globalIgnores([
    '**/dist/',
    '**/.next/',
    '**/coverage/',
    '**/.turbo/',
    '**/next-env.d.ts',
    '**/reports/',
    '**/.stryker-tmp/',
    '**/playwright-report/',
    '**/test-results/',
    '.worktrees/',
    '.claude/worktrees/',
  ]),

  // Airbnb + TypeScript en todo el repo.
  { name: 'js/recommended', ...js.configs.recommended },
  plugins.stylistic,
  plugins.importX,
  ...configs.base.recommended,
  plugins.typescriptEslint,
  ...configs.base.typescript,

  {
    files: NODE_FILES,
    extends: [plugins.node, ...configs.node.recommended],
    settings: { n: { version: engines.node } },
  },

  {
    files: WEB_FILES,
    extends: [
      plugins.react,
      plugins.reactHooks,
      plugins.reactA11y,
      plugins.next,
      ...configs.next.recommended,
      ...configs.next.typescript,
    ],
    settings: { next: { rootDir: 'apps/web' } },
  },

  // Ajustes mínimos a Airbnb para TypeScript moderno, NestJS (ESM) y Next.js.
  {
    name: 'airbnb-adjustments/all',
    rules: {
      // Exports con nombre en todo el repo (convención de Nest y mejor para refactors).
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
    files: ESM_FILES,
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
    name: 'airbnb-adjustments/nest-handlers',
    // Los handlers de controllers y las clases de test (stubs, controllers de prueba) no necesitan `this`.
    files: [
      '**/*.controller.ts',
      '**/*.resolver.ts',
      '**/*.spec.{ts,tsx}',
      '**/*.int-spec.ts',
      '**/test/**',
    ],
    rules: { 'class-methods-use-this': 'off' },
  },
  {
    name: 'airbnb-adjustments/next-app-router',
    // El App Router exige default export en page/layout/route y archivos especiales.
    files: ['apps/web/src/app/**'],
    rules: { 'import-x/no-default-export': 'off' },
  },
  {
    name: 'airbnb-adjustments/react-typescript',
    // Con TypeScript los props opcionales usan valores por defecto en la firma, no defaultProps.
    files: WEB_FILES,
    rules: {
      'react/require-default-props': [
        'error',
        { forbidDefaultForRequired: true, classes: 'defaultProps', functions: 'defaultArguments' },
      ],
    },
  },

  prettierConfig,
]);
