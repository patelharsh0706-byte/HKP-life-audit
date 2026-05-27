# HKP Life Audit
### AI-Powered Personal Life Operating System

**Architecture:** Chief of Staff Hierarchy | **Model:** Claude Sonnet 4.6 | **Memory:** Episodic + Vector + Knowledge Graph

---

## What This Is

HKP Life Audit is a multi-agent AI system that acts as your personal Chief of Staff — managing, advising, and remembering across every domain of your life. It deploys 16 specialized agents, a 3-layer memory architecture, and a curated knowledge base of frameworks, all orchestrated through a single routing system.

Unlike a chatbot, this system:
- **Remembers** what was decided in past sessions (episodic memory)
- **Retrieves** semantically relevant context before every response (vector memory)
- **Reasons** from your own curated frameworks — Naval, Varun Mayya, Never Split the Difference (knowledge base)
- **Audits** every recommendation through a structured reflection loop scorecard
- **Routes** every question to the right domain agent automatically

---

## Architecture

```
User Query
    │
    ▼
Chief of Staff (Coordinator)
    │
    ├── Step 1: Classify domain (vault-structure.json routing rules)
    ├── Step 2: Recall memory
    │   ├── Episodic  → memory/episodic/mnemon_query.py   (last 5 sessions for domain)
    │   └── Vector    → memory/vector/mem0_query.py       (semantic search across all sessions)
    ├── Step 3: Load context dependencies (cross-domain)
    ├── Step 4: Read domain data files
    ├── Step 5: Synthesize + respond
    ├── Step 6: Write audit log  → audit-log/YYYY-MM-DD_domain.md
    └── Step 7: Write memory
        ├── Episodic  → memory/episodic/mnemon_add.py
        └── Vector    → memory/vector/mem0_add.py

Domain Agents (15 specialists)
├── Benefits Advisor      ├── Business Advisor     ├── Career Advisor
├── Education Advisor     ├── Health Advisor       ├── Identity Advisor
├── Insurance Advisor     ├── Legal Advisor        ├── Notes Advisor
├── Real Estate Advisor   ├── Tax Advisor          ├── Travel Advisor
├── Vehicles Advisor      ├── Warranties Advisor   └── Wealth Advisor
```

---

## Memory System

Three layers, each answering a different question:

| Layer | What it answers | Storage | Stack |
|---|---|---|---|
| **Episodic (Mnemon)** | What was decided last session? | `episodes.jsonl` | Pure Python, zero deps |
| **Vector (mem0)** | What's semantically relevant to this query? | ChromaDB | mem0ai + Ollama |
| **Knowledge Graph (Graf)** | How do entities and decisions relate? | — | Graphiti (Phase 3) |

**Fully local** — Ollama runs `llama3.2:1b` for fact extraction and `nomic-embed-text` for embeddings. No OpenAI key required.

---

## Knowledge Base

Curated frameworks extracted from books, talks, and essays — referenced by agents before advising:

