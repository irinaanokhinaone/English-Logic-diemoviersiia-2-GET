import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from curriculum import check_course, check_lesson, syllabus, validate


class Guard(unittest.TestCase):
    def test_published(self):
        check_course(Path("."))

    def test_unlearned(self):
        vocabulary = syllabus(Path("."),15)
        for line in ("A girl comes in.", "comes in", "He isn’t happy.", "He isn't happy.",
                     "I is happy.", "Look after the cat!", "Look at home!"):
            with self.subTest(line=line), self.assertRaises(ValueError):
                validate(line, "test", 15, vocabulary)

    def test_future_lesson(self):
        with TemporaryDirectory() as d:
            folder = Path(d)
            page = folder/"index.html"
            sample = """<script type="application/json" id="english">{"lines":["Hello!"]}</script>
<script>JSON.parse(document.getElementById('english').textContent)</script>"""
            page.write_text(sample)
            check_lesson(folder,16,syllabus(Path("."),15))
            for bad in ("", sample.replace("Hello!", "Comes in!"), sample+"<p>He isn't happy.</p>"):
                page.write_text(bad)
                with self.assertRaises(ValueError):
                    check_lesson(folder,16,syllabus(Path("."),15))


if __name__ == "__main__":
    unittest.main()
