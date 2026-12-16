import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { loadDotEnv } from './dotenv.js';

describe('loadDotEnv', () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'dotenv-'));
  });

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
    delete process.env.DOTENV_SPEC_VALUE;
  });

  it('carga el primer archivo que existe', async () => {
    const file = path.join(dir, '.env');
    await writeFile(file, 'DOTENV_SPEC_VALUE=hola\n');
    expect(loadDotEnv([path.join(dir, 'no-existe'), file])).toBe(file);
    expect(process.env.DOTENV_SPEC_VALUE).toBe('hola');
  });

  it('no hace nada si no hay archivos', () => {
    expect(loadDotEnv([path.join(dir, 'no-existe')])).toBeUndefined();
  });
});
