#!/usr/bin/env python3
"""
Mnemon — Episodic Memory Writer
Appends a structured episode to episodes.jsonl after each session.

Usage:
  python mnemon_add.py <domain> <query> [<decision>] [<action_item>] [<audit_ref>]

Example:
  python mnemon_add.py career "Should I accept this offer?" "Declined — comp too low" "Reapply to Series B list by 2026-06-01" "audit-log/2026-05-25_career.md"
"""
import sys
import json
import uuid
from datetime import datetime
from pathlib import Path

EPISODES_FILE = Path(__file__).parent / "episodes.jsonl"


def add_episode(domain: str, query: str, decision: str = "", action_item: str = "", audit_ref: str = "") -> dict:
    episode = {
        "id": f"ep_{uuid.uuid4().hex[:8]}",
        "timestamp": datetime.now().isoformat(),
        "domain": domain,
        "query": query,
        "decisions": [decision] if decision else [],
        "action_items": [action_item] if action_item else [],
        "audit_ref": audit_ref,
    }
    with open(EPISODES_FILE, "a") as f:
        f.write(json.dumps(episode) + "\n")
    return episode


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python mnemon_add.py <domain> <query> [<decision>] [<action_item>] [<audit_ref>]")
        sys.exit(1)

    domain = sys.argv[1]
    query = sys.argv[2]
    decision = sys.argv[3] if len(sys.argv) > 3 else ""
    action_item = sys.argv[4] if len(sys.argv) > 4 else ""
    audit_ref = sys.argv[5] if len(sys.argv) > 5 else ""

    episode = add_episode(domain, query, decision, action_item, audit_ref)
    print(f"Episode stored: {episode['id']} | domain={domain} | {episode['timestamp'][:10]}")
