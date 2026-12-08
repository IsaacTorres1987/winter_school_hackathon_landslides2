#!/usr/bin/env python3
"""Ticket board: one table of every ticket in .scratch/, with who has it and what blocks it.

Usage (from anywhere inside the repository):
    python scripts/board.py            # fetch first, then show the board
    python scripts/board.py --no-fetch # offline: show what this checkout knows
    python scripts/board.py --ready    # only the tickets you can start now

Reads the local Markdown tracker described in docs/agents/issue-tracker.md:
one folder per feature, .scratch/<feature>/issues/NN-<slug>.md, each with
`Status:`, `Assignee:` and `Blocked by:` lines. A blocker counts as done when
its file says `Status: done` (or `resolved`) or when its file is gone (retired).
Standard library only, so it runs on any Python 3.8+.
"""

from __future__ import annotations

import argparse
import re
import subprocess
import sys
from dataclasses import dataclass, field
from pathlib import Path

DONE = {"done", "resolved", "closed", "wontfix"}
IN_PROGRESS = {"in-progress", "in progress", "claimed"}


@dataclass
class Ticket:
    feature: str
    number: str
    title: str
    status: str
    assignee: str
    blocked_by: list[str] = field(default_factory=list)
    ready: bool = False
    waiting_on: list[str] = field(default_factory=list)


def field_value(text: str, name: str) -> str:
    """Value of a `Name: value` line, also written as `**Name:** value`."""
    pattern = rf"^\s*(?:[-*]\s*)?\**{name}\**\s*:\**\s*(.*)$"
    match = re.search(pattern, text, re.IGNORECASE | re.MULTILINE)
    return match.group(1).strip().strip("*").strip() if match else ""


def blocked_by(text: str) -> list[str]:
    """Ticket numbers from the `Blocked by:` line or a `## Blocked by` section."""
    line = field_value(text, "Blocked by")
    section = re.search(r"^#+\s*Blocked by\s*$(.*?)(?=^#+\s|\Z)", text, re.IGNORECASE | re.MULTILINE | re.DOTALL)
    source = line + " " + (section.group(1) if section else "")
    if re.search(r"\bnone\b", source, re.IGNORECASE) and not re.search(r"\d", source):
        return []
    return sorted({n.zfill(2) for n in re.findall(r"(?<![\w.])#?(\d{1,3})\b", source)})


def read_ticket(path: Path, feature: str) -> Ticket:
    text = path.read_text(encoding="utf-8", errors="replace")
    number = re.match(r"(\d+)", path.stem).group(1).zfill(2)
    heading = re.search(r"^#\s+(.*)$", text, re.MULTILINE)
    title = heading.group(1).strip() if heading else path.stem
    title = re.sub(rf"^0*{int(number)}\s*[:.\-]\s*", "", title)
    status = (field_value(text, "Status") or "open").lower()
    return Ticket(feature, number, title, status, field_value(text, "Assignee") or "-", blocked_by(text))


def load(root: Path) -> list[Ticket]:
    tickets: list[Ticket] = []
    for issues in sorted(root.glob(".scratch/*/issues")):
        feature = issues.parent.name
        for path in sorted(issues.glob("[0-9]*.md")):
            tickets.append(read_ticket(path, feature))
    by_key = {(t.feature, t.number): t for t in tickets}
    for t in tickets:
        for n in t.blocked_by:
            blocker = by_key.get((t.feature, n))
            if blocker and blocker.status not in DONE:
                t.waiting_on.append(n)
        t.ready = t.status not in DONE | IN_PROGRESS and not t.waiting_on
    return tickets


def git(root: Path, *args: str) -> str:
    try:
        out = subprocess.run(["git", *args], cwd=root, capture_output=True, text=True, timeout=30)
        return out.stdout.strip() if out.returncode == 0 else ""
    except (OSError, subprocess.TimeoutExpired):
        return ""


def freshness(root: Path, fetch: bool) -> str:
    if fetch and not git(root, "fetch", "--quiet") and not git(root, "rev-parse", "@{u}"):
        return "(could not fetch; showing this checkout)"
    behind = git(root, "rev-list", "--count", "HEAD..@{u}")
    if behind and behind != "0":
        return f"!! Your checkout is {behind} commit(s) behind. Run: git pull --rebase"
    return "Up to date with the remote." if behind == "0" else ""


def table(rows: list[list[str]]) -> str:
    widths = [max(len(r[i]) for r in rows) for i in range(len(rows[0]))]
    lines = ["  ".join(c.ljust(w) for c, w in zip(r, widths)).rstrip() for r in rows]
    lines.insert(1, "  ".join("-" * w for w in widths))
    return "\n".join(lines)


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser(description="Show the ticket board from .scratch/.")
    parser.add_argument("--no-fetch", action="store_true", help="do not contact the remote")
    parser.add_argument("--ready", action="store_true", help="only tickets that can start now")
    args = parser.parse_args()

    root = Path(git(Path.cwd(), "rev-parse", "--show-toplevel") or Path(__file__).resolve().parent.parent)
    note = freshness(root, fetch=not args.no_fetch)
    tickets = load(root)
    if note:
        print(note + "\n")
    if not tickets:
        print("No tickets yet. Run /scope to create them (they land in .scratch/<feature>/issues/).")
        return 0

    for feature in sorted({t.feature for t in tickets}):
        shown = [t for t in tickets if t.feature == feature and (t.ready or not args.ready)]
        if not shown:
            continue
        rows = [["#", "Title", "Status", "Assignee", "Blocked by", "Next"]]
        for t in shown:
            if t.status in DONE:
                nxt = "done"
            elif t.status in IN_PROGRESS:
                nxt = "being worked on"
            elif t.ready:
                nxt = "READY"
            else:
                nxt = "waits for " + ", ".join(t.waiting_on)
            title = t.title if len(t.title) <= 48 else t.title[:47] + "~"
            rows.append([t.number, title, t.status, t.assignee, ", ".join(t.blocked_by) or "-", nxt])
        print(f"== {feature} ==")
        print(table(rows) + "\n")

    ready = [f"{t.feature}/{t.number}" for t in tickets if t.ready]
    counts = {k: sum(1 for t in tickets if f(t)) for k, f in [
        ("open", lambda t: t.status not in DONE | IN_PROGRESS),
        ("in progress", lambda t: t.status in IN_PROGRESS),
        ("done", lambda t: t.status in DONE)]}
    print(", ".join(f"{v} {k}" for k, v in counts.items()) + ".")
    print("Ready to start: " + (", ".join(ready) if ready else "none"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
