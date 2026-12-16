// Utilidades compartidas por los hooks PreToolUse del proyecto.
import { execFileSync } from 'node:child_process';
import { existsSync, realpathSync } from 'node:fs';
import path from 'node:path';

/** Archivos que cuentan como tests o infraestructura de tests. */
export const TEST_PATH =
  /(^|\/)(test|tests|__tests__|__mocks__|e2e)\/|\.(spec|test|e2e-spec|int-spec)\.[cm]?[jt]sx?$|(^|\/)vitest\.config[^/]*\.[cm]?[jt]s$/;

/** Ramas a las que no se commitea ni pushea directo. */
export const PROTECTED_BRANCHES = new Set(['main', 'development']);

export async function readHookInput() {
  let data = '';
  for await (const chunk of process.stdin) data += chunk;
  return JSON.parse(data || '{}');
}

/** Escribe la decisión del hook: { decision: 'ask' | 'deny', reason }. Sin decisión, no escribe nada. */
export function writeDecision(result) {
  if (!result) return;
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: result.decision,
        permissionDecisionReason: result.reason,
      },
    }),
  );
}

/** Corre git y devuelve stdout, o null si falla. */
export function git(args, cwd) {
  try {
    return execFileSync('git', args, {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return null;
  }
}

/** Rama base contra la que se decide si un test "ya existía". */
export function baseRef(cwd) {
  return (
    ['origin/development', 'development', 'origin/main', 'main'].find(
      (ref) => git(['rev-parse', '--verify', '--quiet', `${ref}^{commit}`], cwd) !== null,
    ) ?? null
  );
}

/** Resuelve symlinks del directorio existente más cercano (la ruta puede no existir todavía). */
function realPath(absPath) {
  let existing = absPath;
  const rest = [];
  while (!existsSync(existing) && path.dirname(existing) !== existing) {
    rest.unshift(path.basename(existing));
    existing = path.dirname(existing);
  }
  return path.join(realpathSync(existing), ...rest);
}

/**
 * Si el archivo es un test que ya existe en la rama base, devuelve { rel, ref }.
 * Sin rama base (repo recién creado), cuenta como existente si git ya lo trackea.
 */
export function existingTest(absPath) {
  const real = realPath(absPath);
  let cwd = path.dirname(real);
  while (!existsSync(cwd)) cwd = path.dirname(cwd);
  const root = git(['rev-parse', '--show-toplevel'], cwd);
  if (!root) return null;
  const rel = path.relative(root, real).split(path.sep).join('/');
  if (rel.startsWith('..') || !TEST_PATH.test(rel)) return null;
  const ref = baseRef(root);
  if (ref) return git(['cat-file', '-e', `${ref}:${rel}`], root) === null ? null : { rel, ref };
  return git(['ls-files', '--error-unmatch', rel], root) === null ? null : { rel, ref: 'HEAD' };
}
