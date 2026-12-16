import assert from 'node:assert/strict';
import { existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  addSets,
  computeStatus,
  LOCK_FILE,
  readLock,
  removeSets,
  RULES_DIR,
  updateRules,
} from '../src/rules.mjs';
import { bumpLibrary, fakeLibrary, read, tempDir, writeFiles } from './helpers.mjs';

const RULES = {
  'core/a.md': '# A\n',
  'core/b.md': '# B\n',
  'extra/c.md': '---\npaths:\n  - "apps/api/**"\n---\n\n# C\n',
};

function setup(t, rules = RULES) {
  const libraryRoot = fakeLibrary(t, { rules });
  const projectDir = tempDir(t, 'project-');
  return { libraryRoot, projectDir };
}

const states = (status) => Object.fromEntries(status.entries.map((e) => [e.file, e.state]));
const local = (projectDir, file) => path.join(projectDir, RULES_DIR, file);

describe('rules add', () => {
  it('copia los archivos del set y registra versión, sets y hashes en el lock', (t) => {
    const ctx = setup(t);

    addSets({ ...ctx, sets: ['core'] });

    assert.equal(read(ctx.projectDir, `${RULES_DIR}/core/a.md`), '# A\n');
    assert.equal(read(ctx.projectDir, `${RULES_DIR}/core/b.md`), '# B\n');
    assert.equal(existsSync(local(ctx.projectDir, 'extra/c.md')), false);
    const lock = readLock(ctx.projectDir);
    assert.equal(lock.version, '1.0.0');
    assert.deepEqual(lock.sets, ['core']);
    assert.deepEqual(Object.keys(lock.files), ['core/a.md', 'core/b.md']);
    assert.match(lock.files['core/a.md'], /^[0-9a-f]{64}$/);
    assert.deepEqual(states(computeStatus(ctx)), { 'core/a.md': 'ok', 'core/b.md': 'ok' });
  });

  it('falla con un set inexistente y lista los disponibles', (t) => {
    const ctx = setup(t);

    assert.throws(() => addSets({ ...ctx, sets: ['nope'] }), /nope.*core, extra/s);
    assert.equal(readLock(ctx.projectDir), null);
  });

  it('suma sets sin tocar los que ya estaban', (t) => {
    const ctx = setup(t);
    addSets({ ...ctx, sets: ['core'] });
    writeFiles(ctx.projectDir, { [`${RULES_DIR}/core/a.md`]: '# A editada\n' });

    addSets({ ...ctx, sets: ['extra'] });

    assert.deepEqual(readLock(ctx.projectDir).sets, ['core', 'extra']);
    assert.equal(read(ctx.projectDir, `${RULES_DIR}/core/a.md`), '# A editada\n');
    assert.equal(states(computeStatus(ctx))['extra/c.md'], 'ok');
  });

  it('no pisa un archivo propio con el mismo nombre salvo con force', (t) => {
    const ctx = setup(t);
    writeFiles(ctx.projectDir, { [`${RULES_DIR}/core/a.md`]: '# mía\n' });

    const result = addSets({ ...ctx, sets: ['core'] });

    assert.deepEqual(
      result.skipped.map((e) => e.file),
      ['core/a.md'],
    );
    assert.equal(read(ctx.projectDir, `${RULES_DIR}/core/a.md`), '# mía\n');
    assert.equal(states(computeStatus(ctx))['core/a.md'], 'modified');

    addSets({ ...ctx, sets: ['core'], force: true });
    assert.equal(read(ctx.projectDir, `${RULES_DIR}/core/a.md`), '# A\n');
  });

  it('adopta un archivo existente idéntico al de la librería', (t) => {
    const ctx = setup(t);
    writeFiles(ctx.projectDir, { [`${RULES_DIR}/core/a.md`]: '# A\n' });

    addSets({ ...ctx, sets: ['core'] });

    assert.equal(states(computeStatus(ctx))['core/a.md'], 'ok');
  });

  it('escribe el lock con formato estable (2 espacios, claves ordenadas, salto final)', (t) => {
    const ctx = setup(t);
    addSets({ ...ctx, sets: ['extra'] });
    addSets({ ...ctx, sets: ['core'] });

    const text = read(ctx.projectDir, LOCK_FILE);

    assert.ok(text.endsWith('}\n'));
    assert.match(text, /\n {2}"version": "1\.0\.0"/);
    const { files } = JSON.parse(text);
    assert.deepEqual(Object.keys(files), [...Object.keys(files)].sort());
  });
});

