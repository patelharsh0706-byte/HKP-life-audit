# Chief of Staff — Audit Log

Persistent memory across sessions. Every chief-of-staff response is logged here.

## Purpose
- Enables continuity without relying on chat history
- Tracks what was recommended, when, and why
- Allows the agent to refer back to prior findings before making new ones
- Surfaces patterns: recurring blind spots, ignored action items, domain drift

## File Naming
```
YYYY-MM-DD_HHMMSS_<domain-slug>.md
```
Example: `2026-05-03_143022_education-wealth.md`

## Log Entry Structure
Each file contains:
1. **Header** — timestamp, query, domains scanned, primary agent
2. **Domain Scan** — files read + key signal from each
3. **Findings** — what the data actually showed
4. **Recommendations** — only items that passed the Reflection Loop
5. **Reflection Loop Scorecard** — full scoring table including dropped items
6. **Action Items** — concrete next steps with owner and deadline

## How the Agent Uses This
Before generating any new recommendation, the chief-of-staff should:
1. Glob `audit-log/*.md` to see prior sessions
2. Read the most recent 2–3 entries for the same domain
3. Check if prior action items were completed (cross-reference current data files)
4. Avoid re-recommending items already surfaced and not acted on — escalate instead
