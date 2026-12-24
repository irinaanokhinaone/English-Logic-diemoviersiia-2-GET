"""Run using: python -m unittest discover -s server -p 'test_*.py'."""
import unittest
from unittest.mock import patch
import json
import io
import os
from lapish_service import validate, context, ask_model, CourseLines

class ServiceTests(unittest.TestCase):
    def setUp(self):
        self.catalog=[{"cards":[["I am","я"],["happy","счастлив"]]},
                      {"cards":[["was","был"]]}]
    def test_completed_vocabulary(self):
        self.assertIn("I am",context(self.catalog,1))
        self.assertNotIn("was",context(self.catalog,1))
    def test_english_only(self):
        self.assertEqual(validate({"mode":"chat","text":"Привет","level":1}),{"rejected":True})
        self.assertIsNone(validate({"mode":"say","text":"Привет","level":1}))
    def test_invalid_level(self):
        with self.assertRaises(ValueError):
            validate({"mode":"think","text":"I am happy.","level":25})
    def test_course_lines(self):
        parser=CourseLines();parser.feed('<div class="en">I am happy.</div><p>Unmarked text</p>')
        self.assertEqual(parser.lines,["I am happy."])
    def llm_response(self,reply):
        return io.BytesIO(json.dumps({"output":[{"type":"message","content":[
          {"type":"output_text","text":json.dumps({"reply":reply,"spoken":reply,"correction":"","rejected":False})}]}]}).encode())
    @patch.dict(os.environ,{"OPENAI_API_KEY":"test-not-a-real-key","EL_AI_MODEL":"test-model"})
    def test_response_vocabulary_guard(self):
        with patch("urllib.request.urlopen",return_value=self.llm_response("I was happy.")):
            with self.assertRaises(ValueError):
                ask_model({"mode":"chat","level":1,"text":"I am happy."},self.catalog,[[]])
        with patch("urllib.request.urlopen",return_value=self.llm_response("I am happy.")):
            result=ask_model({"mode":"chat","level":1,"text":"I am happy."},self.catalog,[[]])
            self.assertEqual(result["reply"],"I am happy.")

if __name__=="__main__":unittest.main()
