"""Offline checks, including invalid data and a swapped pairing with the same mean."""

import io
import unittest
from statistics import mean

from compare import HERE, check_source, differences, read_pairs


class TestComparison(unittest.TestCase):
    def test_public_snapshot(self):
        with (HERE / "completion.csv").open(encoding="utf-8", newline="") as f:
            pairs = read_pairs(f)
        self.assertEqual(len(pairs), 12)
        one, many = map(mean, zip(*pairs.values()))
        self.assertAlmostEqual(one, 0.5347643097643098)
        self.assertAlmostEqual(many, 0.977946127946128)
        gains, without = differences(pairs)
        self.assertEqual(sum(v > 0 for v in gains.values()), 9)
        self.assertEqual(sum(v == 0 for v in gains.values()), 3)
        self.assertAlmostEqual(mean(gains.values()), many - one)
        self.assertAlmostEqual(min(without.values()), 0.3925619834710744)
        self.assertAlmostEqual(max(without.values()), 0.4834710743801653)

    def test_omit_same_walker_from_each_policy(self):
        gains, without = differences({"8": (1, 0.5), "5": (0, 1), "9": (0, 0)})
        self.assertEqual(gains, {"8": -0.5, "5": 1, "9": 0})
        self.assertEqual(without, {"8": 0.5, "5": -0.25, "9": 0.25})

    def test_swapped_pairing(self):
        pairs = {"1": (0, 0.5), "2": (1, 1)}
        results = {"people": 2, "policies": {
            "one": {"finished_each": {"1": 0, "2": 1}, "finished": 0.5},
            "many": {"finished_each": {"1": 0.5, "2": 1}, "finished": 0.75},
        }}
        check_source(pairs, results)
        results["policies"]["many"]["finished_each"] = {"1": 1, "2": 0.5}
        with self.assertRaisesRegex(ValueError, "rates differ"):
            check_source(pairs, results)

    def test_invalid_rows(self):
        for row in ("1,0,0", "2,,1", "2,1", "2,-1,0", "2,1.1,0", "2,0,nan"):
            with self.subTest(row=row), self.assertRaises(ValueError):
                read_pairs(io.StringIO(f"walker,one,many\n1,0,1\n{row}\n"))


if __name__ == "__main__":
    unittest.main()
