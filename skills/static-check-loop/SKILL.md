---
name: static-check-loop
description: Bucle de verificación estática (formato, lint, tipos, código muerto) hasta dejar el proyecto limpio. Usar después de cambiar código, antes de commitear o abrir un PR, o cuando un hook de verificación falla.
---

# Bucle de verificación estática

Los hooks del proyecto ya formatean al editar (`PostToolUse`) y corren la verificación rápida al terminar (`Stop`).
Esta skill es el procedimiento cuando algo falla o antes de un PR.

## 1. Encontrar los comandos
En `AGENTS.md` → *Comandos*: verificación rápida (lint + tipos) y completa (CI). Si no existen, proponé estos
y agregalos al proyecto (script `verify`) en vez de correr cosas sueltas:

| Stack | Rápida | Completa |
|---|---|---|
| TS/JS (pnpm) | `pnpm lint && pnpm typecheck` | `pnpm verify` = lint + typecheck + test + build + `knip` |
| Python (uv) | `uv run ruff check . && uv run ruff format --check . && uv run pyright` | rápida + `uv run pytest` + `uv run vulture` (opcional) |
| Go | `go vet ./... && staticcheck ./...` | rápida + `go test ./...` |

## 2. Bucle
1. Corré la verificación rápida.
2. Si falla, agrupá los errores por causa (no por archivo) y arreglá **la causa raíz** de cada grupo, de a uno.
3. Re-corré. Repetí hasta verde.
4. Corré la completa antes de commitear/abrir PR.

## Reglas
- Arreglos reales: tipá bien en vez de `any`/`cast`/`# type: ignore`; resolvé el lint en vez de `eslint-disable`.
  Si una supresión es inevitable, va con comentario de por qué y en la línea exacta, nunca a nivel archivo.
- No cambies la configuración de lint/tipos para que pase (salvo que ese sea el pedido).
- Código muerto que reporte `knip`/`vulture`/el compilador: borralo (con sus tests y docs), no lo silencies.
- **3 vueltas sin reducir errores** → pará y reportá qué queda y por qué.

## Salida
`verify rápida: ok · completa: ok` o la lista de lo que queda con su causa.
