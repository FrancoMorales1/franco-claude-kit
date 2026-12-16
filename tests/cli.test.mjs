import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { main } from '../src/cli.mjs';
import { fakeLibrary, tempDir } from './helpers.mjs';

const REPO = fileURLToPath(new URL('..', import.meta.url));
const CLI = fileURLToPath(new URL('../src/cli.mjs', import.meta.url));

/** Corre el CLI en memoria y devuelve { code, out, err }. */
function run(argv, { libraryRoot, cwd }) {
  let out = '';
  let err = '';
  const code = main(argv, {
    libraryRoot,
    cwd,
    stdout: (s) => {
      out += s;
    },
    stderr: (s) => {
      err += s;
    },
  });
  return { code, out, err };
}

function setup(t) {
  const libraryRoot = fakeLibrary(t, {
    version: '2.3.4',
    rules: {
      'core/tdd.md': '# TDD\n',
      'web/web.md': "---\npaths:\n  - 'apps/web/**'\n  - 'packages/ui/**'\n---\n\n# Web\n",
    },
  });
  return { libraryRoot, cwd: tempDir(t, 'project-') };
}

describe('cli', () => {
  it('--version muestra la versión de la librería', (t) => {
    const { code, out } = run(['--version'], setup(t));

    assert.equal(code, 0);
    assert.equal(out.trim(), '2.3.4');
  });

  it('rules list muestra los sets y cuándo se carga cada regla', (t) => {
    const { code, out } = run(['rules', 'list'], setup(t));

    assert.equal(code, 0);
    assert.match(out, /core\/tdd\.md\s+siempre/);
    assert.match(out, /web\/web\.md\s+solo con apps\/web\/\*\*, packages\/ui\/\*\*/);
  });

  it('rules status sin reglas instaladas sugiere rules add; --check falla', (t) => {
    const ctx = setup(t);

    const status = run(['rules', 'status'], ctx);
    assert.equal(status.code, 0);
    assert.match(status.out, /rules add <set>/);
    assert.match(status.out, /core, web/);

    assert.equal(run(['rules', 'status', '--check'], ctx).code, 1);
  });

  it('rules add instala el set y status --check pasa', (t) => {
    const ctx = setup(t);

    const add = run(['rules', 'add', 'core'], ctx);
    assert.equal(add.code, 0, add.err);
    assert.match(add.out, /agregada\s+core\/tdd\.md/);

    const status = run(['rules', 'status', '--check'], ctx);
    assert.equal(status.code, 0);
    assert.match(status.out, /ok\s+core\/tdd\.md/);
  });

  it('--dir apunta a otro proyecto', (t) => {
    const ctx = setup(t);
    const other = tempDir(t, 'other-');

    run(['rules', 'add', 'core', '--dir', other], ctx);

    assert.equal(run(['rules', 'status', '--check', '--dir', other], ctx).code, 0);
    assert.equal(run(['rules', 'status', '--check'], ctx).code, 1);
  });

  it('un set inexistente sale con código 1 y lista los disponibles', (t) => {
    const { code, err } = run(['rules', 'add', 'nope'], setup(t));

    assert.equal(code, 1);
    assert.match(err, /nope/);
    assert.match(err, /core, web/);
  });

  it('un comando desconocido muestra la ayuda y sale con código 1', (t) => {
    const { code, err } = run(['rules', 'bailar'], setup(t));

    assert.equal(code, 1);
    assert.match(err, /Uso:/);
  });

  it('corre como script con node y usa la librería del repo', () => {
    const { version } = JSON.parse(
      readFileSync(new URL('../.claude-plugin/plugin.json', import.meta.url), 'utf8'),
    );

    const result = spawnSync(process.execPath, [CLI, '--version'], { cwd: REPO, encoding: 'utf8' });

    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trim(), version);
  });
});
