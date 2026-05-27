#!/usr/bin/env python3
"""
Mnemon — Episodic Memory Reader
Returns the last N episodes for a given domain.

Usage:
  python mnemon_query.py <domain> [limit]
  python mnemon_query.py all [limit]       # query across all domains

Example:
  python mnemon_query.py career 5
  python mnemon_query.py all 10
"""
import sys
import json
from pathlib import Path

EPISODES_FILE = Path(__file__).parent / "episodes.jsonl"


def query_episodes(domain: str, limit: int = 5) -> list:
    if not EPISODES_FILE.exists():
        return []
    lines = [l for l in EPISODES_FILE.read_text().splitlines() if l.strip()]
    episodes = [json.loads(l) for l in lines]
    if domain != "all":
        episodes = [e for e in episodes if e.get("domain") == domain]
    return episodes[-limit:]


def format_episode(e: dict) -> str:
    lines = [f"[{e['timestamp'][:10]}] domain={e['domain']} | {e['query']}"]
    for d in e.get("decisions", []):
        lines.append(f"  → decided: {d}")
    for a in e.get("action_items", []):
        lines.append(f"  → action:  {a}")
    if e.get("audit_ref"):
        lines.append(f"  → ref:     {e['audit_ref']}")
    return "\n".join(lines)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python mnemon_query.py <domain|all> [limit]")
        sys.exit(1)

    domain = sys.argv[1]
    limit = int(sys.argv[2]) if len(sys.argv) > 2 else 5

    episodes = query_episodes(domain, limit)
    if not episodes:
        print(f"No episodes found for domain: {domain}")
        sys.exit(0)

    print(f"=== Last {len(episodes)} episodes | domain={domain} ===\n")
    for e in episodes:
        print(format_episode(e))
        print()
