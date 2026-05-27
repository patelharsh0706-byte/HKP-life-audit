#!/usr/bin/env python3
"""
Auto-save episodic memory on session stop.
Called by Claude Code Stop hook.

Without --confirm: detects new audit logs, checks for duplicates/similar queries,
                   shows preview and asks user to confirm saving.
With --confirm:    actually writes the episodes.
"""
import sys
import os
import json

sys.path.insert(0, os.path.dirname(__file__))

from episodic.backfill_episodes import load_existing_refs, parse_log, EPISODES_FILE
from pathlib import Path

AUDIT_DIR = Path(__file__).parent.parent / "audit-log"
SIMILARITY_THRESHOLD = 0.6   # word-overlap ratio to flag as "similar"


def word_overlap(a: str, b: str) -> float:
    """Simple word-overlap similarity between two strings (0–1)."""
    wa = set(a.lower().split())
    wb = set(b.lower().split())
    if not wa or not wb:
        return 0.0
    return len(wa & wb) / max(len(wa), len(wb))


def load_existing_queries() -> list[dict]:
    """Returns list of {query, domain, id} from existing episodes."""
    entries = []
    if not EPISODES_FILE.exists():
        return entries
    for line in EPISODES_FILE.read_text().splitlines():
        if not line.strip():
            continue
        try:
            ep = json.loads(line)
            entries.append({
                "id": ep.get("id", ""),
                "domain": ep.get("domain", ""),
                "query": ep.get("query", ""),
            })
        except json.JSONDecodeError:
            continue
    return entries


def find_similar(query: str, existing: list[dict]) -> list[dict]:
    """Returns existing episodes with high word-overlap to the given query."""
    return [
        e for e in existing
        if word_overlap(query, e["query"]) >= SIMILARITY_THRESHOLD
    ]


def main():
    confirm = "--confirm" in sys.argv

    existing_refs = load_existing_refs()
    existing_queries = load_existing_queries()

    logs = sorted(AUDIT_DIR.glob("*.md"))
    logs = [l for l in logs if l.name not in ("_template.md", "README.md")]

    pending = []
    for log_path in logs:
        if log_path.name in existing_refs:
            continue
        episode = parse_log(log_path)
        if not episode:
            continue
        similars = find_similar(episode["query"], existing_queries)
        pending.append({"episode": episode, "similars": similars})

    if not pending:
        if confirm:
            print("Nothing new to save.")
        else:
            # Silent exit — no new logs, no systemMessage needed
            pass
        return

    if confirm:
        # Actually save
        saved = 0
        for item in pending:
            with open(EPISODES_FILE, "a") as f:
                f.write(json.dumps(item["episode"]) + "\n")
            saved += 1
        print(f"Saved {saved} episode(s) to episodic memory.")

    else:
        # Preview mode — output systemMessage for Stop hook display
        lines = [f"Memory check: {len(pending)} new audit log(s) not yet saved to episodic memory.\n"]
        for item in pending:
            ep = item["episode"]
            lines.append(f"  [{ep['domain']}] {ep['query'][:80]}")
            if ep["decisions"]:
                lines.append(f"    → {ep['decisions'][0][:80]}")
            if item["similars"]:
                sim = item["similars"][0]
                lines.append(f"    ⚠ Similar existing entry: \"{sim['query'][:60]}\"")
            lines.append("")

        lines.append("To save: python3 memory/auto_save_episode.py --confirm")
        lines.append("To skip: ignore this message.")

        print(json.dumps({"systemMessage": "\n".join(lines)}))


if __name__ == "__main__":
    main()
