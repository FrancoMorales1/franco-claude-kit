// PostToolUse (Edit|MultiEdit|Write)
// Bucle de verificación estática, paso 1: formatea y corrige el archivo que el agente acaba de
// editar con las herramientas del proyecto (node_modules/.bin). Si ESLint deja errores, sale con 2
// y el agente los recibe en el momento. Sin herramientas o con otras extensiones, no hace nada.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { readHookInput } from './lib.mjs';

const PRETTIER = /\.([cm]?[jt]sx?|json|css|scss|md|mdx|ya?ml|html)$/;
const ESLINT = /\.[cm]?[jt]sx?$/;
const MAX_LINES = 40;

function tool(root, name) {
  const bin = path.join(root, 'node_modules/.bin', name);
  return existsSync(bin) ? bin : null;
}

function run(bin, args, cwd) {
  const result = spawnSync(bin, args, { cwd, encoding: 'utf8' });
  return { ok: result.status === 0, output: `${result.stdout ?? ''}${result.stderr ?? ''}`.trim() };
}

async function main() {
  let file;
  try {
    file = (await readHookInput()).tool_input?.file_path;
  } catch {
    return 0;
  }
  if (!file || !existsSync(file)) return 0;
  const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();

  const prettier = tool(root, 'prettier');
  if (prettier && PRETTIER.test(file)) run(prettier, ['--write', '--log-level', 'warn', file], root);

  const eslint = tool(root, 'eslint');
  if (eslint && ESLINT.test(file)) {
    const { ok, output } = run(eslint, ['--fix', file], root);
    if (!ok) {
      const tail = output.split('\n').slice(-MAX_LINES).join('\n');
      process.stderr.write(`ESLint dejó errores en ${path.relative(root, file)}:\n${tail}\n`);
      return 2;
    }
  }
  return 0;
}

process.exitCode = await main();
