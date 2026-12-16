import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { compareVersions } from '../scripts/check-version-bump.mjs';

describe('compareVersions', () => {
  it('ordena por major, minor y patch numéricamente', () => {
    assert.ok(compareVersions('1.0.1', '1.0.0') > 0);
    assert.ok(compareVersions('1.10.0', '1.9.9') > 0);
    assert.ok(compareVersions('2.0.0', '1.99.99') > 0);
    assert.ok(compareVersions('1.0.0', '1.0.1') < 0);
    assert.equal(compareVersions('1.2.3', '1.2.3'), 0);
  });
});
