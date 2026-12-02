"""Build the portfolio replay from the archived DeepSearch comparison runs."""

import argparse
import json
from pathlib import Path

SOURCE = (
    "https://github.com/yang-cloud-0/deepsearch-agents/blob/"
    "841bbc7e0ff619b7c40895cf1f37bbe715bdf330/evals/records/2026-11-30-subagent-followup/"
)
GROUPS = ("db", "kb", "web", "mix", "edge")


def load(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def runs(folder: Path, prefix: str) -> dict:
    rows = {}
    for group in (1, 2):
        record = load(folder / f"{prefix}-{group}.json")
        if not record["valid"] or record["settings"]["model"] != "qwen-max":
            raise ValueError(f"Invalid archived comparison batch {prefix}-{group}")
        for row in record["results"]:
            if row["error"] or row["id"] in rows:
                raise ValueError(f"Invalid or duplicate case {row['id']}")
            rows[row["id"]] = row
    return rows


def compact(row: dict) -> dict:
    if row["called"] != [step["subagent"] for step in row["dispatches"]]:
        raise ValueError(f"Dispatch trace mismatch for {row['id']}")
    return {
        "calls": [[step["subagent"], step["description"]] for step in row["dispatches"]],
        "extra": row["extra"],
        "missing": row["missing"],
        "repeats": len(row["called"]) - len(set(row["called"])),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("record_dir", type=Path)
    args = parser.parse_args()
    before = runs(args.record_dir, "before")
    after = runs(args.record_dir, "strong")
    ids = [case for group in GROUPS for index in range(1, 7) if (case := f"{group}{index}") in before]
    if len(ids) != 26 or set(ids) != before.keys() or before.keys() != after.keys():
        raise ValueError("Archived runs must contain the same 26 cases")
    cases = []
    for case in ids:
        old, new = before[case], after[case]
        if any(old[field] != new[field] for field in ("question", "expected")):
            raise ValueError(f"Question or annotation differs for {case}")
        cases.append({
            "id": case, "question": old["question"], "expected": old["expected"],
            "before": compact(old), "after": compact(new),
        })
    followup_before = load(args.record_dir / "dep-before.json")
    followup = load(args.record_dir / "dep-strong-2.json")
    if followup_before["valid"] or not followup["valid"] or followup["events"] != ["sales-rank", "public-notice", "batch-stock"]:
        raise ValueError("Incomplete follow-up evidence")
    row = followup["result"]
    old = followup_before["result"]
    if any(old[field] != row[field] for field in ("question", "expected")):
        raise ValueError("Question or annotation differs for the dependent follow-up")
    data = {
        "source": SOURCE + "README.md",
        "cases": cases,
        "followup": {
            "question": row["question"], "expected": row["expected"],
            "before": compact(dict(old, extra=[], missing=[])),
            "after": compact(dict(row, extra=[], missing=[])),
            "beforeSource": SOURCE + "dep-before.json",
            "source": SOURCE + "dep-strong-2.json",
        },
    }
    output = Path(__file__).resolve().parent.parent / "demo" / "deepsearch-replay.json"
    output.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
