// Parser mínimo del frontmatter YAML que usan skills, agentes y reglas:
// claves con valor escalar en una línea y listas con "- item". Nada de mapas anidados.

const unquote = (value) => value.trim().replace(/^(['"])(.*)\1$/, '$2');

/**
 * Devuelve { data, body }. data es null si el archivo no tiene frontmatter.
 * Lanza un error si el frontmatter tiene una línea que no entiende.
 */
export function parseFrontmatter(text) {
  const normalized = text.replace(/\r\n/g, '\n');
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(normalized);
  if (!match) return { data: null, body: normalized };

  const data = {};
  let listKey = null;
  match[1].split('\n').forEach((line, index) => {
    if (!line.trim() || line.trim().startsWith('#')) return;
    const item = /^\s+-\s+(.*)$/.exec(line);
    if (item && listKey) {
      data[listKey].push(unquote(item[1]));
      return;
    }
    const pair = /^([\w-]+):(?:\s+(.*))?$/.exec(line);
    if (!pair) throw new Error(`Frontmatter inválido en la línea ${index + 2}: "${line}"`);
    const [, key, value] = pair;
    if (value === undefined || value.trim() === '') {
      data[key] = [];
      listKey = key;
    } else {
      data[key] = unquote(value);
      listKey = null;
    }
  });
  return { data, body: normalized.slice(match[0].length) };
}
