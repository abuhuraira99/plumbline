#!/usr/bin/env python3
"""Plumbline analysis toolkit.

Reads the same question bank as the web app (src/engine/bank.json) and the JSON
files the app exports, so an assessor can work with many organisations' results
outside the browser. Standard library only.

Commands:
    validate                       check the question bank for mistakes
    score   EXPORT.json            print each workspace's latest readout
    compare EXPORT.json            change per discipline, first vs latest measurement
    benchmark EXPORT.json [...]    one row per organisation, as a table or CSV (--csv)

The scoring rules mirror src/engine/scoring.ts exactly; tests/test_plumbline.py
checks both give the same numbers for the sample organisation.
"""

from __future__ import annotations

import argparse
import csv
import json
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BANK_PATH = ROOT / "src" / "engine" / "bank.json"

MAX_LEAN = 9  # degrees drawn at an index of 0
BANDS = [(80, "Plumb"), (60, "Mostly true"), (40, "Drifting"), (0, "Out of true")]


def load_bank(path: Path = BANK_PATH) -> dict:
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def js_round(x: float) -> int:
    """Round half up, like JavaScript's Math.round, so both engines agree."""
    return math.floor(x + 0.5)


def level_value(answer: dict | None) -> float | None:
    """An answer's value from 0 to 1; "Not sure" counts as 0; unanswered is None."""
    if not answer:
        return None
    if answer.get("unsure"):
        return 0.0
    level = answer.get("level")
    if level is None:
        return None
    return level / 3


def score_discipline(bank: dict, discipline_id: str, answers: dict) -> dict:
    weighted = 0.0
    weights = 0
    answered = 0
    questions = [q for q in bank["questions"] if q["discipline"] == discipline_id]
    for q in questions:
        value = level_value(answers.get(q["id"]))
        if value is None:
            continue
        answered += 1
        weighted += value * q["weight"]
        weights += q["weight"]
    score = js_round(weighted / weights * 100) if weights else 0
    return {"id": discipline_id, "score": score, "answered": answered, "total": len(questions)}


def band_for(score: int) -> str:
    for floor, name in BANDS:
        if score >= floor:
            return name
    return BANDS[-1][1]


def lean_for(score: int) -> float:
    clamped = max(0, min(100, score))
    return js_round((100 - clamped) / 100 * MAX_LEAN * 10) / 10


def readout(bank: dict, answers: dict) -> dict:
    scores = [score_discipline(bank, d["id"], answers) for d in bank["disciplines"]]
    scored = [s for s in scores if s["answered"] > 0]
    overall = js_round(sum(s["score"] for s in scored) / len(scored)) if scored else 0
    answered = sum(s["answered"] for s in scores)
    return {
        "overall": overall,
        "band": band_for(overall),
        "lean": lean_for(overall),
        "coverage": answered / len(bank["questions"]),
        "disciplines": scores,
    }


def decode_answers(bank: dict, code: str) -> dict:
    """Decode the compact per-question code used in share links (see share.ts)."""
    out = {}
    for q, ch in zip(bank["questions"], code):
        if ch == "u":
            out[q["id"]] = {"level": None, "unsure": True}
        elif ch in "0123":
            out[q["id"]] = {"level": int(ch)}
    return out


def validate(bank: dict) -> list[str]:
    """Return a list of problems; an empty list means the bank is sound."""
    problems = []
    ids = [q["id"] for q in bank["questions"]]
    if len(ids) != len(set(ids)):
        problems.append("duplicate question ids")
    discipline_ids = {d["id"] for d in bank["disciplines"]}
    roles = set(bank["roles"])
    for q in bank["questions"]:
        where = q["id"]
        if q["discipline"] not in discipline_ids:
            problems.append(f"{where}: unknown discipline {q['discipline']}")
        if len(q["options"]) != 4:
            problems.append(f"{where}: needs exactly four options")
        if q["weight"] not in (1, 2, 3):
            problems.append(f"{where}: weight must be 1, 2 or 3")
        if q["story"]["owner"] not in roles:
            problems.append(f"{where}: owner {q['story']['owner']} is not a known role")
        if q["story"]["points"] not in (1, 2, 3, 5, 8):
            problems.append(f"{where}: story points must be 1, 2, 3, 5 or 8")
        risk = q.get("risk")
        if risk and not 1 <= risk["impact"] <= 5:
            problems.append(f"{where}: risk impact must be 1 to 5")
        for field in ("prompt", "why", "fix", "framework"):
            if len(q.get(field, "")) < 10:
                problems.append(f"{where}: {field} is missing or too short")
    for d in bank["disciplines"]:
        count = sum(1 for q in bank["questions"] if q["discipline"] == d["id"])
        if count != 7:
            problems.append(f"{d['id']}: has {count} questions, expected 7")
    return problems


