# Agentic Patterns — Reference Guide

Source: https://github.com/nibzard/awesome-agentic-patterns
Total: 180+ patterns across 8 categories

---

## Categories

| File | Category | Patterns |
|---|---|---|
| [01-orchestration-control.md](01-orchestration-control.md) | Orchestration & Control | 48 |
| [02-context-memory.md](02-context-memory.md) | Context & Memory | 19 |
| [03-feedback-loops.md](03-feedback-loops.md) | Feedback Loops | 14 |
| [04-learning-adaptation.md](04-learning-adaptation.md) | Learning & Adaptation | 7 |
| [05-reliability-eval.md](05-reliability-eval.md) | Reliability & Eval | 20 |
| [06-security-safety.md](06-security-safety.md) | Security & Safety | 14 |
| [07-tool-use-environment.md](07-tool-use-environment.md) | Tool Use & Environment | 25 |
| [08-ux-collaboration.md](08-ux-collaboration.md) | UX & Collaboration | 16 |

---

## Maturity Levels

- **Best-Practice** — Widely adopted, proven in production
- **Validated-in-Production** — Used in real systems with evidence
- **Established** — Commonly known, stable
- **Emerging** — Gaining traction, early adopters
- **Proposed** — Theoretical, not yet widely tested
- **Experimental-but-Awesome** — Cutting edge, worth watching

---

## Quick Lookup — Most Referenced Patterns

- Plan-Then-Execute Pattern → [01-orchestration-control.md](01-orchestration-control.md)
- Sub-Agent Spawning → [01-orchestration-control.md](01-orchestration-control.md)
- Reflection Loop → [03-feedback-loops.md](03-feedback-loops.md)
- Agent Circuit Breaker → [05-reliability-eval.md](05-reliability-eval.md)
- Episodic Memory Retrieval & Injection → [02-context-memory.md](02-context-memory.md)
- Working Memory via TodoWrite → [02-context-memory.md](02-context-memory.md)
- Human-in-the-Loop Approval Framework → [08-ux-collaboration.md](08-ux-collaboration.md)
- Dual LLM Pattern → [01-orchestration-control.md](01-orchestration-control.md)
- LLM Observability → [05-reliability-eval.md](05-reliability-eval.md)
- Policy-Gated Tool Proxy → [06-security-safety.md](06-security-safety.md)

---

## Applied in HKP Life Audit (already implemented)

- Declarative Multi-Agent Topology Definition
- Sub-Agent Spawning
- Plan-Then-Execute (routing rules)
- Proactive Agent State Externalization
- Skill Library Evolution (skills/*.yaml)
- Policy-Gated Tool Proxy (read_access scoping)
