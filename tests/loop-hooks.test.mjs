// Hooks del bucle de verificación estática que project-setup copia a cada proyecto:
// format.mjs (PostToolUse) y verify.mjs (Stop).
import assert from 'node:assert/strict';
import { chmodSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { read, tempDir, writeFiles } from './helpers.mjs';

const HOOKS = new URL('../skills/project-setup/templates/base/.claude/hooks/', import.meta.url);
const ENV = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };

function runHook(name, input, env = {}) {
  return spawnSync(process.execPath, [fileURLToPath(new URL(name, HOOKS))], {
    input: JSON.stringify(input),
    encoding: 'utf8',
    env: { ...ENV, ...env },
  });
}

/** Ejecutable falso en node_modules/.bin que registra su llamada y sale con `code`. */
function fakeBin(dir, name, { code = 0, message = '' } = {}) {
  const file = path.join(dir, 'node_modules/.bin', name);
  writeFiles(dir, {
    [`node_modules/.bin/${name}`]:
      `#!/bin/sh\necho "${name} $*" >> "${dir}/calls.log"\n` +
      `${message ? `echo "${message}"\n` : ''}exit ${code}\n`,
  });
  chmodSync(file, 0o755);
}

describe('format (PostToolUse)', () => {
  const edited = (dir, rel) => ({
    tool_name: 'Edit',
    tool_input: { file_path: path.join(dir, rel) },
    cwd: dir,
  });

  it('formatea con prettier y corrige con eslint el archivo editado', (t) => {
    const dir = tempDir(t, 'proj-');
    writeFiles(dir, { 'src/a.ts': 'x\n' });
    fakeBin(dir, 'prettier');
    fakeBin(dir, 'eslint');

    const result = runHook('format.mjs', edited(dir, 'src/a.ts'), { CLAUDE_PROJECT_DIR: dir });

    assert.equal(result.status, 0, result.stderr);
    const calls = read(dir, 'calls.log');
    assert.match(calls, /prettier --write .*src\/a\.ts/);
    assert.match(calls, /eslint --fix .*src\/a\.ts/);
  });

  it('devuelve los errores de lint que quedan para que el agente los corrija', (t) => {
    const dir = tempDir(t, 'proj-');
    writeFiles(dir, { 'src/a.ts': 'x\n' });
    fakeBin(dir, 'prettier');
    fakeBin(dir, 'eslint', { code: 1, message: 'no-unused-vars en línea 1' });

    const result = runHook('format.mjs', edited(dir, 'src/a.ts'), { CLAUDE_PROJECT_DIR: dir });

    assert.equal(result.status, 2);
    assert.match(result.stderr, /no-unused-vars/);
  });

  it('no hace nada sin herramientas, con otras extensiones o con entrada rara', (t) => {
    const dir = tempDir(t, 'proj-');
    writeFiles(dir, { 'src/a.ts': 'x\n', 'img.png': 'x' });
    const env = { CLAUDE_PROJECT_DIR: dir };

    assert.equal(runHook('format.mjs', edited(dir, 'src/a.ts'), env).status, 0);
    assert.equal(runHook('format.mjs', edited(dir, 'img.png'), env).status, 0);
    assert.equal(runHook('format.mjs', { tool_input: {} }, env).status, 0);
  });
});

describe('verify (Stop)', () => {
  function project(t, { dirty = true } = {}) {
    const dir = tempDir(t, 'proj-');
    execFileSync('git', ['init', '-q'], { cwd: dir, env: ENV });
    if (dirty) writeFiles(dir, { 'a.ts': 'x\n' });
    return dir;
  }
  const stop = (dir, command, input = {}) =>
    runHook('verify.mjs', input, { CLAUDE_PROJECT_DIR: dir, KIT_VERIFY_CMD: command });

  it('no deja terminar si la verificación rápida falla, y pasa el error', (t) => {
    const result = stop(project(t), 'echo "TS2322 en a.ts" >&2; exit 1');

    assert.equal(result.status, 2);
    assert.match(result.stderr, /TS2322/);
  });

  it('deja terminar si la verificación pasa', (t) => {
    assert.equal(stop(project(t), 'true').status, 0);
  });

  it('no corre nada sin cambios, sin comando o en el reintento (evita el bucle)', (t) => {
    assert.equal(stop(project(t, { dirty: false }), 'exit 1').status, 0);
    assert.equal(stop(project(t), '').status, 0);
    assert.equal(stop(project(t), 'exit 1', { stop_hook_active: true }).status, 0);
  });
});
