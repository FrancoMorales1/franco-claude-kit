// Comandos `install` y `export` del CLI: instalación por dispositivo y portabilidad a otros agentes.
import assert from 'node:assert/strict';
import { existsSync, lstatSync, readlinkSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { main } from '../src/cli.mjs';
import { read, tempDir, writeFiles } from './helpers.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

function run(argv, io = {}) {
  let out = '';
  let err = '';
  const calls = [];
  const code = main(argv, {
    stdout: (s) => {
      out += s;
    },
    stderr: (s) => {
      err += s;
    },
    exec: (command) => {
      calls.push(command.join(' '));
      return io.execCode ?? 0;
    },
    ...io,
  });
  return { code, out, err, calls };
}

describe('install', () => {
  it('--dry-run muestra todos los pasos sin ejecutar ni tocar el home', (t) => {
    const home = tempDir(t, 'home-');

    const { code, out, calls } = run(['install', '--dry-run'], { home });

    assert.equal(code, 0);
    assert.deepEqual(calls, []);
    [
      'franco-kit@franco-kit',
      'claude-code-setup@claude-plugins-official',
      'context7@claude-plugins-official',
      'egm@egm',
      'grill-me',
      'theclaymethod/unslop',
      'find-skills',
      'agent-browser',
    ].forEach((step) => assert.match(out, new RegExp(step.replace('/', '\\/')), step));
    assert.doesNotMatch(out, /ponytail/, 'los opcionales van solo con --optional');
    assert.equal(existsSync(path.join(home, '.claude')), false);
  });

  it('--optional suma Ponytail y Caveman', (t) => {
    const { out } = run(['install', '--dry-run', '--optional'], { home: tempDir(t, 'home-') });

    assert.match(out, /ponytail@ponytail/);
    assert.match(out, /caveman@caveman/);
  });

  it('enlaza las instrucciones globales y no pisa un CLAUDE.md propio', (t) => {
    const home = tempDir(t, 'home-');
    const other = tempDir(t, 'home-');
    writeFiles(other, { '.claude/CLAUDE.md': 'mío\n' });

    assert.equal(run(['install', '--only', 'global'], { home }).code, 0);
    const link = path.join(home, '.claude/CLAUDE.md');
    assert.ok(lstatSync(link).isSymbolicLink());
    assert.equal(readlinkSync(link), path.join(ROOT, 'global/CLAUDE.md'));

    const { out } = run(['install', '--only', 'global'], { home: other });
    assert.equal(read(other, '.claude/CLAUDE.md'), 'mío\n');
    assert.match(out, /ya existe/);
  });

  it('ejecuta los comandos del grupo, sigue si uno falla y lo reporta', (t) => {
    const { code, calls, out } = run(['install', '--only', 'egm'], {
      home: tempDir(t, 'home-'),
      execCode: 1,
    });

    assert.equal(code, 0);
    assert.equal(calls.length, 2);
    assert.match(out, /fallaron/);
  });

  it('rechaza grupos desconocidos', (t) => {
    assert.equal(run(['install', '--only', 'nada'], { home: tempDir(t, 'home-') }).code, 1);
  });
});

describe('export', () => {
  it('skills: copia las skills del kit en formato abierto', (t) => {
    const dest = tempDir(t, 'skills-');

    assert.equal(run(['export', 'skills', dest]).code, 0);
    assert.ok(existsSync(path.join(dest, 'project-setup/SKILL.md')));
    assert.ok(existsSync(path.join(dest, 'ui-verify/SKILL.md')));
  });

  it('cursor-rules: convierte las reglas del proyecto (también las importadas) a .mdc', (t) => {
    const dir = tempDir(t, 'proj-');
    writeFiles(dir, {
      '.claude/rules/franco-kit/next-nest/web.md': "---\npaths:\n  - 'apps/web/**'\n---\n\n# Web\n",
      '.claude/rules/propia.md': '# Siempre\n',
    });

    assert.equal(run(['export', 'cursor-rules', '--dir', dir]).code, 0);
    const web = read(dir, '.cursor/rules/franco-kit-next-nest-web.mdc');
    assert.match(web, /globs: apps\/web\/\*\*/);
    assert.match(web, /alwaysApply: false/);
    assert.match(web, /# Web/);
    assert.match(read(dir, '.cursor/rules/propia.mdc'), /alwaysApply: true/);
  });

  it('cursor-rules: avisa si el proyecto no tiene reglas', (t) => {
    assert.equal(run(['export', 'cursor-rules', '--dir', tempDir(t, 'proj-')]).code, 1);
  });
});
