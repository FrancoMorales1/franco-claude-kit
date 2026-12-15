#!/usr/bin/env python3
"""Hook PostToolUse: formatea y lintea el archivo que el agente acaba de tocar.

Usa solo herramientas que el proyecto ya tiene instaladas (ruff vía uv, prettier/eslint
en node_modules). Si el linter deja errores, sale con 2 para que el agente los vea.
Nunca falla por falta de herramientas: en ese caso no hace nada.
"""

import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

TAIL_LINES = 40
JS_EXT = {".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"}
PRETTIER_EXT = JS_EXT | {".json", ".css", ".scss", ".md", ".mdx", ".yaml", ".yml", ".html"}


def run(args: list[str], cwd: Path) -> subprocess.CompletedProcess:
    return subprocess.run(args, cwd=cwd, capture_output=True, text=True)


def python_steps(file: Path, root: Path) -> list[tuple[list[str], bool]]:
    if not (root / "pyproject.toml").exists() or not shutil.which("uv"):
        return []
    return [
        (["uv", "run", "--quiet", "ruff", "format", str(file)], False),
        (["uv", "run", "--quiet", "ruff", "check", "--fix", str(file)], True),
    ]


def node_steps(file: Path, root: Path) -> list[tuple[list[str], bool]]:
    bin_dir = root / "node_modules" / ".bin"
    steps = []
    if file.suffix in PRETTIER_EXT and (bin_dir / "prettier").exists():
        steps.append(([str(bin_dir / "prettier"), "--write", str(file)], False))
    if file.suffix in JS_EXT and (bin_dir / "eslint").exists():
        steps.append(([str(bin_dir / "eslint"), "--fix", str(file)], True))
    return steps


def main() -> int:
    try:
        payload = json.load(sys.stdin)
        file = Path(payload["tool_input"]["file_path"])
    except Exception:  # noqa: BLE001
        return 0
    if not file.exists():
        return 0
    root = Path(os.environ.get("CLAUDE_PROJECT_DIR") or os.getcwd())
    steps = python_steps(file, root) if file.suffix == ".py" else node_steps(file, root)
    problems = []
    for args, report in steps:
        result = run(args, root)
        if report and result.returncode != 0:
            problems.extend((result.stdout + result.stderr).strip().splitlines())
    if problems:
        print(f"Lint de {file.name} con errores:\n" + "\n".join(problems[-TAIL_LINES:]), file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
