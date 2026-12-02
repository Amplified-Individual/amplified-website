import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location('serve', Path(__file__).resolve().parents[1] / 'scripts/serve.py')
serve = importlib.util.module_from_spec(spec)
spec.loader.exec_module(serve)

class RangeTests(unittest.TestCase):
    def test_explicit_and_open_ranges(self):
        self.assertEqual(serve.parse_range('bytes=100-199', 1000), (100, 199))
        self.assertEqual(serve.parse_range('bytes=100-', 1000), (100, 999))
        self.assertEqual(serve.parse_range('bytes=900-2000', 1000), (900, 999))

    def test_suffix_means_the_last_bytes(self):
        self.assertEqual(serve.parse_range('bytes=-100', 1000), (900, 999))
        self.assertEqual(serve.parse_range('bytes=-2000', 1000), (0, 999))

    def test_invalid_ranges_are_rejected(self):
        for value in ['bytes=invalid', 'bytes=-', 'bytes=-0', 'bytes=1000-', 'bytes=200-100', 'bytes=0-1,5-6', 'bytes=1-2junk']:
            with self.subTest(value=value), self.assertRaises(ValueError):
                serve.parse_range(value, 1000)

if __name__ == '__main__':
    unittest.main()
