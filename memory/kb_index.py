#!/usr/bin/env python3
"""
KB Indexer — seeds mem0 with knowledge-base file summaries.

Strategy: stores _index.md content per domain (not raw topic files).
This gives mem0 enough to locate the RIGHT file — Claude then reads
the full file for complete context. Avoids fact fragmentation.

Usage:
  python memory/kb_index.py [--reset]

  --reset   wipe existing KB entries before re-indexing (use after KB updates)
"""
import sys
import os
import glob
import argparse
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from mem0 import Memory
from config import MEM0_CONFIG

USER_ID = "harsh"
KB_ROOT = Path(__file__).parent.parent / "knowledge-base"


def chunk_by_section(text: str, header_prefix: str = "###") -> list[str]:
    """Splits markdown text into chunks at each section header."""
    chunks = []
    current = []
    for line in text.splitlines():
        if line.startswith(header_prefix) and current:
            chunks.append("\n".join(current).strip())
            current = [line]
        else:
            current.append(line)
    if current:
        chunks.append("\n".join(current).strip())
    return [c for c in chunks if len(c) > 30]   # drop near-empty chunks


def build_entries(index_path: Path) -> list[dict]:
    """Returns one entry per section of the _index.md for a KB domain."""
    text = index_path.read_text()

    relative = index_path.relative_to(KB_ROOT)
    domain_parts = relative.parts[:-1]
    domain = domain_parts[-1]
    domain_path = "/".join(domain_parts)

    header = (
        f"KNOWLEDGE BASE DOMAIN: {domain_path}\n"
        f"To read full insights, load: knowledge-base/{domain_path}/<filename>.md\n\n"
    )

    chunks = chunk_by_section(text)

    # If no ### sections found, fall back to ## sections
    if len(chunks) <= 1:
        chunks = chunk_by_section(text, header_prefix="##")

    entries = []
    for chunk in chunks:
        entries.append({
            "text": header + chunk,
            "domain": domain,
            "domain_path": domain_path,
            "source": str(index_path.relative_to(KB_ROOT.parent)),
        })
    return entries


def reset_kb_entries(m: Memory) -> None:
    """Deletes all existing KB-type memories for this user."""
    existing = m.get_all(filters={"user_id": USER_ID})
    memories = existing if isinstance(existing, list) else existing.get("results", [])
    removed = 0
    for mem in memories:
        meta = mem.get("metadata") or {}
        if meta.get("type") == "kb":
            m.delete(mem["id"])
            removed += 1
    print(f"Reset: removed {removed} existing KB entries.")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--reset", action="store_true", help="Remove existing KB entries before indexing")
    args = parser.parse_args()

    m = Memory.from_config(MEM0_CONFIG)

    if args.reset:
        reset_kb_entries(m)

    index_files = sorted(KB_ROOT.rglob("_index.md"))
    print(f"Found {len(index_files)} KB index files.\n")

    total_facts = 0
    for index_path in index_files:
        entries = build_entries(index_path)
        domain_facts = 0
        for entry in entries:
            result = m.add(
                entry["text"],
                user_id=USER_ID,
                infer=False,             # store chunk as-is, skip LLM extraction
                metadata={
                    "type": "kb",
                    "domain": entry["domain"],
                    "domain_path": entry["domain_path"],
                    "source": entry["source"],
                },
            )
            count = len(result.get("results", []))
            domain_facts += count
        total_facts += domain_facts
        print(f"  [{entry['domain_path']}]  {len(entries)} section(s) → {domain_facts} chunk(s) stored")

    print(f"\nDone. {total_facts} total KB chunks stored in Chroma.")
    print("Claude can now locate KB files via mem0_query.py, then read them in full.")


if __name__ == "__main__":
    main()
