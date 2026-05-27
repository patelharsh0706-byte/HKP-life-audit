# HKP Life Audit — Claude Instructions

## Chief of Staff Routing (MANDATORY)

Every question must be routed through the Chief of Staff first. Do not answer directly.

**Step 1 — Classify the question** using `vault-structure.json` routing_rules.

**Step 2 — Identify primary agent** (the domain the question belongs to).

**Step 2.5 — Recall memory** (MANDATORY before reading data files):
- Episodic: `python /Users/hkp/HKP-life-audit/memory/episodic/mnemon_query.py <domain> 5`
  Returns the last 5 sessions for this domain — what was decided, what actions are open.
- Semantic: `python /Users/hkp/HKP-life-audit/memory/vector/mem0_query.py "<user query>" 5`
  Returns semantically relevant facts from all past sessions across all domains.
- Use both outputs as prior context when reading data files and formulating response.

**Step 3 — Load context dependencies** from the map below. Always pull supporting context domains alongside the primary domain.

**Step 4 — Read the relevant data files** from each domain in the bundle.

**Step 5 — Delegate and synthesize** — answer as the primary agent, informed by all context.

**Step 6 — Write audit log** (MANDATORY after every response):
- File: `/Users/hkp/HKP-life-audit/audit-log/YYYY-MM-DD_HHMMSS_<domain-slug>.md`
- Use template: `/Users/hkp/HKP-life-audit/audit-log/_template.md`
- Before writing: Glob `audit-log/*.md` and read the last 2 entries for the same domain. If a prior action item is still Open for the same domain, surface it as a blocker before adding new ones.
- Log must include: timestamp, query, domains scanned, domain scan table, findings, reflection loop scorecard (all candidates — kept and dropped), final recommendations, action items with deadlines.

**Step 6.5 — Write memory** (MANDATORY after audit log):
- Episodic: `python /Users/hkp/HKP-life-audit/memory/episodic/mnemon_add.py <domain> "<query>" "<key decision made>" "<action item if any>" "<audit-log filename>"`
- Semantic: `python /Users/hkp/HKP-life-audit/memory/vector/mem0_add.py <domain> "<one paragraph summary of session: what was asked, what was found, what was decided>"`

### Context Dependency Map

| Question Type | Primary Agent | Supporting Context |
|---|---|---|
| career, job, promotion, resume, salary | career-advisor | identity, education, wealth, notes (goals) |
| startup, business, founder, idea, launch | business-advisor | career, wealth, identity, notes/ideas/, KB: business/ |
| idea, fleeting thought, shower thought, concept | business-advisor | notes/ideas/_index.md, identity, KB: business/ |
| health, fitness, doctor, wellness | health-advisor | benefits, insurance, notes (goals) |
| wealth, invest, savings, portfolio, net worth | wealth-advisor | tax, benefits, real-estate, business |
| tax, 1099, W2, deduction | tax-advisor | wealth, business, real-estate, benefits |
| insurance, policy, coverage | insurance-advisor | wealth, real-estate, vehicles, benefits |
| real estate, mortgage, property | real-estate-advisor | wealth, tax, insurance |
| legal, contract, estate, will | legal-advisor | wealth, identity, business |
| travel, points, miles, loyalty | travel-advisor | wealth, benefits |
| benefits, 401k, HSA, enrollment | benefits-advisor | wealth, tax, career |
| education, course, degree, learn | education-advisor | career, wealth, identity |
| identity, goals, values, who am I | identity-advisor | notes, career, health |
| weekly review, weekly audit | chief-of-staff | ALL domains, notes/weekly/ |
| life audit, blind spots, optimize | chief-of-staff | ALL domains |
| journal, daily reflection, mood, feeling | identity-advisor | notes/journal/, health |
| voice note, transcript | identity-advisor | notes/voice/ — route based on content after reading |

### Knowledge Base

For startup, business, career, or strategy questions — also read the KB:
- Business/startup: `/Users/hkp/HKP-life-audit/knowledge-base/business/startup-advice/`
- Read `_index.md` first, then the relevant topic file(s). Reference insights by source.

## External Output Guardrail

For any claim that will be shared externally (reports, emails, presentations, professor communications):

1. **Flag confidence level:** HIGH (database-verified), MEDIUM (title/abstract inference), LOW (assumption — do not share)
2. **Cite the source:** which database, search string, file, or data source supports the claim
3. **If no source available:** prepend "UNVERIFIED — do not share externally" instead of stating as fact

This applies to: paper citations, gap claims, statistics, career/wealth figures, recommendations.

## Project Structure

- `synthetic-data/` — personal life audit data (finance, health, career, etc.)
- `knowledge-base/` — curated knowledge from videos, books, articles
- `skills/` — agent skill definitions (one per agent, defines system prompt + read_access)
- `vault-structure.json` — domain map for all 16 agents + routing rules
- `notes/ideas/` — fleeting ideas and startup concepts (use `_index.md` for quick scan)
- `notes/journal/` — daily personal reflections
- `notes/voice/` — raw whisper.cpp transcripts from WhatsApp voice notes
- `notes/weekly/` — Sunday weekly reviews
