---
name: rules
description: Importa, revisa o actualiza en el proyecto actual las reglas de trabajo de franco-kit (TDD, permisos sobre tests, flujo de worktrees, formatos de git, bitácora, tickets, y las del preset Next.js + NestJS). Quedan en .claude/rules/franco-kit/ con un lock que detecta las editadas en el proyecto. Usar cuando el usuario pide agregar las reglas de la librería a un proyecto, ver si están al día, traer la última versión o sacar un set.
argument-hint: '[status | list | add <set...> | update [archivo...] | remove <set...>]'
---

# Reglas de franco-kit

CLI (opera sobre el directorio actual; `--dir <ruta>` para otro proyecto):

```bash
node "${CLAUDE_PLUGIN_ROOT}/src/cli.mjs" rules <comando>
```

Pedido del usuario: `$ARGUMENTS` (vacío = `status`).

## Pasos

1. Correr `rules status` y mostrar el resultado. Si el proyecto no tiene reglas, mostrar `rules list` y preguntar qué sets agregar (`core` va siempre; `next-nest` solo en monorepos de ese preset).
2. Según el pedido:
   - **add `<set...>`**: correr `rules add`. Si algo sale como `salteada`, hay un archivo propio con el mismo nombre: mostrar el diff contra `${CLAUDE_PLUGIN_ROOT}/rules/<archivo>` y pisarlo solo con un sí (`rules add <set> --force`).
   - **update**: correr `rules update`. Para cada regla `modificada` o `eliminada (editada)`, mostrar el diff entre la del proyecto (`.claude/rules/franco-kit/<archivo>`) y la de la librería, y preguntar:
     - pisarla con la de la librería: `rules update <archivo> --force`;
     - conservar la edición: si es una mejora general, proponer llevarla a franco-kit (PR a `development` del repo `FrancoMorales1/franco-claude-kit`); si es propia del proyecto, moverla a `.claude/rules/<nombre>.md` y después pisar la importada.
   - **remove `<set...>`**: confirmar antes, después `rules remove`.
3. Mostrar `rules status` final.

## Después

- Los cambios en `.claude/rules/franco-kit/` y `.claude/franco-kit.json` se commitean siguiendo el flujo del proyecto (branch de trabajo, nunca directo en `main` o `development`), con un mensaje como `chore(rules): actualiza reglas de franco-kit a <versión>`.
- No editar a mano las reglas importadas ni el lock. Una regla nueva para todos los proyectos se crea en franco-kit; una regla solo de este proyecto va en `.claude/rules/` fuera de `franco-kit/`.
- Las reglas se cargan al iniciar la sesión: avisar que abra una sesión nueva para que tomen efecto.
