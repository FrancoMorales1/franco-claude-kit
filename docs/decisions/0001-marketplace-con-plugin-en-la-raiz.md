# 0001. Marketplace privado con el plugin en la raíz y reglas copiadas a cada proyecto

- Fecha: 2026-12-12 03:42 -0300
- Estado: aceptada
- Ticket: —

## Contexto

El setup de proyectos vivía como skill de usuario (`~/.claude/skills/project-setup`): no tenía versión, no se podía usar desde otra máquina y no había forma de reutilizar agentes y reglas entre proyectos. Se busca un repo privado desde el que cada proyecto importe agentes, reglas y skills al iniciarse.

Restricciones de Claude Code (dic-2026):

- Un plugin puede traer skills, agentes, hooks, servidores MCP y ejecutables (`bin/`), pero no `CLAUDE.md` ni reglas. claude.ai y Cowork no instalan un plugin que tenga `bin/`.
- `.claude/rules/` acepta symlinks e imports, pero si apuntan fuera del proyecto piden aprobación y se rompen en otra máquina o en CI.
- Un marketplace en un repo privado de GitHub funciona con las credenciales de git de la máquina.

## Decisión

- El repo es un marketplace (`.claude-plugin/marketplace.json`) con un único plugin, `agents-library`, en la raíz (`source: "./"`): `skills/`, `agents/` y `rules/` quedan arriba de todo.
- Las reglas se **copian** a `.claude/rules/agents-library/<set>/` con el CLI de reglas (`src/cli.mjs`, sin `bin/` para que el plugin también se pueda instalar en claude.ai y Cowork), se commitean con el proyecto y se sincronizan con un lock (`.claude/agents-library.json`) que guarda el hash de cada archivo tal como se copió: así `update` trae lo nuevo sin pisar lo que se editó en el proyecto.
- Los hooks de protección (`protect-tests`, `guard-bash`) se siguen copiando al proyecto, para que valgan aunque el plugin no esté instalado.
- Rama por defecto `main` (la que clona el marketplace) y versión explícita en `plugin.json`, subida en cada release.

## Alternativas consideradas

- Un plugin por área (`core`, `next-nest`) desde el principio: el setup necesita los templates de los dos y un plugin no puede leer archivos de otro. Se agregan plugins por stack cuando haya agentes o skills que no convenga cargar en todos los proyectos.
- Reglas como skills: se cargan bajo demanda según la descripción, y TDD o los permisos sobre tests tienen que estar siempre activos.
- Reglas por symlink o `@import` a la carpeta del plugin: piden aprobación, dependen de la ruta de la caché del plugin y no existen en CI ni en otra máquina.
- Reglas a nivel usuario (`~/.claude/rules/`): aplicarían a todos los proyectos sin poder elegir sets ni versionarlas con cada proyecto.

## Consecuencias

- Una actualización llega a los proyectos en dos pasos: `claude plugin update` (skills, agentes, CLI) y `/agents-library:rules update` en cada proyecto (reglas).
- Cada cambio que se libera necesita subir la versión: el CI de los PRs a `main` lo verifica.
- El skill viejo de `~/.claude/skills/project-setup` se borra para no tener dos versiones.
