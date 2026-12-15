import unittest

from helpers import ROOT, run_hook

GUARD = ROOT / "hooks" / "guard.py"
BLOCK = 2


def read(path):
    return {"tool_name": "Read", "tool_input": {"file_path": path}}


def bash(command):
    return {"tool_name": "Bash", "tool_input": {"command": command}}


class SecretFilesTest(unittest.TestCase):
    def test_blocks_reading_dotenv(self):
        result = run_hook(GUARD, read("/repo/.env"))
        self.assertEqual(result.returncode, BLOCK)
        self.assertIn("secreto", result.stderr)

    def test_blocks_env_variants_and_keys(self):
        for path in ["/repo/.env.local", "/repo/.env.production", "/k/id_rsa", "/k/server.pem",
                     "/home/u/.config/app/secrets.env", "/home/u/.git-credentials"]:
            with self.subTest(path=path):
                self.assertEqual(run_hook(GUARD, read(path)).returncode, BLOCK)

    def test_allows_example_env_files(self):
        for path in ["/repo/.env.example", "/repo/.env.sample", "/repo/.env.template"]:
            with self.subTest(path=path):
                self.assertEqual(run_hook(GUARD, read(path)).returncode, 0)

    def test_allows_normal_files(self):
        self.assertEqual(run_hook(GUARD, read("/repo/src/env.ts")).returncode, 0)

    def test_blocks_writing_dotenv(self):
        payload = {"tool_name": "Write", "tool_input": {"file_path": "/repo/.env", "content": "X=1"}}
        self.assertEqual(run_hook(GUARD, payload).returncode, BLOCK)

    def test_blocks_bash_reading_dotenv(self):
        self.assertEqual(run_hook(GUARD, bash("cat .env")).returncode, BLOCK)
        self.assertEqual(run_hook(GUARD, bash("grep KEY ./config/.env.local")).returncode, BLOCK)

    def test_allows_bash_with_example_env(self):
        self.assertEqual(run_hook(GUARD, bash("cp .env.example .env.example.bak")).returncode, 0)


class GitSafetyTest(unittest.TestCase):
    def test_blocks_force_push(self):
        for command in ["git push --force", "git push -f origin main", "git push origin +main"]:
            with self.subTest(command=command):
                self.assertEqual(run_hook(GUARD, bash(command)).returncode, BLOCK)

    def test_allows_force_with_lease(self):
        self.assertEqual(run_hook(GUARD, bash("git push --force-with-lease")).returncode, 0)

    def test_blocks_skipping_hooks(self):
        self.assertEqual(run_hook(GUARD, bash("git commit --no-verify -m x")).returncode, BLOCK)

    def test_allows_regular_git(self):
        self.assertEqual(run_hook(GUARD, bash("git push -u origin feat/x")).returncode, 0)


class RobustnessTest(unittest.TestCase):
    def test_ignores_unknown_tools(self):
        self.assertEqual(run_hook(GUARD, {"tool_name": "WebSearch", "tool_input": {}}).returncode, 0)

    def test_does_not_crash_on_garbage(self):
        from helpers import run
        import sys
        result = run([sys.executable, "-I", str(GUARD)], stdin="no es json")
        self.assertEqual(result.returncode, 0)


if __name__ == "__main__":
    unittest.main()
