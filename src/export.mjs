// Exporta el kit a formatos de otros agentes (Cursor, Codex, etc.).
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { parseFrontmatter } from './frontmatter.mjs';

/** Copia un directorio recursivamente (cpSync es experimental en Node 22.0). */
function copyDir(from, to) {
  mkdirSync(to, { recursive: true });
  readdirSync(from).forEach((name) => {
    const source = path.join(from, name);
    const dest = path.join(to, name);
    if (statSync(source).isDirectory()) copyDir(source, dest);
    else copyFileSync(source, dest);
  });
}

/** Copia las skills del kit (formato abierto SKILL.md) a dest. Devuelve las copiadas. */
export function exportSkills({ libraryRoot, dest }) {
  const skillsDir = path.join(libraryRoot, 'skills');
  const names = readdirSync(skillsDir).filter((name) =>
    existsSync(path.join(skillsDir, name, 'SKILL.md')),
  );
  mkdirSync(dest, { recursive: true });
  names.forEach((name) => copyDir(path.join(skillsDir, name), path.join(dest, name)));
  return names.map((name) => path.join(dest, name));
}

/** Regla de Claude Code (paths) → regla de Cursor (.mdc con globs / alwaysApply). */
export function toMdc(text) {
  const { data, body } = parseFrontmatter(text);
  const paths = data?.paths ?? [];
  const globs = Array.isArray(paths) ? paths : [paths];
  const title = /^# (.+)$/m.exec(body)?.[1] ?? '';
  const header = globs.length
    ? [`description: ${title}`, `globs: ${globs.join(',')}`, 'alwaysApply: false']
    : [`description: ${title}`, 'globs:', 'alwaysApply: true'];
  return `---\n${header.join('\n')}\n---\n\n${body.trimStart()}`;
}

/** Convierte .claude/rules/**\/*.md del proyecto en .cursor/rules/*.mdc. Devuelve los generados. */
export function exportCursorRules({ projectDir }) {
  const source = path.join(projectDir, '.claude/rules');
  if (!existsSync(source)) {
    throw new Error(`${source} no existe: primero importá o escribí reglas.`);
  }
  const dest = path.join(projectDir, '.cursor/rules');
  mkdirSync(dest, { recursive: true });
  return readdirSync(source, { recursive: true })
    .map((rel) => String(rel).split(path.sep).join('/'))
    .filter((rel) => rel.endsWith('.md'))
    .sort()
    .map((rel) => {
      const out = path.join(dest, `${rel.replace(/\.md$/, '').replaceAll('/', '-')}.mdc`);
      writeFileSync(out, toMdc(readFileSync(path.join(source, rel), 'utf8')));
      return out;
    });
}
