import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

/** Crea un directorio temporal que se borra al terminar el test. */
export function tempDir(t, prefix = 'franco-kit-') {
  const dir = mkdtempSync(path.join(tmpdir(), prefix));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** Escribe archivos { 'ruta/relativa': 'contenido' } dentro de root. */
export function writeFiles(root, files) {
  Object.entries(files).forEach(([rel, content]) => {
    const file = path.join(root, rel);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, content);
  });
}

export const read = (root, rel) => readFileSync(path.join(root, rel), 'utf8');

/** Librería falsa con la misma forma que franco-kit: plugin.json + rules/<set>/*.md. */
export function fakeLibrary(t, { version = '1.0.0', rules = {} } = {}) {
  const root = tempDir(t, 'library-');
  writeFiles(root, {
    '.claude-plugin/plugin.json': `${JSON.stringify({ name: 'franco-kit', version })}\n`,
    ...Object.fromEntries(Object.entries(rules).map(([rel, body]) => [`rules/${rel}`, body])),
  });
  return root;
}

/** Cambia la versión de la librería falsa (simula un release nuevo). */
export function bumpLibrary(root, version) {
  writeFiles(root, {
    '.claude-plugin/plugin.json': `${JSON.stringify({ name: 'franco-kit', version })}\n`,
  });
}
