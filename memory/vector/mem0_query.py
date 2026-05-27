#!/usr/bin/env python3
"""
mem0 — Vector Memory Reader
Returns semantically relevant memories for a given query.

Usage:
  python mem0_query.py "<query>" [limit]

Example:
  python mem0_query.py "job offer Singapore salary" 5
  python mem0_query.py "wealth savings runway"
"""
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from mem0 import Memory
from config import MEM0_CONFIG

USER_ID = "harsh"


def query_memory(query: str, limit: int = 5) -> list:
    m = Memory.from_config(MEM0_CONFIG)
    results = m.search(query=query, filters={"user_id": USER_ID}, limit=limit)
    return results.get("results", [])[:limit]


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python mem0_query.py '<query>' [limit]")
        sys.exit(1)

    query = sys.argv[1]
    limit = int(sys.argv[2]) if len(sys.argv) > 2 else 5

    memories = query_memory(query, limit)
    if not memories:
        print("No relevant memories found.")
        sys.exit(0)

    print(f"=== {len(memories)} relevant memories for: '{query}' ===\n")
    for i, mem in enumerate(memories, 1):
        domain = mem.get("metadata", {}).get("domain", "unknown")
        date = (mem.get("created_at") or "")[:10]
        score = round(mem.get("score", 0), 3)
        print(f"{i}. [{domain}] {mem['memory']}")
        print(f"   date={date} | relevance={score}\n")
