// Importa las reglas de la librería (rules/<set>/**.md) a un proyecto y las mantiene al día.
//
// En el proyecto quedan en .claude/rules/franco-kit/<set>/... (Claude Code las carga solas)
// y el lock .claude/franco-kit.json guarda la versión de la librería, los sets instalados
// y el hash de cada archivo tal como se copió. Con ese hash se distingue una regla
// desactualizada (el proyecto no la tocó y la librería cambió) de una editada en el proyecto,
// que nunca se pisa sin force.
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';

export const RULES_DIR = '.claude/rules/franco-kit';
export const LOCK_FILE = '.claude/franco-kit.json';

const normalize = (text) => text.replace(/\r\n/g, '\n');
export const hashContent = (text) => createHash('sha256').update(normalize(text)).digest('hex');

const readText = (file) => (existsSync(file) ? normalize(readFileSync(file, 'utf8')) : null);
const sortedObject = (obj) =>
  Object.fromEntries(Object.entries(obj).sort(([a], [b]) => a.localeCompare(b)));

/** Versión y sets de la librería: { version, sets: { core: ['core/tdd.md', ...] } }. */
export function readLibrary(libraryRoot) {
  const { version } = JSON.parse(
    readFileSync(path.join(libraryRoot, '.claude-plugin/plugin.json'), 'utf8'),
  );
  const rulesRoot = path.join(libraryRoot, 'rules');
  const sets = {};
  readdirSync(rulesRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
    .forEach((set) => {
      sets[set] = readdirSync(path.join(rulesRoot, set), { recursive: true })
        .map((rel) => String(rel).split(path.sep).join('/'))
        .filter((rel) => rel.endsWith('.md'))
        .map((rel) => `${set}/${rel}`)
        .sort();
    });
  return { version, rulesRoot, sets };
}

export function readLock(projectDir) {
  const text = readText(path.join(projectDir, LOCK_FILE));
  return text === null ? null : JSON.parse(text);
}

function writeLock(projectDir, lock) {
  const file = path.join(projectDir, LOCK_FILE);
  mkdirSync(path.dirname(file), { recursive: true });
  const content = {
    $comment: 'Generado por franco-kit. No editar a mano: usar /franco-kit:rules.',
    version: lock.version,
    sets: [...lock.sets].sort(),
    files: sortedObject(lock.files),
  };
  writeFileSync(file, `${JSON.stringify(content, null, 2)}\n`);
}

/**
 * Estado de cada regla:
 *   ok                el proyecto tiene la misma versión que la librería
 *   outdated          la librería cambió y el proyecto no la tocó
 *   new               la librería agregó una regla a un set instalado
 *   missing           la regla se borró del proyecto
 *   modified          la regla se editó en el proyecto (no se pisa sin force)
 *   removed           la librería la eliminó y el proyecto no la tocó
 *   removed-modified  la librería la eliminó pero el proyecto la editó
 */
function stateOf({ libText, localText, lockHash }) {
  const localHash = localText === null ? null : hashContent(localText);
  if (libText === null) {
    return localHash === null || localHash === lockHash ? 'removed' : 'removed-modified';
  }
  const libHash = hashContent(libText);
  if (localHash === libHash) return 'ok';
  if (localHash === null) return lockHash ? 'missing' : 'new';
  if (localHash !== lockHash) return 'modified';
  return 'outdated';
}

function collect({ libraryRoot, projectDir, lock }) {
  const library = readLibrary(libraryRoot);
  if (!lock) return { library, entries: [] };
  const libFiles = new Set(lock.sets.flatMap((set) => library.sets[set] ?? []));
  const files = [...new Set([...libFiles, ...Object.keys(lock.files)])].sort();
  const entries = files.map((file) => {
    const libText = libFiles.has(file) ? readText(path.join(library.rulesRoot, file)) : null;
    const localText = readText(path.join(projectDir, RULES_DIR, file));
    return { file, libText, state: stateOf({ libText, localText, lockHash: lock.files[file] }) };
  });
  return { library, entries };
}

export function computeStatus({ libraryRoot, projectDir }) {
  const lock = readLock(projectDir);
  const { library, entries } = collect({ libraryRoot, projectDir, lock });
  return { library, lock, entries: entries.map(({ file, state }) => ({ file, state })) };
}

/** Borra las carpetas vacías desde la del archivo hacia arriba, sin salir de RULES_DIR. */
function pruneEmptyDirs(projectDir, file) {
  const root = path.join(projectDir, RULES_DIR);
  let dir = path.dirname(path.join(root, file));
  while (dir.startsWith(root) && dir !== root && readdirSync(dir).length === 0) {
    rmdirSync(dir);
    dir = path.dirname(dir);
  }
}

function apply({ projectDir, lock, entries, force }) {
  const applied = [];
  const skipped = [];
  entries.forEach(({ file, libText, state }) => {
    const target = path.join(projectDir, RULES_DIR, file);
    const blocked = (state === 'modified' || state === 'removed-modified') && !force;
    if (blocked) {
      skipped.push({ file, state });
      return;
    }
    if (state === 'removed' || state === 'removed-modified') {
      if (existsSync(target)) {
        rmSync(target);
        pruneEmptyDirs(projectDir, file);
      }
      // eslint-disable-next-line no-param-reassign -- el lock se arma en este módulo
      delete lock.files[file];
      applied.push({ file, state });
      return;
    }
    if (state !== 'ok') {
      mkdirSync(path.dirname(target), { recursive: true });
      writeFileSync(target, libText);
      applied.push({ file, state });
    }
    // eslint-disable-next-line no-param-reassign -- el lock se arma en este módulo
    lock.files[file] = hashContent(libText);
  });
  return { applied, skipped };
}

/** Actualiza las reglas instaladas. files limita a esos archivos; force pisa las editadas. */
export function updateRules({ libraryRoot, projectDir, files, force = false }) {
  const lock = readLock(projectDir);
  if (!lock) {
    throw new Error('El proyecto no tiene reglas de franco-kit: usar primero `rules add <set>`.');
  }
  const { library, entries } = collect({ libraryRoot, projectDir, lock });
  const selected = files?.length ? entries.filter((e) => files.includes(e.file)) : entries;
  const result = apply({ projectDir, lock, entries: selected, force });
  writeLock(projectDir, { ...lock, version: library.version });
  return { ...result, version: library.version };
}

export function addSets({ libraryRoot, projectDir, sets, force = false }) {
  const library = readLibrary(libraryRoot);
  const available = Object.keys(library.sets);
  const unknown = sets.filter((set) => !available.includes(set));
  if (unknown.length) {
    throw new Error(
      `Set inexistente: ${unknown.join(', ')}. Sets disponibles: ${available.join(', ')}.`,
    );
  }
  const current = readLock(projectDir) ?? { version: library.version, sets: [], files: {} };
  writeLock(projectDir, { ...current, sets: [...new Set([...current.sets, ...sets])] });
  const files = sets.flatMap((set) => library.sets[set]);
  return updateRules({ libraryRoot, projectDir, files, force });
}

export function removeSets({ libraryRoot, projectDir, sets, force = false }) {
  const lock = readLock(projectDir);
  const installed = lock?.sets ?? [];
  const unknown = sets.filter((set) => !installed.includes(set));
  if (unknown.length) {
    throw new Error(
      `Set no instalado: ${unknown.join(', ')}. Instalados: ${installed.join(', ') || 'ninguno'}.`,
    );
  }
  writeLock(projectDir, { ...lock, sets: installed.filter((set) => !sets.includes(set)) });
  const files = Object.keys(lock.files).filter((file) =>
    sets.some((set) => file.startsWith(`${set}/`)),
  );
  return updateRules({ libraryRoot, projectDir, files, force });
}
