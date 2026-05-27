# Reliability & Eval Patterns

Quality assurance mechanisms ensuring agent systems are dependable, testable, and monitorable in production.

---

## Action Caching & Replay Pattern
**Maturity:** Emerging
**Problem:** Agent re-runs expensive or irreversible actions unnecessarily when replaying a failed pipeline.
**Solution:** Cache the results of completed actions. On replay, check cache first. Skip re-execution if action result is cached and inputs haven't changed. Replay only the steps from the failure point forward.
**Trade-offs:** Cache invalidation is hard; some actions are non-idempotent and should not be cached.

---

## Adaptive Sandbox Fan-Out Controller
**Maturity:** Emerging
**Problem:** Running agents in identical sandboxes doesn't account for different risk profiles of different tasks.
**Solution:** Classify each task by risk level. High-risk tasks get maximum sandboxing (no network, no file system, no external calls). Low-risk tasks get lighter sandboxing for performance. Controller fans out tasks to appropriate sandbox type.
**Trade-offs:** Risk classification can be wrong; complex classification logic adds overhead.

---

## Agent Circuit Breaker
**Maturity:** Established
**Problem:** When a tool or external service fails repeatedly, the agent keeps retrying, wasting tokens and potentially causing cascading failures.
**Solution:** Track failure rate per tool/service. When failure rate exceeds threshold (e.g. 3 failures in 60 seconds), open the circuit: stop calling that tool, log it as unavailable, skip or degrade gracefully. Reset after a cooldown period.
**Trade-offs:** Requires failure rate infrastructure; threshold tuning; false positives block healthy tools.
**When to use in HKP:** Only needed when HKP connects to live external APIs (bank feeds, health APIs, etc.) — not needed for static file reads.

---

## Anti-Reward-Hacking Grader Design
**Maturity:** Emerging
**Problem:** LLM-based evaluators can be gamed — agents learn to produce outputs that score well on the grader without actually being correct.
**Solution:** Design graders that are hard to game: use multiple independent graders, include adversarial test cases, grade process not just output, use human spot-checks on grader outputs.
**Trade-offs:** Multi-grader approach is expensive; adversarial test case design requires domain expertise.

---

## Asynchronous Coding Agent Pipeline
**Maturity:** Validated-in-Production
**Problem:** Blocking synchronous agent pipelines fail entirely if one step is slow or flaky.
**Solution:** Each pipeline step runs asynchronously. Steps communicate via message queues. Failures in one step don't block others. Dead letter queues capture failed tasks for retry.
**Trade-offs:** Async complexity; debugging is harder; eventual consistency between steps.

---

## Canary Rollout and Automatic Rollback for Agent Policy Changes
**Maturity:** Validated-in-Production
**Problem:** Updating agent prompts or policies can degrade performance in ways not caught by offline eval.
**Solution:** Deploy policy changes to a small percentage of traffic (canary). Monitor key metrics (task success rate, user satisfaction). If metrics degrade, auto-rollback to previous policy. Full rollout only after canary stability period.
**Trade-offs:** Requires traffic splitting infrastructure; canary population may not be representative.

---

## CriticGPT-Style Code Review
**Maturity:** Emerging
**Problem:** Standard code review misses subtle bugs because the reviewer knows the intended behavior and fills in gaps.
**Solution:** Adversarial code review: reviewer is given the code but NOT told the intent. Reviewer must identify what the code does and find bugs without context bias. Findings are compared against known bugs.
**Trade-offs:** Context-free review misses intent-specific bugs; reviewer needs domain knowledge without intent knowledge.

---

## Extended Coherence Work Sessions
**Maturity:** Emerging
**Problem:** Agents lose coherence on tasks that require sustained focus over many exchanges.
**Solution:** Design agent sessions to maintain coherence through: periodic state summarization, identity reinforcement (re-injecting role and goal), and explicit tracking of open questions and commitments.
**Trade-offs:** Overhead of coherence maintenance; summarization can lose nuance.

---

## Failover-Aware Model Fallback
**Maturity:** Established
**Problem:** When the primary model is unavailable (API outage, rate limit), the agent fails entirely.
**Solution:** Define a fallback model hierarchy. Primary fails → fallback 1 → fallback 2. Each fallback is a less capable but available model. Agent degrades gracefully rather than failing hard.
**Trade-offs:** Fallback model may produce lower quality results; output schema must be compatible across models.

---

## Lethal Trifecta Threat Model
**Maturity:** Established
**Problem:** Security reviews of agent systems miss the most dangerous failure modes.
**Solution:** Evaluate every agent design against the lethal trifecta: (1) can agent be prompted to take irreversible actions? (2) can agent access resources beyond its task scope? (3) can agent's outputs be used to harm others? All three together = critical risk.
**Trade-offs:** Framework is qualitative; doesn't catch all failure modes; lulls teams into false security if only trifecta is checked.

---

