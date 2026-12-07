"""Tests for the Python toolkit. Run: py -3 -m unittest discover tools"""

import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import plumbline as pl  # noqa: E402

BANK = pl.load_bank()

# The sample organisation's two quarters, as in src/engine/sample.ts.
Q3 = "".join(["1011u10", "1102121", "1213012", "0112101", "1011101", "2111012", "1221110", "2232121"])
Q4 = "".join(["2122121", "2213122", "2223112", "1222212", "2122111", "2211122", "2232211", "2232221"])


class BankTests(unittest.TestCase):
    def test_bank_is_valid(self):
        self.assertEqual(pl.validate(BANK), [])

    def test_bank_shape(self):
        self.assertEqual(len(BANK["disciplines"]), 8)
        self.assertEqual(len(BANK["questions"]), 56)


class ParityTests(unittest.TestCase):
    """The same numbers the TypeScript engine produces (see engine.test.ts and the app)."""

    def test_sample_q4_matches_the_web_app(self):
        r = pl.readout(BANK, pl.decode_answers(BANK, Q4))
        self.assertEqual(r["overall"], 60)
        self.assertEqual(r["band"], "Mostly true")
        self.assertEqual(r["lean"], 3.6)
        scores = {s["id"]: s["score"] for s in r["disciplines"]}
        self.assertEqual(scores, {"security": 52, "itops": 67, "data": 69, "insight": 55,
                                  "ai": 50, "customer": 53, "delivery": 64, "team": 69})

    def test_sample_q3_matches_the_web_app(self):
        r = pl.readout(BANK, pl.decode_answers(BANK, Q3))
        self.assertEqual(r["overall"], 38)
        self.assertEqual(r["lean"], 5.6)

    def test_unsure_counts_as_zero_but_answered(self):
        s = pl.score_discipline(BANK, "security", {"SEC-01": {"level": None, "unsure": True}, "SEC-02": {"level": 3}})
        self.assertEqual(s["answered"], 2)
        self.assertEqual(s["score"], 50)

    def test_bounds(self):
        all3 = {q["id"]: {"level": 3} for q in BANK["questions"]}
        all0 = {q["id"]: {"level": 0} for q in BANK["questions"]}
        self.assertEqual(pl.readout(BANK, all3)["overall"], 100)
        self.assertEqual(pl.readout(BANK, all0)["lean"], 9)
        self.assertEqual(pl.readout(BANK, {})["overall"], 0)


class CliTests(unittest.TestCase):
    def setUp(self):
        export = {"version": 1, "workspaces": [{"id": "w1", "assessments": [
            {"profile": {"name": "Clinic", "sector": "Healthcare", "people": 42}, "answers": pl.decode_answers(BANK, Q3)},
            {"profile": {"name": "Clinic", "sector": "Healthcare", "people": 42}, "answers": pl.decode_answers(BANK, Q4)},
        ]}]}
        self.tmp = tempfile.TemporaryDirectory()
        self.path = str(Path(self.tmp.name) / "export.json")
        Path(self.path).write_text(json.dumps(export), encoding="utf-8")

    def tearDown(self):
        self.tmp.cleanup()

    def test_commands_run(self):
        self.assertEqual(pl.main(["validate"]), 0)
        self.assertEqual(pl.main(["score", self.path]), 0)
        self.assertEqual(pl.main(["compare", self.path]), 0)
        out = str(Path(self.tmp.name) / "bench.csv")
        self.assertEqual(pl.main(["benchmark", self.path, "--csv", out]), 0)
        lines = Path(out).read_text(encoding="utf-8").strip().splitlines()
        self.assertEqual(len(lines), 2)
        self.assertIn("Clinic", lines[1])

    def test_rejects_a_file_that_is_not_an_export(self):
        bad = str(Path(self.tmp.name) / "bad.json")
        Path(bad).write_text("[]", encoding="utf-8")
        with self.assertRaises(SystemExit):
            pl.load_export(bad)


if __name__ == "__main__":
    unittest.main()
