// PreToolUse (Edit|MultiEdit|Write|NotebookEdit)
// Regla del proyecto: los tests se crean sin supervisión, pero modificar o reemplazar
// un test que ya existe en la rama base requiere permiso explícito del usuario.
// Los tests creados en la tarea actual (que no están en origin/development) se editan libremente.
import path from 'node:path';
import { existingTest, readHookInput, writeDecision } from './lib.mjs';

export function decide(input) {
  const file = input.tool_input?.file_path ?? input.tool_input?.notebook_path;
  if (!file) return null;
  const found = existingTest(path.resolve(input.cwd ?? process.cwd(), file));
  if (!found) return null;
  return {
    decision: 'ask',
    reason:
      `"${found.rel}" es un test que ya existe en ${found.ref}. ` +
      'Modificarlo requiere permiso explícito del usuario (regla del proyecto): ' +
      'explicá qué cambia y por qué antes de aprobar.',
  };
}

writeDecision(decide(await readHookInput()));
