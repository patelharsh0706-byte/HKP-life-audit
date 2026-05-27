#!/usr/bin/env python3
"""
mem0 — Vector Memory Writer
Stores a session summary as a searchable memory after each session.

Usage:
  python mem0_add.py <domain> "<session summary text>"

Example:
  python mem0_add.py career "Harsh evaluated a PM offer from Company X. Declined due to low comp (SGD 4k). Prefers Series B companies. Next action: apply to 3 companies on shortlist by 2026-06-01."
"""
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from mem0 import Memory
from config import MEM0_CONFIG

USER_ID = "harsh"


def add_memory(domain: str, text: str) -> None:
    m = Memory.from_config(MEM0_CONFIG)
    result = m.add(text, user_id=USER_ID, metadata={"domain": domain})
    count = len(result.get("results", []))
    print(f"Memory stored: {count} fact(s) extracted | domain={domain}")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python mem0_add.py <domain> '<session summary>'")
        sys.exit(1)

    domain = sys.argv[1]
    text = sys.argv[2]
    add_memory(domain, text)
