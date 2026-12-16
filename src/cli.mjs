// CLI de franco-kit: reglas, instalación por dispositivo y exportación a otros agentes.
// Los skills lo corren con `node "${CLAUDE_PLUGIN_ROOT}/src/cli.mjs"`. No está en bin/ porque
// claude.ai y Cowork no instalan plugins que tienen esa carpeta.
import { spawnSync } from 'node:child_process';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { readFileSync } from 'node:fs';
import { exportCursorRules, exportSkills } from './export.mjs';
import { parseFrontmatter } from './frontmatter.mjs';
import { install } from './install.mjs';
import {
  addSets,
  computeStatus,
  readLibrary,
  removeSets,
  RULES_DIR,
  updateRules,
} from './rules.mjs';

const LIBRARY_ROOT = fileURLToPath(new URL('..', import.meta.url));

const HELP = `Uso: franco-kit <rules|install|export> <comando> [opciones]

install [--dry-run] [--only <grupo,...>] [--optional] [--skills-agents claude-code,cursor,...]
                            Instala el kit en este dispositivo. Grupos: global, plugins, egm,
                            skills, browser (y optional: Ponytail, Caveman, solo con --optional)
export skills <destino>     Copia las skills (SKILL.md) para otros agentes (~/.agents/skills, ...)
export cursor-rules         Convierte .claude/rules/ del proyecto en .cursor/rules/*.mdc

rules:
  list                      Sets de reglas de la librería y cuándo se carga cada una
  status [--check]          Estado de las reglas del proyecto (--check: sale con 1 si algo no está al día)
  add <set...> [--force]    Copia los sets al proyecto (${RULES_DIR}/)
  update [archivo...] [--force]
                            Trae los cambios de la librería; --force pisa las reglas editadas en el proyecto
  remove <set...> [--force] Saca sets del proyecto (las reglas editadas se conservan salvo con --force)

Opciones:
  --dir <ruta>              Proyecto sobre el que operar (por defecto, el directorio actual)
  --version                 Versión de la librería
`;

const LABELS = {
  ok: 'ok',
  outdated: 'desactualizada',
  new: 'nueva',
  missing: 'falta',
  modified: 'modificada',
  removed: 'eliminada',
  'removed-modified': 'eliminada (editada)',
};

const ACTIONS = {
  outdated: 'actualizada',
  new: 'agregada',
  missing: 'restaurada',
  modified: 'pisada',
  removed: 'borrada',
  'removed-modified': 'borrada',
};

const pad = (text) => text.padEnd(22);

function scopeOf(libraryRoot, file) {
  const { data } = parseFrontmatter(readFileSync(path.join(libraryRoot, 'rules', file), 'utf8'));
  const paths = data?.paths;
  if (!paths || paths.length === 0) return 'siempre';
  return `solo con ${Array.isArray(paths) ? paths.join(', ') : paths}`;
}

function list({ libraryRoot, out }) {
  const { version, sets } = readLibrary(libraryRoot);
  out(`franco-kit ${version}\n`);
  Object.entries(sets).forEach(([set, files]) => {
    out(`\n${set} (${files.length})\n`);
    files.forEach((file) => out(`  ${file.padEnd(36)} ${scopeOf(libraryRoot, file)}\n`));
  });
  return 0;
}

function status({ libraryRoot, projectDir, check, out }) {
  const { library, lock, entries } = computeStatus({ libraryRoot, projectDir });
  if (!lock) {
    out(
      'Este proyecto no tiene reglas de franco-kit.\n' +
        `Sets disponibles: ${Object.keys(library.sets).join(', ')}. ` +
        'Agregar con `/franco-kit:rules add <set>`.\n',
    );
    return check ? 1 : 0;
  }
  out(
    `franco-kit ${library.version} · el proyecto se sincronizó con ${lock.version} · ` +
      `sets: ${lock.sets.join(', ') || 'ninguno'}\n\n`,
  );
  entries.forEach(({ file, state }) => out(`${pad(LABELS[state])} ${file}\n`));
  const pending = entries.filter((e) => e.state !== 'ok');
  const edited = pending.filter((e) => e.state.endsWith('modified'));
  if (pending.length === 0) {
    out('\nTodo al día.\n');
  } else {
    out(`\n${pending.length - edited.length} para traer con \`/franco-kit:rules update\`.\n`);
    if (edited.length) {
      out(
        `${edited.length} editada(s) en el proyecto: comparar con la de la librería ` +
          '(rules/<archivo>) antes de `update --force <archivo>`.\n',
      );
    }
  }
  return check && pending.length ? 1 : 0;
}

