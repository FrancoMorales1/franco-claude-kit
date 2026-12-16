import { readFileSync } from 'node:fs';
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import { configs, plugins } from 'eslint-config-airbnb-extended';
import prettierConfig from 'eslint-config-prettier';

// Versión de Node para eslint-plugin-n: la misma que declara package.json (engines).
const { engines } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

export default defineConfig([
  // Los templates se lintean en cada proyecto generado, con sus dependencias y su config.
  globalIgnores(['skills/*/templates/', 'coverage/', '.worktrees/', '.claude/worktrees/']),

  // Airbnb + Node (el código de la librería es JavaScript ESM sin build).
  { name: 'js/recommended', ...js.configs.recommended },
  plugins.stylistic,
  plugins.importX,
  ...configs.base.recommended,
  plugins.node,
  ...configs.node.recommended,
  { name: 'node-version', settings: { n: { version: engines.node } } },
  // Airbnb deja parserOptions.ecmaVersion en 2018: import.meta, ?? y ?. son de ES2020+.
  {
    name: 'language-options',
    languageOptions: { ecmaVersion: 'latest', parserOptions: { ecmaVersion: 'latest' } },
  },

  {
    name: 'airbnb-adjustments/all',
    rules: {
      'import-x/prefer-default-export': 'off',
      'import-x/no-extraneous-dependencies': [
        'error',
        { devDependencies: ['tests/**', 'scripts/**', '*.{js,mjs,cjs}'] },
      ],
      // Node ESM exige la extensión en imports relativos.
      'import-x/extensions': ['error', 'ignorePackages'],
      // CLI y scripts cortos: las llamadas sincrónicas son lo correcto.
      'n/no-sync': 'off',
      'no-restricted-syntax': [
        'error',
        { selector: 'ForInStatement', message: 'Usar Object.keys/values/entries.' },
        { selector: 'LabeledStatement', message: 'Los labels son un GOTO encubierto.' },
        { selector: 'WithStatement', message: '`with` está prohibido.' },
      ],
    },
  },
  {
    name: 'airbnb-adjustments/scripts',
    files: ['scripts/**'],
    rules: { 'no-console': 'off' },
  },

  prettierConfig,
]);
