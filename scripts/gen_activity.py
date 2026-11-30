"""生成主页侧边栏“近期提交”时间线的数据：demo/activity.json。

数据只来自本地 git 仓库的真实提交记录（git log），不手填。
用法：先把各仓库 clone / pull 到本地，再运行
    python scripts/gen_activity.py --since 2026-10-15 \
        --repo 问数Agent=../nl2sql-shop-agent=https://github.com/yang-cloud-0/nl2sql-shop-agent \
        --repo ...
每个 --repo 是 “显示名=本地路径=仓库网址[=revs]”，revs 默认 --all；
fork 来的仓库用 revs 只取自己的提交，例如 origin/main..feat/xxx。
Gitee 仓库同样适用（网址填 gitee.com 的地址，commit 链接按 Gitee 格式生成）。
"""
import argparse
import json
import subprocess
from datetime import datetime, timedelta, timezone
from pathlib import Path


def commits(path: str, revs: str, since: str):
    fmt = "%H%x1f%ad%x1f%s%x1f%D"
    args = ["git", "-C", path, "log", "--date=iso-strict", f"--since={since}", f"--format={fmt}"]
    args += revs.split() if revs else ["--all"]
    out = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", check=True).stdout
    for line in out.splitlines():
        sha, date, subject, refs = line.split("\x1f")
        yield sha, date, subject, refs


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--since", default="2026-10-15")
    p.add_argument("--repo", action="append", required=True)
    p.add_argument("--out", default=str(Path(__file__).resolve().parent.parent / "demo" / "activity.json"))
    p.add_argument("--limit", type=int, default=150)
    a = p.parse_args()
    items, seen = [], set()
    for spec in a.repo:
        parts = spec.split("=")
        label, path, url = parts[0], parts[1], parts[2].rstrip("/")
        revs = parts[3] if len(parts) > 3 else ""
        host = "gitee" if "gitee.com" in url else "github"
        for sha, date, subject, _ in commits(path, revs, a.since):
            if (url, sha) in seen:
                continue
            seen.add((url, sha))
            items.append({
                "date": date, "repo": label, "host": host, "sha": sha[:7],
                "msg": subject.strip(), "url": f"{url}/commit/{sha}",
                "branch": revs.split("..")[-1] if ".." in revs else "",
            })
    items.sort(key=lambda x: datetime.fromisoformat(x["date"]), reverse=True)
    data = {
        "generated": datetime.now(timezone(timedelta(hours=9))).strftime("%Y-%m-%d %H:%M JST"),
        "since": a.since,
        "note": "数据由 scripts/gen_activity.py 从各仓库 git log 生成，未手动编辑。",
        "items": items[: a.limit],
    }
    Path(a.out).write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"wrote {len(data['items'])} commits to {a.out}")


if __name__ == "__main__":
    main()
