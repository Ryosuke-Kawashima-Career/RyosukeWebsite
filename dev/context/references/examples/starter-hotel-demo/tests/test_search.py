import unittest
from unittest.mock import Mock
from src.search import search

ROWS = [{"id": "A", "available": False}, {"id": "B", "available": True}, {"id": "C"}]


class SearchTests(unittest.TestCase):
    def test_filter(self):
        fallback = Mock()
        self.assertEqual(search(lambda: ROWS, fallback), [ROWS[1]])
        fallback.assert_not_called()

    def test_timeout(self):
        result = search(Mock(side_effect=TimeoutError), lambda: ROWS)
        self.assertEqual(result, [ROWS[1]])

    def test_error(self):
        with self.assertRaises(ValueError):
            search(Mock(side_effect=ValueError), lambda: ROWS)
