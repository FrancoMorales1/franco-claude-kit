"""Hooks de la plantilla de proyecto: verify (Stop) y format (PostToolUse)."""

import tempfile
import unittest
from pathlib import Path

from helpers import ROOT, run, run_hook

HOOKS = ROOT / "templates" / "project" / ".claude" / "hooks"
VERIFY = HOOKS / "verify.py"
FORMAT = HOOKS / "format.py"


def git_repo(tmp):
    run(["git", "init", "-q"], cwd=tmp)
    run(["git", "-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "--allow-empty", "-m", "init"], cwd=tmp)


class VerifyHookTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        git_repo(self.tmp)

    def stop(self, *, active=False, cmd="true"):
        env = {"KIT_VERIFY_CMD": cmd, "CLAUDE_PROJECT_DIR": self.tmp}
        return run_hook(VERIFY, {"stop_hook_active": active}, env=env, cwd=self.tmp)

    def dirty(self):
        Path(self.tmp, "a.txt").write_text("x")

    def test_skips_when_no_changes(self):
        self.assertEqual(self.stop(cmd="false").returncode, 0)

    def test_passes_when_verify_passes(self):
        self.dirty()
        self.assertEqual(self.stop(cmd="true").returncode, 0)

    def test_blocks_stop_when_verify_fails(self):
        self.dirty()
        result = self.stop(cmd="echo boom >&2; false")
        self.assertEqual(result.returncode, 2)
        self.assertIn("boom", result.stderr)

    def test_does_not_loop_forever(self):
        self.dirty()
        self.assertEqual(self.stop(active=True, cmd="false").returncode, 0)

    def test_without_command_does_nothing(self):
        self.dirty()
        env = {"KIT_VERIFY_CMD": "", "CLAUDE_PROJECT_DIR": self.tmp}
        self.assertEqual(run_hook(VERIFY, {}, env=env, cwd=self.tmp).returncode, 0)


class FormatHookTest(unittest.TestCase):
    def test_never_fails_for_unknown_extensions(self):
        payload = {"tool_name": "Write", "tool_input": {"file_path": "/tmp/nada.xyz"}}
        self.assertEqual(run_hook(FORMAT, payload).returncode, 0)

    def test_never_fails_without_file(self):
        self.assertEqual(run_hook(FORMAT, {"tool_name": "Write", "tool_input": {}}).returncode, 0)


if __name__ == "__main__":
    unittest.main()