describe('rules status', () => {
  it('sin lock no informa entradas', (t) => {
    const ctx = setup(t);

    const status = computeStatus(ctx);

    assert.equal(status.lock, null);
    assert.deepEqual(status.entries, []);
    assert.equal(status.library.version, '1.0.0');
    assert.deepEqual(Object.keys(status.library.sets), ['core', 'extra']);
  });

  it('ignora diferencias de fin de línea (CRLF)', (t) => {
    const ctx = setup(t);
    addSets({ ...ctx, sets: ['core'] });
    writeFiles(ctx.projectDir, { [`${RULES_DIR}/core/a.md`]: '# A\r\n' });

    assert.equal(states(computeStatus(ctx))['core/a.md'], 'ok');
  });
});

describe('rules update', () => {
  it('actualiza las reglas que cambiaron en la librería y sube la versión del lock', (t) => {
    const ctx = setup(t);
    addSets({ ...ctx, sets: ['core'] });
    writeFiles(ctx.libraryRoot, { 'rules/core/a.md': '# A v2\n' });
    bumpLibrary(ctx.libraryRoot, '1.1.0');

    assert.equal(states(computeStatus(ctx))['core/a.md'], 'outdated');
    const result = updateRules(ctx);

    assert.deepEqual(result.applied, [{ file: 'core/a.md', state: 'outdated' }]);
    assert.equal(read(ctx.projectDir, `${RULES_DIR}/core/a.md`), '# A v2\n');
    assert.equal(readLock(ctx.projectDir).version, '1.1.0');
    assert.deepEqual(states(computeStatus(ctx)), { 'core/a.md': 'ok', 'core/b.md': 'ok' });
  });

  it('no pisa una regla editada en el proyecto salvo con force sobre ese archivo', (t) => {
    const ctx = setup(t);
    addSets({ ...ctx, sets: ['core'] });
    writeFiles(ctx.projectDir, {
      [`${RULES_DIR}/core/a.md`]: '# A local\n',
      [`${RULES_DIR}/core/b.md`]: '# B local\n',
    });
    writeFiles(ctx.libraryRoot, { 'rules/core/a.md': '# A v2\n' });

    const result = updateRules(ctx);
    assert.deepEqual(
      result.skipped.map((e) => [e.file, e.state]),
      [
        ['core/a.md', 'modified'],
        ['core/b.md', 'modified'],
      ],
    );
    assert.equal(read(ctx.projectDir, `${RULES_DIR}/core/a.md`), '# A local\n');

    updateRules({ ...ctx, files: ['core/a.md'], force: true });
    assert.equal(read(ctx.projectDir, `${RULES_DIR}/core/a.md`), '# A v2\n');
    assert.equal(read(ctx.projectDir, `${RULES_DIR}/core/b.md`), '# B local\n');
  });

  it('restaura una regla borrada en el proyecto', (t) => {
    const ctx = setup(t);
    addSets({ ...ctx, sets: ['core'] });
    rmSync(local(ctx.projectDir, 'core/b.md'));

    assert.equal(states(computeStatus(ctx))['core/b.md'], 'missing');
    updateRules(ctx);

    assert.equal(read(ctx.projectDir, `${RULES_DIR}/core/b.md`), '# B\n');
  });

  it('agrega las reglas nuevas de un set instalado', (t) => {
    const ctx = setup(t);
    addSets({ ...ctx, sets: ['core'] });
    writeFiles(ctx.libraryRoot, { 'rules/core/sub/d.md': '# D\n' });

    assert.equal(states(computeStatus(ctx))['core/sub/d.md'], 'new');
    updateRules(ctx);

    assert.equal(read(ctx.projectDir, `${RULES_DIR}/core/sub/d.md`), '# D\n');
    assert.ok(readLock(ctx.projectDir).files['core/sub/d.md']);
  });

  it('borra las reglas que la librería eliminó, salvo las editadas en el proyecto', (t) => {
    const ctx = setup(t);
    addSets({ ...ctx, sets: ['core'] });
    rmSync(path.join(ctx.libraryRoot, 'rules/core/a.md'));
    rmSync(path.join(ctx.libraryRoot, 'rules/core/b.md'));
    writeFiles(ctx.projectDir, { [`${RULES_DIR}/core/b.md`]: '# B local\n' });

    assert.deepEqual(states(computeStatus(ctx)), {
      'core/a.md': 'removed',
      'core/b.md': 'removed-modified',
    });
    const result = updateRules(ctx);

    assert.equal(existsSync(local(ctx.projectDir, 'core/a.md')), false);
    assert.equal(readLock(ctx.projectDir).files['core/a.md'], undefined);
    assert.deepEqual(
      result.skipped.map((e) => e.file),
      ['core/b.md'],
    );
    assert.equal(read(ctx.projectDir, `${RULES_DIR}/core/b.md`), '# B local\n');

    updateRules({ ...ctx, force: true });
    assert.equal(existsSync(local(ctx.projectDir, 'core/b.md')), false);
    assert.deepEqual(readLock(ctx.projectDir).files, {});
  });

  it('con una lista de archivos solo toca esos', (t) => {
    const ctx = setup(t);
    addSets({ ...ctx, sets: ['core'] });
    writeFiles(ctx.libraryRoot, { 'rules/core/a.md': '# A v2\n', 'rules/core/b.md': '# B v2\n' });

    updateRules({ ...ctx, files: ['core/b.md'] });

    assert.equal(read(ctx.projectDir, `${RULES_DIR}/core/a.md`), '# A\n');
    assert.equal(read(ctx.projectDir, `${RULES_DIR}/core/b.md`), '# B v2\n');
  });

  it('falla si el proyecto no tiene reglas instaladas', (t) => {
    const ctx = setup(t);

    assert.throws(() => updateRules(ctx), /rules add/);
  });
});

