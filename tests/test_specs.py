"""Checks that the documents in dev/ stay consistent."""
from pathlib import Path
import re
import unittest

DEV = Path(__file__).resolve().parents[1] / "dev"
SPECS = sorted(p for p in (DEV / "specs").iterdir() if p.is_dir())
ID = re.compile(r"^- \*\*([A-Z]{2,4}-\d{2})\*\*", re.M)
CODE = re.compile(r"```.*?```|`[^`\n]+`", re.S)
LINK = re.compile(r"\]\(([^)#\s]+)[^)]*\)")


def read(path):
    return path.read_text(encoding="utf8")


class SpecTests(unittest.TestCase):
    def test_specs_exist(self):
        self.assertTrue(SPECS)

    def test_status_is_declared(self):
        for spec in SPECS:
            with self.subTest(spec=spec.name):
                self.assertRegex(read(spec / "requirements.md"), r"(?m)^(Accepted|Draft)\b")

    def test_accepted_requirements_have_acceptance_examples(self):
        for spec in SPECS:
            with self.subTest(spec=spec.name):
                text = read(spec / "requirements.md")
                required = ID.findall(text)
                # A freshly generated draft may have no IDs yet.
                if re.search(r"(?m)^Accepted\b", text):
                    self.assertTrue(required)
                self.assertEqual(required, ID.findall(read(spec / "acceptance.md")))

    def test_requirement_ids_are_unique(self):
        ids = [i for spec in SPECS for i in ID.findall(read(spec / "requirements.md"))]
        self.assertEqual(len(ids), len(set(ids)))

    def test_relative_links_resolve(self):
        for path in DEV.rglob("*.md"):
            for link in LINK.findall(CODE.sub("", read(path))):
                if "://" not in link:
                    with self.subTest(file=str(path.relative_to(DEV)), link=link):
                        self.assertTrue((path.parent / link).exists())


if __name__ == "__main__":
    unittest.main()