def load_export(path: str) -> list[dict]:
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    workspaces = data.get("workspaces") if isinstance(data, dict) else None
    if not isinstance(workspaces, list):
        raise SystemExit(f"{path}: not a Plumbline export (no workspaces list)")
    return [w for w in workspaces if isinstance(w, dict) and w.get("assessments")]


def cmd_validate(bank: dict, _args) -> int:
    problems = validate(bank)
    if problems:
        print("\n".join(problems))
        return 1
    print(f"Question bank {bank['version']}: {len(bank['questions'])} questions, "
          f"{len(bank['disciplines'])} disciplines, no problems.")
    return 0


def cmd_score(bank: dict, args) -> int:
    names = {d["id"]: d["name"] for d in bank["disciplines"]}
    for ws in load_export(args.export):
        latest = ws["assessments"][-1]
        r = readout(bank, latest.get("answers", {}))
        profile = latest.get("profile", {})
        print(f"\n{profile.get('name', 'Untitled')}  ({profile.get('sector', '?')}, {profile.get('people', '?')} people)")
        print(f"  Index {r['overall']} · {r['band']} · {r['lean']} degrees off true · {r['coverage']:.0%} answered")
        for s in r["disciplines"]:
            bar = "#" * (s["score"] // 5)
            print(f"  {names[s['id']]:<22} {s['score']:>3}  {bar}")
    return 0


def cmd_compare(bank: dict, args) -> int:
    names = {d["id"]: d["name"] for d in bank["disciplines"]}
    for ws in load_export(args.export):
        first, last = ws["assessments"][0], ws["assessments"][-1]
        a = readout(bank, first.get("answers", {}))
        b = readout(bank, last.get("answers", {}))
        print(f"\n{last.get('profile', {}).get('name', 'Untitled')}: {len(ws['assessments'])} measurements")
        print(f"  Index {a['overall']} -> {b['overall']} ({b['overall'] - a['overall']:+d})")
        for x, y in zip(a["disciplines"], b["disciplines"]):
            print(f"  {names[x['id']]:<22} {x['score']:>3} -> {y['score']:>3}  {y['score'] - x['score']:+d}")
    return 0


def cmd_benchmark(bank: dict, args) -> int:
    header = ["organisation", "sector", "people", "index", "band"] + [d["id"] for d in bank["disciplines"]]
    rows = []
    for path in args.exports:
        for ws in load_export(path):
            latest = ws["assessments"][-1]
            p = latest.get("profile", {})
            r = readout(bank, latest.get("answers", {}))
            rows.append([p.get("name", ""), p.get("sector", ""), p.get("people", ""), r["overall"], r["band"]]
                        + [s["score"] for s in r["disciplines"]])
    rows.sort(key=lambda row: row[3])
    if args.csv:
        with open(args.csv, "w", newline="", encoding="utf-8") as f:
            csv.writer(f).writerows([header] + rows)
        print(f"Wrote {len(rows)} organisations to {args.csv}")
    else:
        print(" | ".join(header))
        for row in rows:
            print(" | ".join(str(c) for c in row))
    if rows:
        avg = sum(r[3] for r in rows) / len(rows)
        print(f"\nMean index across {len(rows)} organisations: {avg:.1f}")
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="plumbline", description="Analyse Plumbline exports.")
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("validate", help="check the question bank")
    p = sub.add_parser("score", help="latest readout of each workspace")
    p.add_argument("export")
    p = sub.add_parser("compare", help="first vs latest measurement")
    p.add_argument("export")
    p = sub.add_parser("benchmark", help="one row per organisation")
    p.add_argument("exports", nargs="+")
    p.add_argument("--csv", help="write a CSV file instead of printing")
    args = parser.parse_args(argv)
    bank = load_bank()
    commands = {"validate": cmd_validate, "score": cmd_score, "compare": cmd_compare, "benchmark": cmd_benchmark}
    return commands[args.command](bank, args)


if __name__ == "__main__":
    sys.exit(main())