describe('rules remove', () => {
  it('saca el set: borra sus reglas sin cambios y conserva las editadas', (t) => {
    const ctx = setup(t);
    addSets({ ...ctx, sets: ['core', 'extra'] });
    writeFiles(ctx.projectDir, { [`${RULES_DIR}/core/b.md`]: '# B local\n' });

    const result = removeSets({ ...ctx, sets: ['core'] });

    assert.deepEqual(readLock(ctx.projectDir).sets, ['extra']);
    assert.equal(existsSync(local(ctx.projectDir, 'core/a.md')), false);
    assert.equal(read(ctx.projectDir, `${RULES_DIR}/core/b.md`), '# B local\n');
    assert.deepEqual(
      result.skipped.map((e) => e.file),
      ['core/b.md'],
    );
    assert.equal(existsSync(local(ctx.projectDir, 'extra/c.md')), true);
  });

  it('limpia las carpetas que quedan vacías', (t) => {
    const ctx = setup(t);
    addSets({ ...ctx, sets: ['core', 'extra'] });

    removeSets({ ...ctx, sets: ['extra'] });

    assert.equal(existsSync(path.join(ctx.projectDir, RULES_DIR, 'extra')), false);
  });

  it('falla con un set que no está instalado', (t) => {
    const ctx = setup(t);
    addSets({ ...ctx, sets: ['core'] });

    assert.throws(() => removeSets({ ...ctx, sets: ['extra'] }), /extra.*core/s);
  });
});