function report({ applied, skipped, version }, out) {
  applied.forEach(({ file, state }) => out(`${pad(ACTIONS[state])} ${file}\n`));
  skipped.forEach(({ file, state }) =>
    out(`${pad('salteada')} ${file} (${LABELS[state]}: \`--force ${file}\` la pisa)\n`),
  );
  out(`Reglas sincronizadas con franco-kit ${version}.\n`);
  return 0;
}

function exportCommand({ args, out, libraryRoot, projectDir }) {
  const [target, dest] = args;
  if (target === 'skills' && dest) {
    exportSkills({ libraryRoot, dest: path.resolve(projectDir, dest) }).forEach((p) =>
      out(`  + ${p}\n`),
    );
    return 0;
  }
  if (target === 'cursor-rules') {
    exportCursorRules({ projectDir }).forEach((p) => out(`  + ${p}\n`));
    return 0;
  }
  throw new Error('Uso: `export skills <destino>` o `export cursor-rules [--dir <proyecto>]`.');
}

const COMMANDS = {
  list,
  status,
  add: ({ args, force, out, ...ctx }) => {
    if (!args.length) throw new Error('Falta el set: `rules add <set...>`.');
    return report(addSets({ ...ctx, sets: args, force }), out);
  },
  update: ({ args, force, out, ...ctx }) =>
    report(updateRules({ ...ctx, files: args, force }), out),
  remove: ({ args, force, out, ...ctx }) => {
    if (!args.length) throw new Error('Falta el set: `rules remove <set...>`.');
    return report(removeSets({ ...ctx, sets: args, force }), out);
  },
};

/** Corre el CLI y devuelve el código de salida. io permite inyectar salida y rutas en tests. */
export function main(argv, io = {}) {
  const {
    libraryRoot = LIBRARY_ROOT,
    cwd = process.cwd(),
    stdout = (s) => process.stdout.write(s),
    stderr = (s) => process.stderr.write(s),
    home = homedir(),
    exec = ([command, ...rest]) => spawnSync(command, rest, { stdio: 'inherit' }).status ?? 1,
  } = io;

  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        dir: { type: 'string' },
        force: { type: 'boolean', default: false },
        check: { type: 'boolean', default: false },
        version: { type: 'boolean', default: false },
        help: { type: 'boolean', short: 'h', default: false },
        'dry-run': { type: 'boolean', default: false },
        only: { type: 'string', default: '' },
        optional: { type: 'boolean', default: false },
        'skills-agents': { type: 'string', default: 'claude-code' },
      },
    });
  } catch (error) {
    stderr(`${error.message}\n\n${HELP}`);
    return 1;
  }

  const { values, positionals } = parsed;
  if (values.version) {
    stdout(`${readLibrary(libraryRoot).version}\n`);
    return 0;
  }
  if (values.help) {
    stdout(HELP);
    return 0;
  }

  const [group, command, ...args] = positionals;
  const split = (text) => text.split(',').filter(Boolean);
  const runners = {
    rules: COMMANDS[command],
    export: () =>
      exportCommand({
        args: [command, ...args],
        out: stdout,
        libraryRoot,
        projectDir: path.resolve(cwd, values.dir ?? '.'),
      }),
    install: () =>
      install({
        libraryRoot,
        repo: JSON.parse(
          readFileSync(path.join(libraryRoot, '.claude-plugin/plugin.json'), 'utf8'),
        ).repository.replace('https://github.com/', ''),
        home,
        groups: split(values.only),
        optional: values.optional,
        agents: split(values['skills-agents']),
        dryRun: values['dry-run'],
        exec,
        out: stdout,
      }),
  };
  const run = runners[group];
  if (!run) {
    stderr(HELP);
    return 1;
  }
  try {
    return run({
      libraryRoot,
      projectDir: path.resolve(cwd, values.dir ?? '.'),
      args,
      force: values.force,
      check: values.check,
      out: stdout,
    });
  } catch (error) {
    stderr(`✖ ${error.message}\n`);
    return 1;
  }
}

// Solo al correrlo como script (los tests importan main).
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
