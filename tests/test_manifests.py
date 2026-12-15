"""Coherencia del kit: manifiestos válidos, skills bien formadas, hooks que apuntan a archivos reales."""

import json
import re
import unittest

from helpers import ROOT

FRONTMATTER = re.compile(r"^---\n(.*?)\n---\n", re.S)


def frontmatter(path):
    match = FRONTMATTER.match(path.read_text())
    if not match:
        return {}
    data = {}
    for line in match.group(1).splitlines():
        if ":" in line and not line.startswith(" "):
            key, value = line.split(":", 1)
            data[key.strip()] = value.strip()
    return data


class ManifestTest(unittest.TestCase):
    def test_plugin_and_marketplace_are_valid_json(self):
        plugin = json.loads((ROOT / ".claude-plugin" / "plugin.json").read_text())
        market = json.loads((ROOT / ".claude-plugin" / "marketplace.json").read_text())
        self.assertEqual(plugin["name"], "franco-kit")
        self.assertEqual(market["name"], "franco-kit")
        self.assertIn("franco-kit", [p["name"] for p in market["plugins"]])

    def test_every_json_file_parses(self):
        for path in ROOT.rglob("*.json"):
            if ".git" in path.parts:
                continue
            with self.subTest(path=path.relative_to(ROOT)):
                json.loads(path.read_text())


class SkillsTest(unittest.TestCase):
    def test_every_skill_has_name_and_description(self):
        skills = sorted((ROOT / "skills").iterdir())
        self.assertTrue(skills)
        for skill in skills:
            with self.subTest(skill=skill.name):
                meta = frontmatter(skill / "SKILL.md")
                self.assertEqual(meta.get("name"), skill.name)
                self.assertGreater(len(meta.get("description", "")), 40)

    def test_every_agent_has_frontmatter(self):
        for agent in (ROOT / "agents").glob("*.md"):
            with self.subTest(agent=agent.name):
                meta = frontmatter(agent)
                self.assertEqual(meta.get("name"), agent.stem)
                self.assertTrue(meta.get("description"))

    def test_rules_declare_paths(self):
        for rules_dir in [ROOT / "global" / "rules", ROOT / "templates" / "project" / ".claude" / "rules"]:
            for rule in rules_dir.glob("*.md"):
                with self.subTest(rule=str(rule.relative_to(ROOT))):
                    self.assertIn("paths:", rule.read_text().split("---")[1])


class HooksTest(unittest.TestCase):
    def scripts_in(self, settings_path, root):
        hooks = json.loads(settings_path.read_text())["hooks"]
        for groups in hooks.values():
            for group in groups:
                for hook in group["hooks"]:
                    command = hook["command"]
                    for token in re.findall(r"[\w${}./-]+\.py", command):
                        rel = token.split("}/", 1)[-1].lstrip("/")
                        yield root / rel

    def test_plugin_hooks_exist(self):
        for script in self.scripts_in(ROOT / "hooks" / "hooks.json", ROOT):
            with self.subTest(script=script):
                self.assertTrue(script.exists())

    def test_template_hooks_exist(self):
        project = ROOT / "templates" / "project"
        for script in self.scripts_in(project / ".claude" / "settings.json", project):
            with self.subTest(script=script):
                self.assertTrue(script.exists())


if __name__ == "__main__":
    unittest.main()
