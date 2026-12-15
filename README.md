# franco-claude-kit

Kit personal de desarrollo con agentes de código. Reúne en un solo repo versionado:

- **Arquitectura de contexto** para repos de trabajo: invariantes, reglas por ruta, carga semántica, hooks, specs vivas y MCP.
- **Bucles de desarrollo**: TDD, verificación estática y specs vivas.
- **Instrucciones globales** que aplican a todos los proyectos.
- **Skills, subagente y hooks** propios, empaquetados como plugin de Claude Code.
- **Herramientas de terceros** evaluadas, con su instalación: Grill Me, Elephant-Goldfish, Unslop, find-skills,
  agent-browser, Claude Code Setup, Context7, Ponytail y Caveman.

Todo está en formatos abiertos (`AGENTS.md`, `SKILL.md`, markdown, scripts Python sin dependencias), así que también
sirve para **Cursor, Codex** u otros agentes ([docs/other-agents.md](docs/other-agents.md)).

---

## Qué incluye

```
franco-claude-kit/
├── .claude-plugin/          plugin "franco-kit" + marketplace (instalable con /plugin)
├── global/                  instrucciones para TODOS los proyectos
│   ├── CLAUDE.md            invariantes: TDD, KISS, errores, "terminado", prohibiciones
│   └── rules/tests.md       regla global por ruta para archivos de test
├── skills/                  skills propias (formato abierto SKILL.md)
│   ├── tdd-loop/            bucle rojo → verde → refactor desde criterios de aceptación
│   ├── static-check-loop/   bucle de lint + tipos + código muerto hasta verde
│   ├── spec-loop/           specs vivas en docs/specs (crear, mantener, cerrar)
│   ├── context-architecture/ arma la arquitectura de contexto de un repo desde la plantilla
│   ├── project-setup/       base de calidad + presets next-nest y python-uv
│   └── ui-verify/           verificación de UI en navegador con agent-browser
├── agents/goldfish-reviewer.md  revisor sin contexto (solo diff + spec)
├── hooks/                   guard de secretos, push --force y --no-verify (en todos los proyectos)
├── templates/project/       ARQUITECTURA DE CONTEXTO para repos de trabajo (se copia con kit-init)
│   ├── AGENTS.md · CLAUDE.md
│   ├── docs/ARCHITECTURE.md · docs/specs/ · docs/decisions/
│   ├── .claude/rules/       backend-api · database · frontend-ui · tests  (paths: globs)
│   ├── .claude/hooks/       format.py (PostToolUse) · verify.py (Stop)
│   ├── .claude/settings.json hooks + KIT_VERIFY_CMD + plugin del kit habilitado
│   └── .mcp.json.example    Postgres de solo lectura
├── bin/
│   ├── kit-install          instala el kit en un dispositivo
│   ├── kit-init             copia la plantilla de contexto a un repo (sin pisar nada)
│   └── kit-export           skills → otros agentes / zips para claude.ai; reglas → Cursor
├── docs/
│   ├── context-architecture.md  el modelo de capas y los bucles, en detalle
│   ├── tools.md                 herramientas de terceros: qué, por qué, cómo, qué se descartó
│   └── other-agents.md          equivalencias para Cursor, Codex y claude.ai
└── tests/                   tests del kit (python3 -m unittest)
```

### Skills propias

| Skill | Cuándo se usa | Invocación en Claude Code |
|---|---|---|
| `tdd-loop` | Implementar una feature, corregir un bug, cambiar comportamiento | `/franco-kit:tdd-loop` o automático |
| `static-check-loop` | Después de cambiar código, antes de commit/PR, cuando falla un hook | `/franco-kit:static-check-loop` |
| `spec-loop` | Empezar, retomar o cerrar una feature no trivial | `/franco-kit:spec-loop` |
| `context-architecture` | Integrar el kit en un repo nuevo o existente | `/franco-kit:context-architecture` |
| `project-setup` | Crear un proyecto nuevo ("el preset") | `/franco-kit:project-setup` |
| `ui-verify` | Verificar cambios de UI en el navegador | `/franco-kit:ui-verify` |

Subagente: `goldfish-reviewer` revisa el diff contra la spec y las reglas, sin el contexto de quien lo escribió.

### Hooks

| Hook | Dónde | Qué hace |
|---|---|---|
| `hooks/guard.py` (PreToolUse) | plugin, todos los repos | Bloquea leer/editar `.env`, claves y credenciales (permite `.env.example`), `git push --force`/`-f`/`+rama` (permite `--force-with-lease`) y `--no-verify`. |
| `format.py` (PostToolUse) | plantilla de proyecto | Formatea y lintea el archivo editado (ruff vía uv, prettier/eslint de `node_modules`). Si quedan errores, el agente los ve. |
| `verify.py` (Stop) | plantilla de proyecto | Si hay cambios, corre `KIT_VERIFY_CMD`. Si falla, el agente no puede terminar hasta corregir (un reintento). |

