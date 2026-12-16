// Chequeos de estructura de la librería: lo que `claude plugin validate` no revisa.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter } from '../src/frontmatter.mjs';
import { RULES_DIR } from '../src/rules.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(read(rel));
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
// Límite de Claude Code para description + when_to_use de un skill.
const DESCRIPTION_MAX = 1536;
// Campos que Claude Code ignora en agentes de plugins (van como hooks/MCP del plugin).
const IGNORED_AGENT_FIELDS = ['permissionMode', 'hooks', 'mcpServers', 'initialPrompt'];

/** Archivos (rutas relativas a ROOT, con /) bajo un directorio, recursivo. */
function filesUnder(rel) {
  const dir = path.join(ROOT, rel);
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true })
    .map((p) => `${rel}/${String(p).split(path.sep).join('/')}`)
    .filter((p) => statSync(path.join(ROOT, p)).isFile())
    .sort();
}

/** Expande un nivel de llaves: a/{b,c}/d → [a/b/d, a/c/d]. */
function expandBraces(ref) {
  const match = /\{([^}]+)\}/.exec(ref);
  if (!match) return [ref];
  return match[1].split(',').flatMap((part) => expandBraces(ref.replace(match[0], part.trim())));
}

const plugin = readJson('.claude-plugin/plugin.json');
const marketplace = readJson('.claude-plugin/marketplace.json');
const PLUGIN_ID = `${plugin.name}@${marketplace.name}`;

describe('manifiestos', () => {
  it('el marketplace publica el plugin de la raíz con el mismo nombre', () => {
    const entry = marketplace.plugins.find((p) => p.name === plugin.name);

    assert.ok(entry, `marketplace.json no lista a ${plugin.name}`);
    assert.equal(entry.source, './');
    // La versión vive solo en plugin.json: si está en los dos, gana plugin.json sin avisar.
    assert.equal(entry.version, undefined);
  });

  it('la versión es semver y tiene entrada en el CHANGELOG', () => {
    assert.match(plugin.version, /^\d+\.\d+\.\d+$/);
    assert.match(
      read('CHANGELOG.md'),
      new RegExp(`^## ${plugin.version.replaceAll('.', '\\.')}\\b`, 'm'),
    );
  });
});

describe('skills', () => {
  const skills = readdirSync(path.join(ROOT, 'skills'));

  skills.forEach((dir) => {
    it(`${dir}: frontmatter válido y SKILL.md de menos de 500 líneas`, () => {
      const text = read(`skills/${dir}/SKILL.md`);
      const { data } = parseFrontmatter(text);

      assert.match(dir, KEBAB);
      assert.equal(data?.name, dir);
      assert.ok(data.description?.length > 50, 'description vacía o muy corta');
      assert.ok(
        data.description.length + (data.when_to_use?.length ?? 0) <= DESCRIPTION_MAX,
        `description supera ${DESCRIPTION_MAX} caracteres`,
      );
      assert.ok(text.split('\n').length <= 500, 'SKILL.md supera 500 líneas');
    });
  });
});

describe('agentes', () => {
  filesUnder('agents')
    .filter((file) => file.endsWith('.md'))
    .forEach((file) => {
      it(`${file}: name y description, sin campos que los plugins ignoran`, () => {
        const { data } = parseFrontmatter(read(file));

        assert.ok(data, 'sin frontmatter');
        assert.match(data.name ?? '', KEBAB);
        assert.ok(data.description?.length > 20, 'description vacía o muy corta');
        const ignored = IGNORED_AGENT_FIELDS.filter((field) => field in data);
        assert.deepEqual(ignored, [], `Claude Code ignora ${ignored.join(', ')} en plugins`);
      });
    });
});