| Topic | Sources |
|---|---|
| Career & Decision-Making | Varun Mayya (Kata 4, 5, 7), Naval Ravikant |
| Wealth Creation | Naval Ravikant (JRE #1309, 44 Truths, How to Get Rich) |
| Business & Startups | Varun Mayya (Kata 1, 2, 3, 6), Naval Ravikant |
| Negotiation | Never Split the Difference — Chris Voss |
| Focus | The One Thing — Gary Keller |
| Sales | The Greatest Salesman in the World — Og Mandino |
| Learning & Mental Models | Shane Parrish (Great Mental Models), Naval Ravikant |

---

## Folder Structure

```
HKP-life-audit/
├── CLAUDE.md                    ← Chief of Staff routing instructions (start here)
├── vault-structure.json         ← Domain map: 16 agents + routing rules
├── GETTING-STARTED.md
├── PROMPTS.md
│
├── skills/                      ← 16 agent YAML definitions
│   ├── chief-of-staff.yaml
│   ├── career-advisor.yaml
│   └── ... (14 more specialists)
│
├── memory/                      ← 3-layer memory system
│   ├── config.py                ← Ollama LLM + embedder config
│   ├── requirements.txt
│   ├── episodic/
│   │   ├── mnemon_add.py        ← append episode after session
│   │   └── mnemon_query.py      ← read last N episodes by domain
│   └── vector/
│       ├── mem0_add.py          ← store session summary as vector memory
│       └── mem0_query.py        ← semantic search across all sessions
│
├── knowledge-base/              ← curated frameworks by domain
│   ├── career/
│   ├── business/startup-advice/
│   ├── wealth/
│   ├── negotiation/
│   ├── focus/
│   ├── learning/
│   ├── sales/
│   └── philosophy/
│
├── audit-log/                   ← session log (template + README only in repo)
│   ├── README.md
│   └── _template.md             ← reflection loop scorecard structure
│
├── notes/                       ← personal capture system (4 types)
│   ├── ideas/                   ← fleeting ideas, startup concepts, shower thoughts
│   │   ├── _index.md            ← running tracker: date, idea, domain, status
│   │   └── _template.md         ← idea template with Naval test section
│   ├── journal/                 ← daily reflections, mood, wins, frustrations
│   ├── voice/                   ← raw whisper.cpp transcripts (auto-saved by NanoClaw)
│   └── weekly/                  ← Sunday reviews synthesized by Chief of Staff
│       └── _template.md
│
├── study/
│   └── agentic-patterns/        ← 9-file research on agentic AI patterns
│
├── synthetic-data/              ← 15-domain data vault (gitignored — replace with your own)
│   └── [career, wealth, health, identity, ...]
│
├── projects/                    ← focused multi-agent pipelines (gitignored)
│   └── <project-name>/
│       ├── .claude/agents/      ← custom agents for this project
│       ├── data/                ← raw inputs
│       ├── deep-research/       ← intermediate outputs
│       └── reports/             ← final deliverables
│
└── Frontend/                    ← Next.js dashboard (optional)
```

---

## Reflection Loop Scorecard

Every recommendation is scored before it reaches the user:

| Axis | Question | Score |
|---|---|---|
| **A — Actionable** | Can this be acted on in 7 days? | 1–3 |
| **B — Blind Spot** | Would the user have seen this without the system? | 1–3 |
| **C — Evidence** | Is this backed by data in the files? | 1–3 |

Only recommendations scoring ≥ 2 on all three axes are included. Dropped items and their reasons are preserved in the scorecard — the audit trail is part of the output.

---

## Quick Start

**Prerequisites:** Claude Code CLI, Python 3.10+, Ollama

```bash
# 1. Clone the repo
git clone https://github.com/your-username/HKP-life-audit
cd HKP-life-audit

# 2. Set up memory system
pip install -r memory/requirements.txt
ollama pull nomic-embed-text      # embeddings model (274MB)
ollama pull llama3.2:1b           # fact extraction model (1.3GB)

# 3. Add your own data
# Replace synthetic-data/ with your real documents
# (career files, wealth snapshots, identity docs, etc.)

# 4. Start using it
claude   # opens Claude Code in this directory
# Ask: "What should I focus on in my career this month?"
```

---

## synthetic-data/ — Domain Templates

Each domain folder follows the same structure:

```
synthetic-data/<domain>/
├── README.md              ← what this domain tracks
├── 00_current/            ← active documents (this year)
│   └── <domain>-context.txt
└── 01_prior/
    ├── 2025/              ← last year's records
    └── 2024/              ← two years back
```

### Template: `00_current/<domain>-context.txt`

**career**
```
CAREER CONTEXT — [Your Name]
Last Updated: YYYY-MM-DD

CURRENT ROLE: [Title] at [Company] ([Start Date] – Present)
EDUCATION: [Degree] — [Institution] ([Years])
STATUS: [One-line situation summary]

BACKGROUND:
  - [Role] at [Company] ([Years]) — [key achievement]
  - [Role] at [Company] ([Years]) — [key achievement]

SKILLS:
  Product & Strategy: [list]
  Technical: [list]
  Other: [list]

GOALS (this year):
  - [Goal 1]
  - [Goal 2]

KEY DECISIONS AHEAD:
  1. [Decision]
  2. [Decision]
```

**wealth**
```
NET WORTH SNAPSHOT — [Month Year]

ASSETS
  Savings/Checking:       $X
  Investments:            $X
  Retirement (401k/IRA):  $X
  Real Estate (equity):   $X
  Other:                  $X
  TOTAL ASSETS:           $X

LIABILITIES
  Mortgage:               $X
  Loans:                  $X
  Credit Cards:           $X
  TOTAL LIABILITIES:      $X

NET WORTH:                $X
YEAR TARGET:              $X
GAP:                      $X
```

**health**
```
HEALTH SNAPSHOT — [Year]
Last Updated: YYYY-MM-DD

VITALS:
  Height: X | Weight: X | BMI: X
  Blood Pressure: X | Resting HR: X

GOALS:
  - [Goal 1]
  - [Goal 2]

CURRENT ROUTINES:
  Exercise: [description]
  Diet: [description]
  Sleep: [avg hours]

MEDICATIONS / SUPPLEMENTS: [list or none]
UPCOMING APPOINTMENTS: [list]
```

**identity**
```
IDENTITY PROFILE — [Year]
Last Updated: YYYY-MM-DD

PERSONAL:
  Name: [Full Name]
  Location: [City, Country]
  Languages: [list]

CORE VALUES: [list]
CURRENT SCOUTER LEVEL: [1–5 description]

2026 GOALS:
  Career    — [goal]
  Financial — [goal]
  Health    — [goal]
  Personal  — [goal]

DIRECTION: [2–3 sentence summary of where you're headed]
```

**benefits**
```
BENEFITS SUMMARY — [Year]

EMPLOYER: [Company]
ENROLLMENT PERIOD: [Month]

HEALTH INSURANCE:
  Plan: [name] | Premium: $X/mo | Deductible: $X | OOP Max: $X

401(k):
  Contribution: X% | Match: X% up to X% | Vesting: [schedule]
  Balance: $X | Allocation: [funds]

HSA:
  Contribution limit: $X | Balance: $X

OTHER: [FSA, dental, vision, life insurance — key numbers]
```

**business**
```
BUSINESS CONTEXT — [Year]

ENTITY: [Name] | Type: [LLC/S-Corp/Sole Prop] | State: [X]
FOUNDED: [Year] | EIN: [on file]

REVENUE (YTD): $X
EXPENSES (YTD): $X
NET PROFIT: $X

BANK: [institution] | Balance: $X
ACCOUNTING: [tool]

GOALS THIS YEAR:
  - [Goal 1]
  - [Goal 2]
```

**education**
```
EDUCATION PLAN — [Year]

CURRENT:
  [Program/Course] — [Institution] | Status: [In Progress / Complete]
  Cost: $X | Completion: [Date]

CERTIFICATIONS:
  - [Cert 1] — [Issuer] — [Date]
  - [Cert 2] — [Issuer] — [Date]

LEARNING GOALS:
  - [Topic 1] — why: [reason]
  - [Topic 2] — why: [reason]

BUDGET: $X/year | Source: [employer / self-funded]
```

**insurance**
```
INSURANCE SUMMARY — [Year]

HEALTH: [Provider] | Premium: $X/mo | Deductible: $X
AUTO:   [Provider] | Premium: $X/mo | Coverage: [details]
HOME/RENTERS: [Provider] | Premium: $X/mo | Coverage: $X
LIFE:   [Provider] | Premium: $X/mo | Coverage: $X | Term: [years]
UMBRELLA: [yes/no] | Coverage: $X

REVIEW DATE: [annual renewal month]
GAPS IDENTIFIED: [list or none]
```

**legal**
```
LEGAL DOCUMENTS — [Year]

WILL: [yes/no] | Last Updated: [date]
POWER OF ATTORNEY: [yes/no]
HEALTHCARE DIRECTIVE: [yes/no]
TRUST: [yes/no]

ACTIVE CONTRACTS:
  - [Contract description] | Expires: [date]

ENTITIES: [LLC, partnerships — list]
OPEN ITEMS: [list or none]
```

**notes**
```
LIFE GOALS — [Year]

ONE THING (this quarter): [single focus]

GOALS:
  Career    — [goal]
  Financial — [goal]
  Health    — [goal]
  Personal  — [goal]
  Startup   — [goal]

PROJECTS IN FLIGHT:
  - [Project] — status: [active/paused] — next: [action]

IDEAS PARKING LOT:
  - [Idea 1]
  - [Idea 2]
```

**real-estate**
```
REAL ESTATE — [Year]

PROPERTY 1: [Address]
  Type: [primary/investment] | Purchased: [date] | Price: $X
  Current Value: $X | Mortgage Balance: $X | Equity: $X
  Monthly Payment: $X | Rate: X% | Term: [years]
  Lender: [bank]

PROPERTY 2: [or "None"]

GOALS: [buy / sell / HELOC / hold — with timeline]
```

**taxes**
```
TAX SUMMARY — [Year]

FILING STATUS: [Single / MFJ / MFS / HOH]
STATE: [residence state]

INCOME:
  W2 Employment: $X
  1099 / Freelance: $X
  Investment (cap gains): $X
  Other: $X
  TOTAL: $X

DEDUCTIONS:
  Standard / Itemized: $X
  401k contributions: $X
  HSA contributions: $X
  Business expenses: $X

ESTIMATED TAX OWED: $X
QUARTERLY PAYMENTS: [dates + amounts]
OPEN ITEMS: [list]
```

**travel**
```
TRAVEL & LOYALTY — [Year]

AIRLINE MILES:
  [Airline 1]: [X] miles | Status: [Gold/Silver/None]
  [Airline 2]: [X] miles

HOTEL POINTS:
  [Chain 1]: [X] points | Status: [level]

CREDIT CARD POINTS:
  [Card 1]: [X] points | Earn rate: [X]x on [category]

UPCOMING TRIPS:
  - [Destination] | [Date] | Points/Cash: [method]

GOALS: [status, redemption targets]
```

**vehicles**
```
VEHICLES — [Year]

VEHICLE 1: [Year Make Model]
  Purchase Date: [date] | Mileage: [X]
  Insurance: [provider] | Expires: [date]
  Registration: Expires [date]
  Next Service: [type] at [X] miles | Due: [date]
  Loan: [balance or paid off]

VEHICLE 2: [or "None"]
```

**warranties**
```
WARRANTIES & SUBSCRIPTIONS — [Year]

APPLIANCES:
  [Item] | Purchased: [date] | Warranty Expires: [date] | Vendor: [name]
  [Item] | Purchased: [date] | Warranty Expires: [date]

ELECTRONICS:
  [Item] | Purchased: [date] | AppleCare/Warranty: [date]

SUBSCRIPTIONS (monthly):
  [Service] $X/mo | Renews: [date]
  [Service] $X/mo

ANNUAL SUBSCRIPTIONS:
  [Service] $X/yr | Renews: [date]
```

### Template: `01_prior/_template.md`

```
PRIOR RECORDS — [Domain] — [Year]

This folder contains historical snapshots for year-over-year comparison.

Suggested files:
  - net-worth-[YYYY].txt       (wealth)
  - performance-review-[YYYY].txt (career)
  - tax-return-[YYYY].txt      (taxes)
  - [domain]-snapshot-[YYYY].txt (any domain)

Format: same fields as 00_current/_template but frozen at year-end.
```

---

## The 15 Life Domains

| Domain | Agent | Focus |
|---|---|---|
| Benefits | benefits-advisor | 401k, HSA, enrollment |
| Business | business-advisor | LLC, revenue, strategy |
| Career | career-advisor | Jobs, salary, skill gaps |
| Education | education-advisor | Courses, certifications, ROI |
| Health | health-advisor | Fitness, labs, wellness |
| Identity | identity-advisor | Goals, values, credit |
| Insurance | insurance-advisor | Coverage gaps, premiums |
| Legal | legal-advisor | Contracts, estate, compliance |
| Notes | notes-advisor | Goals, ideas, admin |
| Real Estate | real-estate-advisor | Equity, mortgage, property |
| Taxes | tax-advisor | Minimization, deductions |
| Travel | travel-advisor | Points, miles, loyalty |
| Vehicles | vehicles-advisor | Maintenance, registration |
| Warranties | warranties-advisor | Expiry tracking, claims |
| Wealth | wealth-advisor | Net worth, portfolio, FIRE |

---

## projects/ — Domain-Specific AI Pipelines

The `projects/` folder is where you build focused multi-agent pipelines for specific goals — separate from the main life audit system but using the same infrastructure (Claude Code, agents, memory).

Each project gets its own folder with custom agents, data, and outputs.

### Structure

```
projects/
└── <project-name>/
    ├── .claude/
    │   └── agents/              ← custom agents for this project only
    │       ├── extractor.md
    │       ├── synthesizer.md
    │       └── reviewer.md
    ├── data/                    ← raw inputs (PDFs, CSVs, exports)
    ├── deep-research/           ← intermediate outputs
    │   ├── per_item/            ← one structured card per source
    │   ├── theme_summaries/     ← synthesized by theme
    │   └── run_research.py      ← automation script
    ├── reports/                 ← final deliverables
    │   ├── report-v1.md
    │   └── report-v2.md
    └── CLAUDE.md                ← project-specific routing rules
```

### Example Projects You Can Build

**Academic Literature Review**
```
Goal: Synthesize 30+ papers on a research topic into a structured gap analysis
Agents: extractor → synthesizer → report-writer → senior-reviewer
Flow:
  1. Drop PDFs into data/papers/
  2. Extractor reads each paper → writes per_paper/paper-name.md
  3. Synthesizer groups findings by theme → writes theme_summaries/T1.md ... T6.md
  4. Report-writer compiles into reports/landscape-report.md
  5. Senior-reviewer scores quality, flags weak citations
Output: publication-ready literature review with confidence tags
```

**Job Application Tracker**
```
Goal: Track and optimize applications across companies
Agents: job-researcher → resume-tailorer → follow-up-tracker
Flow:
  1. Add job descriptions to data/postings/
  2. Job-researcher scores fit against your profile in career/
  3. Resume-tailorer suggests targeted edits per role
  4. Follow-up-tracker logs status + next action dates
Output: per-company application files + prioritized action list
```

**Startup Idea Validator**
```
Goal: Run customer discovery and validate a startup idea
Agents: interview-synthesizer → market-analyzer → pmf-scorer
Flow:
  1. Paste interview transcripts into data/interviews/
  2. Interview-synthesizer extracts pain points, quotes, patterns
  3. Market-analyzer sizes the market, maps competitors
  4. PMF-scorer rates idea against the 4 PMF signals
Output: go/no-go recommendation with supporting evidence
```

**Investment Research**
```
Goal: Deep-dive on a stock, crypto, or asset before investing
Agents: data-collector → thesis-builder → risk-analyzer
Flow:
  1. Add earnings reports, whitepapers, news to data/
  2. Data-collector extracts key metrics into structured cards
  3. Thesis-builder writes the bull/bear case
  4. Risk-analyzer scores downside scenarios
Output: investment memo with confidence level + position sizing suggestion
```

### How to Create a New Project

```bash
mkdir -p projects/my-project/.claude/agents
mkdir -p projects/my-project/data
mkdir -p projects/my-project/reports

# Write your custom agent definitions in .claude/agents/
# Add project-specific routing in CLAUDE.md
# Open Claude Code inside the project folder
claude
```

> **Note:** `projects/` is gitignored by default — your project data stays local. Push individual projects to separate repos when ready to share.

---

## Study — Agentic Patterns

`study/agentic-patterns/` contains 9 research files covering 180+ patterns across:
orchestration, context management, feedback loops, learning adaptation, reliability, security, tool use, and UX collaboration. Built as a reference library for designing multi-agent systems.

---

## NanoClaw + Whisper.cpp Integration (WhatsApp Bridge)

NanoClaw is a WhatsApp-to-Claude bridge that connects your phone directly to the HKP system. Combined with whisper.cpp for voice transcription, it lets you capture ideas, run audits, and query agents entirely from WhatsApp — no laptop needed.

### How it connects

```
WhatsApp (your phone)
        │
        ▼
NanoClaw v2  (~/nanoclaw-v2/)
        │
        ├── Text message → routed directly to HKP agent
        │
        └── Voice note (.ogg)
                │
                ▼
          whisper.cpp  (~/nanoclaw-v2/whisper-cpp/)
          transcribes audio → plain text
                │
                ▼
          transcript saved → notes/voice/YYYY-MM-DD_HHMMSS_raw.txt
                │
                ▼
          Claude reads transcript → classifies intent → routes to correct HKP agent
```

### What NanoClaw does

| Component | Role |
|---|---|
| Channel adapter | Receives WhatsApp messages via Baileys (WA Web protocol) |
| Entity model | Maps your WhatsApp number → HKP agent group |
| Session DB | Two SQLite files per session (inbound + outbound) — Claude reads/writes via container |
| Host process | Node.js — orchestrates containers, delivers responses back to WhatsApp |
| Agent container | Runs Claude Code with HKP CLAUDE.md — same routing as desktop |

### What whisper.cpp does

whisper.cpp is a local, offline speech-to-text engine. Runs on your Mac CPU with no API key or internet connection required.

```
Voice note received (WhatsApp .ogg format)
        ↓
whisper.cpp converts → plain text transcript
        ↓
Saved to: notes/voice/YYYY-MM-DD_HHMMSS_raw.txt
        ↓
Claude reads transcript, infers domain, routes:
  "Had a tough day at Purands..."     → identity-advisor + career-advisor
  "Idea: blockchain loyalty for F&B"  → business-advisor → notes/ideas/
  "How's my savings looking?"         → wealth-advisor
  "Run my weekly audit"               → chief-of-staff (all domains)
```

### Productivity use cases

| Trigger | What happens |
|---|---|
| 🎤 Voice note about your day | Transcribed → routed to journal + identity |
| 🎤 "Had idea about X" | Transcribed → business-advisor → creates `notes/ideas/` file |
| 💬 "Should I apply to this PM role?" | career-advisor pulls episodic memory, responds |
| 🎤 "Run my weekly audit" | chief-of-staff queries all domains, generates `notes/weekly/` |
| 💬 "What are my open action items?" | Episodic memory queried, open items surfaced |

---

*Version 2.1 | Built with Claude Code + mem0 + Ollama + ChromaDB + NanoClaw + whisper.cpp*
