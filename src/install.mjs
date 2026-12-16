// Instalación por dispositivo: lo que no viaja con la cuenta de Claude ni con cada repo.
// Cada grupo es una lista de comandos; `global` además enlaza las instrucciones globales.
import { lstatSync, mkdirSync, readlinkSync, symlinkSync } from 'node:fs';
import path from 'node:path';

const OFFICIAL = 'claude-plugins-official';
const OFFICIAL_PLUGINS = [
  'claude-code-setup',
  'context7',
  'typescript-lsp',
  'pyright-lsp',
  'claude-md-management',
];

const plugin = (id) => ['claude', 'plugin', 'install', id];
const marketplace = (repo) => ['claude', 'plugin', 'marketplace', 'add', repo];

function skillSteps(agents) {
  const flags = ['-g', ...agents.flatMap((agent) => ['-a', agent]), '-y'];
  return [
    ['mattpocock/skills', '--skill', 'grill-me', '--skill', 'grilling'],
    ['theclaymethod/unslop'],
    ['vercel-labs/skills', '--skill', 'find-skills'],
    ['vercel-labs/agent-browser'],
  ].map((source) => ['npx', '-y', 'skills', 'add', ...source, ...flags]);
}

/** Grupos en orden de instalación. `optional` solo entra si se pide. */
export function installGroups({ repo, agents = ['claude-code'] }) {
  return {
    global: [],
    plugins: [
      marketplace(repo),
      plugin('franco-kit@franco-kit'),
      marketplace(`anthropics/${OFFICIAL}`),
      ...OFFICIAL_PLUGINS.map((name) => plugin(`${name}@${OFFICIAL}`)),
    ],
    egm: [marketplace('google/elephant-goldfish-model'), plugin('egm@egm')],
    skills: skillSteps(agents),
    browser: [
      ['npm', 'install', '-g', 'agent-browser'],
      ['agent-browser', 'install'],
    ],
    optional: [
      marketplace('DietrichGebert/ponytail'),
      plugin('ponytail@ponytail'),
      marketplace('JuliusBrussee/caveman'),
      plugin('caveman@caveman'),
    ],
  };
}

/** Enlaza source en dest sin pisar nada que no sea ese mismo enlace. Devuelve una línea de reporte. */
export function linkFile(source, dest, { dryRun }) {
  const stat = lstatSync(dest, { throwIfNoEntry: false });
  if (stat?.isSymbolicLink() && readlinkSync(dest) === source) {
    return `  = ${dest} (ya enlazado)`;
  }
  if (stat) {
    return `  ! ${dest} ya existe: no se pisa. Integrá ${source} a mano.`;
  }
  if (!dryRun) {
    mkdirSync(path.dirname(dest), { recursive: true });
    symlinkSync(source, dest);
  }
  return `  + ${dest} → ${source}`;
}

/** Corre la instalación. exec(command) devuelve el código de salida (inyectable en tests). */
export function install({ libraryRoot, repo, home, groups, optional, agents, dryRun, exec, out }) {
  const plan = installGroups({ repo, agents });
  const selected = groups.length
    ? groups
    : Object.keys(plan).filter((group) => group !== 'optional' || optional);
  const unknown = selected.filter((group) => !(group in plan));
  if (unknown.length) {
    throw new Error(`Grupos desconocidos: ${unknown.join(', ')}. Válidos: ${Object.keys(plan)}.`);
  }

  const failed = [];
  selected.forEach((group) => {
    out(`\n## ${group}\n`);
    if (group === 'global') {
      const source = path.join(libraryRoot, 'global/CLAUDE.md');
      out(`${linkFile(source, path.join(home, '.claude/CLAUDE.md'), { dryRun })}\n`);
    }
    plan[group].forEach((command) => {
      out(`  $ ${command.join(' ')}\n`);
      if (!dryRun && exec(command) !== 0) failed.push(command.join(' '));
    });
  });

  if (failed.length) {
    out('\nPasos que fallaron (pueden estar ya instalados: revisalos):\n');
    failed.forEach((command) => out(`  - ${command}\n`));
  }
  out(`\n${dryRun ? 'Simulación: no se ejecutó nada.' : 'Listo: reiniciá Claude Code.'}\n`);
  return 0;
}