describe('reglas', () => {
  const files = filesUnder('rules');

  it('hay al menos un set con reglas', () => {
    assert.ok(files.length > 0);
  });

  files.forEach((file) => {
    it(`${file}: está en un set, es Markdown con título y solo usa paths`, () => {
      const [, set, ...rest] = file.split('/');

      assert.ok(rest.length > 0, 'las reglas van dentro de rules/<set>/');
      assert.match(set, KEBAB);
      assert.ok(file.endsWith('.md'), 'Claude Code solo carga .md: no dejar otros archivos');
      // Todo .md bajo .claude/rules se carga como regla: un README también.
      assert.notEqual(path.basename(file).toLowerCase(), 'readme.md');

      const { data, body } = parseFrontmatter(read(file));
      assert.match(body.trimStart(), /^# \S/, 'falta el título (# ...)');
      if (data) {
        assert.deepEqual(Object.keys(data), ['paths'], '`paths` es el único campo que se lee');
        assert.ok(Array.isArray(data.paths) && data.paths.length > 0, '`paths` como lista');
        data.paths.forEach((glob) => assert.ok(glob.trim(), 'glob vacío en paths'));
      }
    });
  });
});

describe('project-setup', () => {
  const SKILL = 'skills/project-setup';
  const docs = [`${SKILL}/SKILL.md`, ...filesUnder(`${SKILL}/reference`)];

  it('todo templates/... que nombran los docs existe', () => {
    const missing = docs.flatMap((doc) =>
      [...read(doc).matchAll(/templates\/[\w.{},/-]*[\w}/]/g)]
        .flatMap(([ref]) => expandBraces(ref))
        .filter((ref) => !existsSync(path.join(ROOT, SKILL, ref)))
        .map((ref) => `${doc}: ${ref}`),
    );

    assert.deepEqual(missing, []);
  });

  it('las reglas que se nombran en skills y templates existen en rules/', () => {
    const pattern = new RegExp(`${RULES_DIR.replaceAll('.', '\\.')}/([\\w/-]+\\.md)`, 'g');
    const missing = filesUnder('skills').flatMap((file) =>
      [...read(file).matchAll(pattern)]
        .map(([, rule]) => rule)
        .filter((rule) => !existsSync(path.join(ROOT, 'rules', rule)))
        .map((rule) => `${file}: ${rule}`),
    );

    assert.deepEqual(missing, []);
  });

  it('el settings.json del template habilita este plugin y sus hooks existen', () => {
    const settings = readJson(`${SKILL}/templates/base/.claude/settings.json`);

    assert.equal(settings.enabledPlugins?.[PLUGIN_ID], true);
    const source = settings.extraKnownMarketplaces?.[marketplace.name]?.source;
    assert.deepEqual(source, {
      source: 'github',
      repo: plugin.repository.replace('https://github.com/', ''),
    });
    const hooks = Object.values(settings.hooks)
      .flat()
      .flatMap((group) => group.hooks.map((h) => h.command));
    hooks.forEach((command) => {
      const [, rel] = /\$CLAUDE_PROJECT_DIR\/(\S+?)\\?"/.exec(command) ?? [];
      assert.ok(rel && existsSync(path.join(ROOT, SKILL, 'templates/base', rel)), command);
    });
  });

  it('los bloques JSON de los docs no tienen comas finales (se copian a package.json)', () => {
    // Prettier con trailingComma "all" las agrega en bloques jsonc si formatea código embebido.
    const offenders = docs.flatMap((doc) =>
      [...read(doc).matchAll(/```jsonc?\n([\s\S]*?)```/g)]
        .filter(([, code]) => /,\s*\n\s*[}\]]/.test(code))
        .map(([, code]) => `${doc}: ${code.split('\n')[1]}...`),
    );

    assert.deepEqual(offenders, []);
  });

  it('el .prettierignore del template excluye las reglas importadas', () => {
    // Si Prettier las reformateara, el lock las vería como editadas en el proyecto.
    const ignored = read(`${SKILL}/templates/base/.prettierignore`).split('\n');

    assert.ok(ignored.includes(RULES_DIR), `.prettierignore sin ${RULES_DIR}`);
  });
});
