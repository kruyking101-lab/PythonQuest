"""Проверка учебной логики на локальных примерах проекта."""

import json
import runpy
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
run_request = runpy.run_path(str(ROOT / 'class/run.py'))['run_request']


def check(source, expected, extra=()):
    request = {
        'src': source,
        'check': True,
        'cases': [[{}, expected], *extra],
    }
    return json.loads(run_request(json.dumps(request)))


class LessonTests(unittest.TestCase):
    def test_gate(self):
        self.assertTrue(check('print("Пробуждение")', 'Пробуждение')['ok'])

    def test_two_lines(self):
        source = 'print("Ворота")\nprint("Открыты")'
        self.assertTrue(check(source, 'Ворота\nОткрыты')['ok'])

    def test_error_and_retry(self):
        self.assertIn('SyntaxError', check('print(', '')['error'])
        self.assertTrue(check('print("Слышим")', 'Слышим')['ok'])

    def test_stock_solutions(self):
        extra = [[{'grain': 60, 'reserve': 47}, '13'],
                 [{'grain': 52, 'reserve': 52}, '0']]
        prefix = 'grain = 84\nreserve = 54\n'
        for code in ('print(grain - reserve)',
                     'left = grain - reserve\nprint(left)'):
            with self.subTest(code=code):
                self.assertTrue(check(prefix + code, '30', extra)['ok'])
        result = check(prefix + 'print(30)', '30', extra)
        self.assertEqual(result['failed'], 1)

    def test_output_limit(self):
        error = check('print("x" * 13000)', '')['error']
        self.assertIn('Слишком много текста', error)
