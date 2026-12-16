// Hooks PreToolUse que el skill project-setup copia a cada proyecto (templates/base/.claude/hooks).
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { tempDir, writeFiles } from './helpers.mjs';

const HOOKS = new URL('../skills/project-setup/templates/base/.claude/hooks/', import.meta.url);
// git sin la configuración global del usuario (hooks, firmas, etc.).
const ENV = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'test',
  GIT_AUTHOR_EMAIL: 'test@example.com',
  GIT_COMMITTER_NAME: 'test',
  GIT_COMMITTER_EMAIL: 'test@example.com',
};

const git = (cwd, ...args) => execFileSync('git', args, { cwd, env: ENV, stdio: 'ignore' });

/** Repo con un commit en main y la branch pedida. files va en el commit inicial. */
function repo(t, { branch = 'feat/T-001-algo', files = { 'README.md': '# x\n' } } = {}) {
  const dir = tempDir(t, 'repo-');
  git(dir, 'init', '-q', '-b', 'main');
  writeFiles(dir, files);
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'chore: init');
  git(dir, 'branch', 'development');
  if (branch !== 'main') git(dir, 'checkout', '-q', '-b', branch);
  return dir;
}

/** Corre el hook con el input de Claude Code y devuelve { decision, reason } o null. */
function runHook(name, input) {
  const result = spawnSync(process.execPath, [fileURLToPath(new URL(name, HOOKS))], {
    input: JSON.stringify(input),
    encoding: 'utf8',
    env: ENV,
  });
  assert.equal(result.status, 0, result.stderr);
  if (!result.stdout) return null;
  const output = JSON.parse(result.stdout).hookSpecificOutput;
  return { decision: output.permissionDecision, reason: output.permissionDecisionReason };
}

const bash = (command, cwd) => runHook('guard-bash.mjs', { tool_input: { command }, cwd });

describe('guard-bash', () => {
  it('bloquea los atajos que saltean los hooks', (t) => {
    const cwd = repo(t);

    [
      'git commit --no-verify -m "x"',
      'git commit -nm "x"',
      'HUSKY=0 git commit -m "x"',
      'git config core.hooksPath /dev/null',
    ].forEach((command) => assert.equal(bash(command, cwd)?.decision, 'deny', command));
  });

  it('bloquea push directo y forzado a main y development', (t) => {
    const cwd = repo(t);

    assert.equal(bash('git push origin main', cwd)?.decision, 'deny');
    assert.match(bash('git push --force origin development', cwd).reason, /forzado/);
    assert.match(bash('git push origin +feat/x:development', cwd).reason, /forzado/);
  });

  it('bloquea commits en main, también después de un cd', (t) => {
    const onMain = repo(t, { branch: 'main' });
    const elsewhere = tempDir(t, 'otro-');

    assert.equal(bash('git commit -m "x"', onMain)?.decision, 'deny');
    assert.equal(bash(`cd ${onMain} && git commit -m "x"`, elsewhere)?.decision, 'deny');
  });

  it('deja commitear y pushear la branch de trabajo', (t) => {
    const cwd = repo(t);

    // El texto entre comillas no cuenta: mencionar --no-verify en un mensaje está bien.
    assert.equal(bash('git commit -m "docs: explica por qué no usar --no-verify"', cwd), null);
    assert.equal(bash('git push -u origin feat/T-001-algo', cwd), null);
  });

  it('bloquea leer secretos por Bash, no los archivos de ejemplo ni copiarlos', (t) => {
    const cwd = repo(t);

    [
      'cat .env',
      'grep KEY config/.env.local',
      'head -n 3 ~/.ssh/id_ed25519',
      'source .env',
    ].forEach((command) => assert.equal(bash(command, cwd)?.decision, 'deny', command));
    assert.equal(bash('cat .env.example', cwd), null);
    // El flujo de worktrees copia el .env: copiar no expone el contenido al agente.
    assert.equal(bash('cp ../../.env .env', cwd), null);
  });

  it('pide confirmación para borrar o mover tests, no para otros archivos', (t) => {
    const cwd = repo(t);

    assert.equal(bash('rm src/user.spec.ts', cwd)?.decision, 'ask');
    assert.equal(bash('git mv test/a.int-spec.ts test/b.int-spec.ts', cwd)?.decision, 'ask');
    assert.equal(bash("sed -i 's/a/b/' src/user.spec.ts", cwd)?.decision, 'ask');
    assert.equal(bash('rm src/user.ts', cwd), null);
  });
});

describe('protect-tests', () => {
  const edit = (cwd, file) =>
    runHook('protect-tests.mjs', { tool_name: 'Edit', tool_input: { file_path: file }, cwd });

  it('pide permiso para editar un test que ya existe en development', (t) => {
    const cwd = repo(t, { files: { 'src/a.spec.ts': 'it("a")\n', 'src/a.ts': 'x\n' } });

    const result = edit(cwd, 'src/a.spec.ts');

    assert.equal(result?.decision, 'ask');
    assert.match(result.reason, /src\/a\.spec\.ts.*development/);
  });

  it('deja editar tests nuevos de la tarea y archivos que no son tests', (t) => {
    const cwd = repo(t, { files: { 'src/a.spec.ts': 'it("a")\n', 'src/a.ts': 'x\n' } });
    writeFiles(cwd, { 'src/b.spec.ts': 'it("b")\n' });

    assert.equal(edit(cwd, 'src/b.spec.ts'), null);
    assert.equal(edit(cwd, 'src/a.ts'), null);
  });
});
