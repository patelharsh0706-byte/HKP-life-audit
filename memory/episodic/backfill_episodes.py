#!/usr/bin/env python3
"""
Backfill episodic memory from existing audit logs.
Reads every audit-log/*.md, extracts key fields, appends to episodes.jsonl.
Skips logs already referenced in episodes.jsonl to avoid duplicates.

Usage:
  python memory/episodic/backfill_episodes.py [--dry-run]
"""
import sys
import json
import uuid
import re
import argparse
from pathlib import Path
from datetime import datetime

AUDIT_DIR = Path(__file__).parent.parent.parent / "audit-log"
EPISODES_FILE = Path(__file__).parent / "episodes.jsonl"


def load_existing_refs() -> set:
    """Returns set of audit_ref filenames already in episodes.jsonl."""
    refs = set()
    if not EPISODES_FILE.exists():
        return refs
    for line in EPISODES_FILE.read_text().splitlines():
        if not line.strip():
            continue
        try:
            ep = json.loads(line)
            ref = ep.get("audit_ref", "")
            if ref:
                refs.add(Path(ref).name)
        except json.JSONDecodeError:
            continue
    return refs


def extract_frontmatter(text: str) -> dict:
    """Pulls timestamp, query, primary_agent from YAML frontmatter."""
    data = {}
    in_front = False
    for line in text.splitlines():
        if line.strip() == "---":
            if not in_front:
                in_front = True
                continue
            else:
                break
        if not in_front:
            continue
        if line.startswith("timestamp:"):
            data["timestamp"] = line.split("timestamp:", 1)[1].strip().strip('"')
        elif line.startswith("query:"):
            data["query"] = line.split("query:", 1)[1].strip().strip('"')
        elif line.startswith("primary_agent:"):
            data["primary_agent"] = line.split("primary_agent:", 1)[1].strip()
    return data


def extract_section(text: str, heading: str) -> str:
    """Extracts content under a ## heading as a single string."""
    pattern = rf"## {re.escape(heading)}\n(.*?)(?=\n## |\Z)"
    match = re.search(pattern, text, re.DOTALL)
    if not match:
        return ""
    return match.group(1).strip()


def extract_action_items(text: str) -> list[str]:
    """Pulls Open action items from the ## Action Items table."""
    section = extract_section(text, "Action Items")
    items = []
    for line in section.splitlines():
        # Table rows: | # | Action | Owner | Deadline | Status |
        parts = [p.strip() for p in line.split("|") if p.strip()]
        if len(parts) >= 5 and parts[-1].lower() == "open":
            items.append(parts[1])   # action text is second column
    return items


def extract_decision(text: str) -> str:
    """Summarises Recommendations section into one line."""
    section = extract_section(text, "Recommendations")
    if not section:
        return ""
    # Take first non-empty line, strip markdown bullets
    for line in section.splitlines():
        line = line.strip().lstrip("*-#123456789. ")
        if len(line) > 10:
            return line[:200]
    return ""


def parse_log(path: Path) -> dict | None:
    text = path.read_text()
    front = extract_frontmatter(text)

    query = front.get("query", "")
    if not query:
        return None   # skip logs without a query (e.g. README)

    # Derive domain from filename: YYYY-MM-DD_HHMMSS_<domain>.md
    domain = path.stem.split("_", 2)[-1] if "_" in path.stem else "general"

    # Use frontmatter timestamp if available, else derive from filename
    ts = front.get("timestamp") or path.stem[:16].replace("_", "T").replace("-", "-")

    decision = extract_decision(text)
    action_items = extract_action_items(text)

    return {
        "id": f"ep_{uuid.uuid4().hex[:8]}",
        "timestamp": ts,
        "domain": domain,
        "query": query,
        "decisions": [decision] if decision else [],
        "action_items": action_items,
        "audit_ref": f"audit-log/{path.name}",
        "backfilled": True,
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true", help="Print episodes without writing")
    args = parser.parse_args()

    existing_refs = load_existing_refs()
    logs = sorted(AUDIT_DIR.glob("*.md"))
    logs = [l for l in logs if l.name != "_template.md" and l.name != "README.md"]

    added = 0
    skipped = 0

    for log_path in logs:
        if log_path.name in existing_refs:
            print(f"  SKIP (already exists): {log_path.name}")
            skipped += 1
            continue

        episode = parse_log(log_path)
        if not episode:
            print(f"  SKIP (no query found): {log_path.name}")
            skipped += 1
            continue

        if args.dry_run:
            print(f"\n  DRY RUN — {log_path.name}")
            print(f"    domain:   {episode['domain']}")
            print(f"    query:    {episode['query'][:80]}")
            print(f"    decision: {episode['decisions']}")
            print(f"    actions:  {episode['action_items']}")
        else:
            with open(EPISODES_FILE, "a") as f:
                f.write(json.dumps(episode) + "\n")
            print(f"  ADDED: {log_path.name} → domain={episode['domain']}")

        added += 1

    print(f"\n{'[DRY RUN] Would add' if args.dry_run else 'Done.'} {added} episode(s), skipped {skipped}.")


if __name__ == "__main__":
    main()
