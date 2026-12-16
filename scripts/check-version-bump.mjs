// En PRs hacia main: la versión de .claude-plugin/plugin.json tiene que ser mayor que la de main.
// Claude Code solo trae una versión nueva del plugin cuando ese campo cambia.
// Uso: node scripts/check-version-bump.mjs [ref-base]   (por defecto origin/main)
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const MANIFEST = '.claude-plugin/plugin.json';

/** Compara dos versiones x.y.z: negativo si a < b, 0 si son iguales, positivo si a > b. */
export function compareVersions(a, b) {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  return pa.map((n, i) => n - pb[i]).find((diff) => diff !== 0) ?? 0;
}

function main(baseRef = 'origin/main') {
  const head = JSON.parse(readFileSync(MANIFEST, 'utf8')).version;
  const base = JSON.parse(
    execFileSync('git', ['show', `${baseRef}:${MANIFEST}`], { encoding: 'utf8' }),
  ).version;
  if (compareVersions(head, base) > 0) {
    console.log(`✔ Versión ${base} → ${head}`);
    return 0;
  }
  console.error(
    `✖ La versión de ${MANIFEST} (${head}) tiene que ser mayor que la de ${baseRef} (${base}).\n` +
      '  Subirla (semver) y agregar la entrada en CHANGELOG.md.',
  );
  return 1;
}

// Solo al correrlo como script (los tests importan compareVersions).
if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv[2]);