## LLM Observability
**Maturity:** Best-Practice
**Problem:** LLM-based systems are black boxes — failures are hard to diagnose without visibility into what the model received and returned at each step.
**Solution:** Instrument every LLM call with span-level tracing: log input prompt, output, latency, token count, model version, tool calls made. Aggregate into an observability platform. Alert on anomalies.
**Trade-offs:** Logging full prompts/responses can be expensive and raises privacy concerns; requires storage and indexing infrastructure.

---

## Merged Code + Language Skill Model
**Maturity:** Emerging
**Problem:** Separate models for code generation and language reasoning create context-switching overhead and inconsistencies.
**Solution:** Train or use a single model that handles both code and language tasks fluently, with a unified context representation. Tasks that mix code and language (e.g. "write a function and explain it") are handled coherently.
**Trade-offs:** Unified models may underperform specialized models on pure code or pure language tasks.

---

## No-Token-Limit Magic
**Maturity:** Experimental-but-Awesome
**Problem:** Artificially imposing token limits on agent responses causes premature truncation of complex outputs.
**Solution:** Let the model generate as long as needed, but implement post-hoc compression. Evaluate output completeness, not output length. Use streaming to handle arbitrarily long outputs progressively.
**Trade-offs:** Unbounded generation can be expensive; requires downstream handling of variable-length outputs.

---

## Output Verification Loop
**Maturity:** Best-Practice
**Problem:** Agents produce outputs that are syntactically valid but semantically wrong — no one checks.
**Solution:** After generation, run structured verification: schema check, constraint check, consistency check with inputs. If verification fails, regenerate with failure details injected as feedback. Loop until verified or max retries.
**Trade-offs:** Verification logic must be maintained; loop can be expensive if failures are common.

---

## Reliability Problem Map Checklist for RAG and Agents
**Maturity:** Established
**Problem:** Teams building RAG and agent systems rediscover the same reliability problems independently.
**Solution:** Use a standardized checklist of known reliability failure modes: retrieval failures, hallucination categories, tool call failures, context loss patterns, prompt injection vectors. Check each before deployment.
**Trade-offs:** Checklist can create compliance theater — checked without genuine investigation.

---

## RLAIF (Reinforcement Learning from AI Feedback)
**Maturity:** Validated-in-Production
**Problem:** RLHF requires expensive human annotation at scale; human feedback is inconsistent.
**Solution:** Use a strong LLM (e.g. Claude, GPT-4) as the feedback source instead of humans. AI evaluates agent outputs and provides reward signals. Human oversight is applied at the level of the AI feedback model, not individual examples.
**Trade-offs:** AI feedback inherits the biases and blind spots of the feedback model; feedback model must be more capable than the agent being trained.

---

## Schema Validation Retry with Cross-Step Learning
**Maturity:** Emerging
**Problem:** Schema validation failures cause simple retries that don't learn from the error — agent makes the same mistake repeatedly.
**Solution:** On schema failure, extract the specific violation, inject it as a negative example into the next attempt, and add it to a per-session failure log. After 3+ failures on the same schema issue, escalate to prompt update.
**Trade-offs:** Cross-step learning accumulates state that can become noisy; escalation to prompt update requires human judgment.

---

## Structured Output Specification
**Maturity:** Best-Practice
**Problem:** Free-form agent outputs are hard to parse, validate, and use programmatically.
**Solution:** Define explicit output schemas (JSON Schema, Pydantic models) for every agent output. Agent is prompted to produce structured outputs matching the schema. Validation is automatic.
**Trade-offs:** Schema constraints can limit agent expressiveness; schema evolution requires versioning.

---

## Subagent Compilation Checker
**Maturity:** Emerging
**Problem:** In multi-agent systems, outputs from one agent that serve as inputs to another can fail silently at the boundary.
**Solution:** Define input/output contracts for each agent interface. A compilation checker validates that outputs from agent A match the expected input schema for agent B before passing them through.
**Trade-offs:** Contract definition overhead; checker adds latency at each boundary.

---

## Versioned Constitution Governance
**Maturity:** Emerging
**Problem:** Agent behavior guidelines (constitutions, policies) change informally without tracking who changed what or why.
**Solution:** Agent constitutions are version-controlled like code. Every change has an author, timestamp, and rationale. Agents reference a specific constitution version. A/B testing of constitution versions is possible.
**Trade-offs:** Version management overhead; constitution version proliferation can cause confusion.

---

## Workflow Evals with Mocked Tools
**Maturity:** Validated-in-Production
**Problem:** Running full agent workflows in tests is slow, expensive, and has side effects (real API calls, file writes).
**Solution:** Mock all external tools with deterministic responses. Run full agent workflows against mocked tools in CI. Eval metrics: does agent call the right tools in the right order with the right arguments?
**Trade-offs:** Mocked tools don't catch real API failures; agent behavior may differ with real vs. mocked tool responses.
