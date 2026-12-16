// PreToolUse (Bash)
// Bloquea atajos que saltean los controles del proyecto y pide confirmación
// para comandos que borran o mueven tests. Es una heurística: no reemplaza
// la protección de ramas en GitHub ni el CI, los complementa.
import path from 'node:path';
import { git, PROTECTED_BRANCHES, readHookInput, TEST_PATH, writeDecision } from './lib.mjs';

// Archivos con secretos (los de ejemplo no) y comandos que muestran su contenido al agente.
const SECRET_FILE =
  /(^|\/)(\.env(\.(?!example$|sample$|template$)[\w.-]+)?|secrets\.env|\.git-credentials|\.netrc|\.pgpass|id_(rsa|ed25519|ecdsa)|[\w.-]+\.(pem|key|p12|pfx))$/;
const READER =
  /^(cat|less|more|head|tail|grep|rg|awk|sed|bat|source|\.|xxd|od|strings|base64|nl|cut|sort|diff|jq)$/;

const deny = (reason) => ({ decision: 'deny', reason });
const ask = (reason) => ({ decision: 'ask', reason });
const currentBranch = (dir) => git(['rev-parse', '--abbrev-ref', 'HEAD'], dir);

function checkGit(args, sub, dir) {
  if (args.includes('--no-verify')) {
    return deny('--no-verify saltea los hooks (lint, commitlint, pnpm verify).');
  }

  if (sub === 'commit') {
    if (args.some((a) => /^-[a-zA-Z]*n[a-zA-Z]*$/.test(a))) {
      return deny('git commit -n equivale a --no-verify: saltea los hooks del proyecto.');
    }
    const branch = currentBranch(dir);
    if (PROTECTED_BRANCHES.has(branch)) {
      return deny(
        `No se commitea directo en ${branch}. Crear un worktree con una branch desde ` +
          'origin/development (ver .claude/rules/franco-kit/core/workflow.md).',
      );
    }
  }

  if (sub === 'push') {
    const force = args.some((a) =>
      /^(--force|--force-with-lease|--force-if-includes|-f)(=|$)/.test(a),
    );
    const refspecs = args.filter((a) => !a.startsWith('-')).slice(1); // el primero es el remoto
    const targets = refspecs.length
      ? refspecs.map((r) =>
          r
            .replace(/^\+/, '')
            .split(':')
            .pop()
            .replace(/^refs\/heads\//, ''),
        )
      : [currentBranch(dir)];
    const hit = targets.find((t) => PROTECTED_BRANCHES.has(t));
    if (hit && (force || refspecs.some((r) => r.startsWith('+')))) {
      return deny(`No se hace push forzado a ${hit}.`);
    }
    if (hit) {
      return deny(
        `No se pushea directo a ${hit}: los cambios entran por PR ` +
          '(features → development con squash, development → main con merge commit).',
      );
    }
  }

  return null;
}

export function decide(rawCommand, startDir) {
  // Sacar heredocs y strings entre comillas para no reaccionar a mensajes de commit.
  const command = rawCommand
    .replace(/<<-?\s*['"]?(\w+)['"]?[\s\S]*?\n\s*\1\b/g, '')
    .replace(/"(?:[^"\\]|\\.)*"|'[^']*'/g, '""');

  if (/\bHUSKY=0\b/.test(command)) return deny('HUSKY=0 desactiva los hooks de git del proyecto.');
  if (/core\.hooksPath/.test(command)) {
    return deny('No se cambia core.hooksPath: lo administra Husky.');
  }

  let cwd = startDir;
  const segments = command
    .split(/&&|\|\||;|\n|\|/)
    .map((s) => s.trim())
    .filter(Boolean);

  for (const segment of segments) {
    const words = segment.split(/\s+/);

    // Seguir los `cd` para saber en qué repo corre cada git.
    if (words[0] === 'cd' && words[1]) {
      cwd = path.resolve(cwd, words[1].replace(/^~(?=\/|$)/, process.env.HOME ?? '~'));
    }

    // Leer secretos expone su contenido en la conversación (copiarlos no).
    const program = words.find((w) => !/^\w+=/.test(w));
    const secret = words.find((w) => !w.startsWith('-') && SECRET_FILE.test(w));
    if (READER.test(program ?? '') && secret) {
      return deny(`${secret} tiene secretos: no se lee desde el agente. Usar .env.example.`);
    }

    // git [-C dir] <subcomando> ..., con posibles VAR=valor delante.
    const gitAt = words.indexOf('git');
    const isGit = gitAt !== -1 && words.slice(0, gitAt).every((w) => /^\w+=/.test(w));
    if (isGit) {
      let i = gitAt + 1;
      let dir = cwd;
      while (words[i]?.startsWith('-')) {
        if (words[i] === '-C') {
          dir = path.resolve(cwd, words[i + 1] ?? '.');
          i += 1;
        }
        i += 1;
      }
      const result = checkGit(words.slice(i + 1), words[i], dir);
      if (result) return result;
    }

    // Borrar, mover o sobrescribir tests → confirmar con el usuario.
    const destructive =
      /^(rm|unlink|truncate|mv|shred)$/.test(words[0]) ||
      (isGit && /^(rm|mv)$/.test(words[gitAt + 1] ?? '')) ||
      /\bsed\s+(-[a-zA-Z]*i|--in-place)/.test(segment) ||
      /\bperl\s+-[a-zA-Z]*i/.test(segment);
    const touchesTests = words.some(
      (w) => TEST_PATH.test(w) || /(^|\/)(test|tests|__tests__|e2e)\/?$/.test(w),
    );
    const redirectTarget = />\s*([^\s&]\S*)/.exec(segment)?.[1];
    if ((destructive && touchesTests) || (redirectTarget && TEST_PATH.test(redirectTarget))) {
      return ask(
        'Este comando borra, mueve o sobrescribe tests. Si son tests creados en esta tarea, ' +
          'aprobá; si ya existían en development, requiere permiso explícito del usuario.',
      );
    }
  }

  return null;
}

const input = await readHookInput();
writeDecision(decide(input.tool_input?.command ?? '', input.cwd ?? process.cwd()));
