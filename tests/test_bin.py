"""Scripts de bin/: kit-init, kit-export y kit-install."""

import tempfile
import unittest
from pathlib import Path

from helpers import ROOT, run_bin


class KitInitTest(unittest.TestCase):
    def test_copies_the_context_architecture(self):
        target = Path(tempfile.mkdtemp())
        result = run_bin("kit-init", str(target))
        self.assertEqual(result.returncode, 0, result.stderr)
        for rel in ["AGENTS.md", "CLAUDE.md", "docs/ARCHITECTURE.md", "docs/specs/_template.md",
                    ".claude/settings.json", ".claude/rules/backend-api.md", ".claude/hooks/verify.py"]:
            with self.subTest(rel=rel):
                self.assertTrue((target / rel).exists())

    def test_never_overwrites_existing_files(self):
        target = Path(tempfile.mkdtemp())
        (target / "AGENTS.md").write_text("mío")
        result = run_bin("kit-init", str(target))
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual((target / "AGENTS.md").read_text(), "mío")
        self.assertIn("AGENTS.md", result.stdout)

    def test_fails_on_missing_target(self):
        self.assertNotEqual(run_bin("kit-init", "/no/existe/xyz").returncode, 0)


class KitExportTest(unittest.TestCase):
    def test_exports_skills_in_open_format(self):
        target = Path(tempfile.mkdtemp())
        result = run_bin("kit-export", "skills", str(target))
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertTrue((target / "tdd-loop" / "SKILL.md").exists())

    def test_builds_one_zip_per_skill_for_claude_ai(self):
        import zipfile
        dest = Path(tempfile.mkdtemp())
        result = run_bin("kit-export", "zips", str(dest))
        self.assertEqual(result.returncode, 0, result.stderr)
        with zipfile.ZipFile(dest / "project-setup.zip") as archive:
            names = archive.namelist()
        self.assertIn("project-setup/SKILL.md", names)
        self.assertIn("project-setup/presets/next-nest.md", names)

    def test_converts_rules_to_cursor_mdc(self):
        repo = Path(tempfile.mkdtemp())
        rules = repo / ".claude" / "rules"
        rules.mkdir(parents=True)
        (rules / "api.md").write_text(
            '---\ndescription: Endpoints\npaths:\n  - "src/api/**"\n  - "**/*.route.ts"\n---\n\nValidá con zod.\n'
        )
        (rules / "global.md").write_text("Siempre aplica.\n")
        result = run_bin("kit-export", "cursor-rules", str(repo))
        self.assertEqual(result.returncode, 0, result.stderr)
        api = (repo / ".cursor" / "rules" / "api.mdc").read_text()
        self.assertIn("globs: src/api/**,**/*.route.ts", api)
        self.assertIn("alwaysApply: false", api)
        self.assertIn("Validá con zod.", api)
        always = (repo / ".cursor" / "rules" / "global.mdc").read_text()
        self.assertIn("alwaysApply: true", always)


class KitInstallTest(unittest.TestCase):
    def test_dry_run_lists_every_step_without_touching_home(self):
        home = Path(tempfile.mkdtemp())
        result = run_bin("kit-install", "--dry-run", env={"HOME": str(home)})
        self.assertEqual(result.returncode, 0, result.stderr)
        for expected in ["franco-kit@franco-kit", "claude-code-setup", "egm@egm", "grill-me",
                         "find-skills", "unslop", "agent-browser"]:
            with self.subTest(expected=expected):
                self.assertIn(expected, result.stdout)
        self.assertFalse((home / ".claude").exists())

    def test_links_global_instructions(self):
        home = Path(tempfile.mkdtemp())
        result = run_bin("kit-install", "--only", "global", env={"HOME": str(home)})
        self.assertEqual(result.returncode, 0, result.stderr)
        link = home / ".claude" / "CLAUDE.md"
        self.assertTrue(link.is_symlink())
        self.assertEqual(link.resolve(), (ROOT / "global" / "CLAUDE.md").resolve())
        self.assertTrue((home / ".claude" / "rules" / "tests.md").is_symlink())

    def test_keeps_an_existing_global_file(self):
        home = Path(tempfile.mkdtemp())
        (home / ".claude").mkdir()
        (home / ".claude" / "CLAUDE.md").write_text("propio")
        result = run_bin("kit-install", "--only", "global", env={"HOME": str(home)})
        self.assertEqual((home / ".claude" / "CLAUDE.md").read_text(), "propio")
        self.assertIn("ya existe", result.stdout)


if __name__ == "__main__":
    unittest.main()
