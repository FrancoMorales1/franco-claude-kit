"""Utilidades compartidas por los tests del kit (solo stdlib)."""

import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def run(args, *, stdin=None, env=None, cwd=None):
    """Corre un comando y devuelve el CompletedProcess (sin lanzar si falla)."""
    full_env = {**os.environ, **(env or {})}
    return subprocess.run(
        args,
        input=stdin,
        env=full_env,
        cwd=cwd,
        capture_output=True,
        text=True,
        check=False,
    )


def run_hook(script, payload, *, env=None, cwd=None):
    """Ejecuta un hook pasándole el JSON de Claude Code por stdin."""
    return run([sys.executable, "-I", str(script)], stdin=json.dumps(payload), env=env, cwd=cwd)


def run_bin(name, *args, env=None, cwd=None):
    return run([sys.executable, "-I", str(ROOT / "bin" / name), *args], env=env, cwd=cwd)
