#!/usr/bin/env python3
"""Hook Stop: no deja terminar el turno si la verificación rápida falla.

Corre KIT_VERIFY_CMD (definido en .claude/settings.json → "env") solo si hay cambios
sin commitear. Si falla, sale con 2 y el agente recibe el error para corregirlo.
Con stop_hook_active (ya se reintentó una vez) deja terminar para no entrar en bucle.
"""

import json
import os
import subprocess
import sys

TAIL_LINES = 80


def has_changes(cwd: str) -> bool:
    result = subprocess.run(["git", "status", "--porcelain"], cwd=cwd, capture_output=True, text=True)
    return result.returncode == 0 and bool(result.stdout.strip())


def main() -> int:
    try:
        payload = json.load(sys.stdin)
    except Exception:  # noqa: BLE001
        payload = {}
    command = os.environ.get("KIT_VERIFY_CMD", "").strip()
    project = os.environ.get("CLAUDE_PROJECT_DIR") or os.getcwd()
    if payload.get("stop_hook_active") or not command or not has_changes(project):
        return 0
    result = subprocess.run(command, shell=True, cwd=project, capture_output=True, text=True)
    if result.returncode == 0:
        return 0
    output = (result.stdout + result.stderr).strip().splitlines()[-TAIL_LINES:]
    print(f"La verificación ({command}) falló. Corregí antes de terminar:\n" + "\n".join(output), file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main())