---

## Instalación

### 1. En tu cuenta de Claude (viaja a todos los dispositivos)
Lo único que sigue a la cuenta son **conectores** y **skills**:

1. **Conectores** (claude.ai → Configuración → Conectores): **GitHub** y **Context7** (conector personalizado con
   `https://mcp.context7.com/mcp`).
2. **Skills**: generá los zips y subilos en claude.ai → Configuración → Capacidades → Skills:
   ```bash
   bin/kit-export zips ./dist
   ```
   Las de terceros que son solo instrucciones (grill-me, unslop, find-skills) también se pueden subir: bajá su
   carpeta, comprimila y subila igual.

### 2. En cada dispositivo (una vez)
Requisitos: `git`, `python3`, Claude Code; `node`/`npx` para skills de terceros y agent-browser.

```bash
git clone https://github.com/FrancoMorales1/franco-claude-kit.git ~/franco-claude-kit
cd ~/franco-claude-kit
bin/kit-install --dry-run        # muestra todo lo que va a hacer
bin/kit-install                  # global + plugins + egm + skills + browser
bin/kit-install --optional       # suma Ponytail y Caveman (leé docs/tools.md antes)
```

Grupos sueltos: `bin/kit-install --only global,plugins`. Para instalar skills de terceros también en Cursor/Codex:
`--skills-agents claude-code,cursor,codex`.

`kit-install` **nunca pisa** un `~/.claude/CLAUDE.md` existente: te avisa para que lo integres a mano.

Sin el script, desde Claude Code:
```
/plugin marketplace add FrancoMorales1/franco-claude-kit
/plugin install franco-kit@franco-kit
```

### 3. En cada repo de trabajo
```bash
~/franco-claude-kit/bin/kit-init /ruta/al/repo
```
Y en una sesión dentro del repo:
> Aplicá la skill `context-architecture` a este repo: completá AGENTS.md, ARCHITECTURE.md, ajustá las reglas por
> ruta al stack real, configurá KIT_VERIFY_CMD y proponelo en un PR.

El `.claude/settings.json` de la plantilla declara el marketplace y habilita `franco-kit`, así que cualquier
dispositivo que abra el repo te ofrece instalar el plugin.

---

## Cómo trabajar con el kit

### Proyecto nuevo
1. `/franco-kit:project-setup` → elegís preset (`next-nest` o `python-uv`) → repo con base de calidad.
2. `/claude-code-setup` (plugin oficial) → recomendaciones de automatización específicas del repo.
3. `/franco-kit:context-architecture` → AGENTS.md, reglas, hooks y specs completos.

### Feature
```
grill-me / egm  →  spec-loop  →  tdd-loop  →  static-check-loop  →  ui-verify  →  goldfish-reviewer  →  PR
```
1. **Aclarar**: `/grill-me` para algo chico o mediano; `/egm:egm-brainstorm` para algo grande o de arquitectura.
2. **Spec**: "creá la spec de X" → `docs/specs/AAAA-MM-DD-x.md` con criterios de aceptación y plan.
3. **TDD**: "implementá CA1 con tdd-loop" → test en rojo por la razón esperada → mínimo código → refactor.
   Los hooks formatean en cada edición y no dejan terminar con la verificación rota.
4. **UI**: "verificá la pantalla con ui-verify".
5. **Revisión**: "revisá con goldfish-reviewer" + `/code-review`.
6. **Cierre**: spec en `done`, ARCHITECTURE/ADR si cambió algo estructural, PR.

### Retomar en otra sesión, agente o dispositivo
"Seguí con la spec `docs/specs/…`": la spec tiene el estado, las tareas marcadas y las decisiones.

### Otras
- Texto para publicar (README, PR, post): `/unslop`.
- ¿Hay una skill para X?: `/find-skills` (después se evalúa y se suma al kit por PR, no se instala directo).
- Docs de una librería: "usá Context7 para ver la API actual de X".

---

## Mantener el kit
- Cambios por PR, con `CHANGELOG.md` actualizado y los tests en verde:
  ```bash
  python3 -m unittest discover -s tests
  claude plugin validate .
  ```
- Para actualizar en un dispositivo: `git pull` (los enlaces de `global/` se actualizan solos) y
  `/plugin marketplace update franco-kit`.
- La skill `project-setup` está **reconstruida** a partir de notas: si tenés el texto original del preset,
  reemplazá `skills/project-setup/` con él.

## Licencia
MIT
