#!/usr/bin/env python3
"""Hook PreToolUse del kit: bloquea secretos y operaciones de git peligrosas.

Claude Code le pasa por stdin {"tool_name": ..., "tool_input": {...}}.
Salida 2 = bloquear (el motivo va por stderr y Claude lo lee). Salida 0 = permitir.
Ante cualquier entrada rara, permite: el hook nunca debe romper la sesión.
"""

import json
import re
import shlex
import sys
from pathlib import PurePath

SAFE_ENV_SUFFIXES = {"example", "sample", "template", "dist"}
SECRET_NAMES = {"secrets.env", ".git-credentials", ".netrc", ".pgpass", "credentials.json"}
SECRET_PREFIXES = ("id_rsa", "id_ed25519", "id_ecdsa")
SECRET_SUFFIXES = (".pem", ".key", ".p12", ".pfx")


def is_secret(path: str) -> bool:
    name = PurePath(path.strip("'\"")).name
    if name == ".env":
        return True
    if name.startswith(".env."):
        return not SAFE_ENV_SUFFIXES.intersection(name.split(".")[2:])
    if name in SECRET_NAMES or name.startswith(SECRET_PREFIXES):
        return not name.endswith(".pub")
    return name.endswith(SECRET_SUFFIXES)


def tokens(command: str) -> list[str]:
    try:
        return shlex.split(command)
    except ValueError:
        return command.split()


def git_problem(command: str) -> str | None:
    for segment in re.split(r"&&|\|\||;|\|", command):
        words = tokens(segment)
        if len(words) < 2 or words[0] != "git":
            continue
        if words[1] == "push":
            if "--force" in words or "-f" in words or any(w.startswith("+") for w in words[2:]):
                return "git push --force está prohibido; usá --force-with-lease y pedí OK al humano"
        if "--no-verify" in words:
            return "saltear hooks con --no-verify está prohibido; arreglá lo que falla"
    return None


def check(tool: str, args: dict) -> str | None:
    if tool in {"Read", "Edit", "Write", "MultiEdit", "NotebookEdit"}:
        path = args.get("file_path") or args.get("notebook_path") or ""
        if path and is_secret(path):
            return f"{path} parece un archivo secreto; no se lee ni se edita desde el agente"
    if tool == "Bash":
        command = args.get("command", "")
        for word in tokens(command):
            for piece in re.split(r"[<>=]", word):
                if piece and is_secret(piece):
                    return f"el comando toca un archivo secreto ({piece})"
        return git_problem(command)
    return None


def main() -> int:
    try:
        payload = json.load(sys.stdin)
        problem = check(payload.get("tool_name", ""), payload.get("tool_input") or {})
    except Exception:  # noqa: BLE001 - un hook roto no debe frenar la sesión
        return 0
    if problem:
        print(f"[franco-kit guard] bloqueado: {problem}.", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
