"""Fetch public project branches and regenerate the portfolio activity snapshot."""

import argparse
import subprocess
import sys
from pathlib import Path
from tempfile import gettempdir

SOURCES = (
    ("多智能体研搜（二次开发）", "deepsearch-agents", (
        "main..feat/guardrails-eval",
        "main..codex/report-evidence-skill",
        "main..codex/pdf-source-links",
        "main..codex/ragflow-session-cleanup",
        "main..codex/source-aware-routing",
    )),
    ("问数 Agent", "nl2sql-shop-agent", ("main", "main..feat/metric-condition-check")),
    ("工单平台", "it-ticket-agent", ("main",)),
    ("MewCode 编码 Agent", "mewcode", ("main", "main..feat/eval-compress-anthropic")),
    ("termchat", "llm-terminal-chat", ("main",)),
    ("光绳守夜人", "lightrope-keeper", ("main",)),
    ("听雨破墨", "tingyu-pomo", ("main",)),
)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--since", default="2026-10-15")
    parser.add_argument("--cache-dir", type=Path, default=Path(gettempdir()) / "yang-cloud-0-activity-git")
    parser.add_argument("--out", type=Path)
    args = parser.parse_args()
    cache_dir = args.cache_dir.resolve()
    cache_dir.mkdir(parents=True, exist_ok=True)
    generator = Path(__file__).with_name("gen_activity.py")
    command = [sys.executable, str(generator), "--since", args.since]
    if args.out is not None:
        command += ["--out", str(args.out)]

    for label, repo, ranges in SOURCES:
        url = f"https://github.com/yang-cloud-0/{repo}"
        mirror = cache_dir / f"{repo}.git"
        if mirror.exists():
            git = ["git", "-C", str(mirror), "fetch", "--prune", "--filter=blob:none", "--no-tags",
                   f"{url}.git", "+refs/heads/*:refs/heads/*"]
        else:
            git = ["git", "clone", "--bare", "--filter=blob:none", "--no-tags", f"{url}.git", str(mirror)]
        subprocess.run(git, check=True)
        for revision in ranges:
            command += ["--repo", f"{label}={mirror}={url}={revision}"]

    subprocess.run(command, check=True)


if __name__ == "__main__":
    main()
