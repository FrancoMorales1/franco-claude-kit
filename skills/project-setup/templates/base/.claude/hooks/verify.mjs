// Stop
// Bucle de verificación estática, paso 2: antes de que el agente termine el turno, corre la
// verificación rápida (KIT_VERIFY_CMD en .claude/settings.json → env) si hay cambios sin commitear.
// Si falla, sale con 2: el agente recibe el error y sigue trabajando. En el reintento
// (stop_hook_active) deja terminar para no entrar en un bucle infinito.
import { spawnSync } from 'node:child_process';
import { git, readHookInput } from './lib.mjs';

const MAX_LINES = 80;

async function main() {
  let input = {};
  try {
    input = await readHookInput();
  } catch {
    // Entrada rara: se trata como un Stop normal.
  }
  const command = (process.env.KIT_VERIFY_CMD ?? '').trim();
  const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
  if (input.stop_hook_active || !command || !git(['status', '--porcelain'], root)) return 0;

  const result = spawnSync(command, { cwd: root, shell: true, encoding: 'utf8' });
  if (result.status === 0) return 0;
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim();
  process.stderr.write(
    `La verificación rápida (${command}) falló. Corregí la causa antes de terminar:\n` +
      `${output.split('\n').slice(-MAX_LINES).join('\n')}\n`,
  );
  return 2;
}

process.exitCode = await main();
