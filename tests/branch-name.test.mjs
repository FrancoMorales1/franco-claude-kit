// scripts/check-branch-name.sh (del repo y del template, que tienen que ser iguales).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../scripts/check-branch-name.sh', import.meta.url));
const TEMPLATE = fileURLToPath(
  new URL('../skills/project-setup/templates/base/scripts/check-branch-name.sh', import.meta.url),
);
const valid = (branch) => spawnSync('sh', [SCRIPT, branch]).status === 0;

describe('check-branch-name', () => {
  it('acepta el formato <tipo>/T-<n>-<slug> y las ramas fijas', () => {
    ['feat/T-012-login-con-email', 'main', 'development', 'dependabot/npm/x'].forEach((b) =>
      assert.ok(valid(b), b),
    );
  });

  it('acepta el mismo formato con el prefijo jarvis/ (el agente solo puede pushear ahí)', () => {
    assert.ok(valid('jarvis/feat/T-003-consolidar-kit'));
    assert.equal(valid('jarvis/cualquier-cosa'), false);
  });

  it('rechaza lo que no cumple el formato', () => {
    ['feature/login', 'feat/login', 'feat/T-1-x', 'Feat/T-012-x'].forEach((b) =>
      assert.equal(valid(b), false, b),
    );
  });

  it('el template es igual al del repo', () => {
    assert.equal(readFileSync(TEMPLATE, 'utf8'), readFileSync(SCRIPT, 'utf8'));
  });
});
