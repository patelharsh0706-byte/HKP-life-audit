# Context & Memory Patterns

Patterns for managing what agents know, remember, and can access within and across sessions.

---

## Agent-Powered Codebase Q&A / Onboarding
**Maturity:** Validated-in-Production
**Problem:** New team members or agents joining a large codebase spend significant time on orientation.
**Solution:** A dedicated onboarding agent indexes the codebase and answers structural questions: "where is X implemented?", "what does module Y do?", "who owns Z?". Knowledge is cached and updated on commits.
**Trade-offs:** Index maintenance overhead; answers can be stale if index isn't updated.

---

## Context Window Anxiety Management
**Maturity:** Emerging
**Problem:** Agents approaching context limits start producing degraded, repetitive, or truncated outputs without signaling the issue.
**Solution:** Agent monitors its own token usage. When approaching limit, it proactively summarizes and compresses its working context before it becomes a problem. Surfaces a warning to orchestrator.
**Trade-offs:** Compression loses detail; requires self-monitoring overhead.

---

## Context Window Auto-Compaction
**Maturity:** Validated-in-Production
**Problem:** Long agent sessions fill the context window, causing the model to forget early instructions.
**Solution:** When context reaches a threshold (e.g. 70% full), a compaction step summarizes older exchanges into a dense summary, replacing them in context. Recent exchanges remain verbatim.
**Trade-offs:** Summarization loses nuance; irreversible — original exchanges are gone.

---

## Context-Minimization Pattern
**Maturity:** Best-Practice
**Problem:** Injecting everything into context "just in case" degrades model performance and increases cost.
**Solution:** Only inject context that is directly relevant to the current step. Use retrieval to fetch what's needed rather than pre-loading all possible information.
**Trade-offs:** Retrieval adds latency; requires knowing what's relevant upfront (which itself requires reasoning).

---

## Curated Code Context Window
**Maturity:** Best-Practice
**Problem:** Dumping entire codebases into context gives agents too much noise and too little signal.
**Solution:** Curate a context window with only the files/symbols directly relevant to the task: function signatures, class definitions, relevant imports. Use static analysis to identify dependencies.
**Trade-offs:** Curation itself requires analysis; wrong curation leads to missing context errors.

---

## Curated File Context Window
**Maturity:** Best-Practice
**Problem:** Agents given full file contents when only a section is relevant waste context and get distracted.
**Solution:** Extract only the relevant section of each file (function, block, config key). Provide line numbers so the agent can request more context if needed.
**Trade-offs:** Section extraction requires semantic understanding of relevance.

---

## Dynamic Context Injection
**Maturity:** Established
**Problem:** Static system prompts can't adapt to the current state of the task.
**Solution:** At each step, inject dynamic context: current task state, recent outputs, available tools at this step, relevant retrieved documents. Context is assembled fresh each call.
**Trade-offs:** Assembly overhead; risk of injecting stale or conflicting context.

---

## Episodic Memory Retrieval & Injection
**Maturity:** Emerging
**Problem:** Agents have no memory across sessions — each conversation starts from zero.
**Solution:** Store past agent actions and observations as episodes. At session start, retrieve relevant past episodes based on current task similarity and inject them as context.
**Trade-offs:** Retrieval quality determines memory quality; stale episodes can mislead.

---

## Filesystem-Based Agent State
**Maturity:** Validated-in-Production
**Problem:** In-memory agent state is lost when a session ends or crashes.
**Solution:** All agent state (current task, progress, findings, decisions) is written to structured files. Agent reads state files at session start and writes updates continuously.
**Trade-offs:** File I/O overhead; concurrent writes can corrupt state without locking.
**HKP Example:** synthetic-data/ domain files, audit-log/

---

## Layered Configuration Context
**Maturity:** Established
**Problem:** Different tasks need different levels of configuration detail — showing all config to every agent is noisy.
**Solution:** Config organized in layers: global defaults, domain overrides, task-specific overrides. Each agent receives only the layers relevant to its scope.
**Trade-offs:** Layer precedence rules must be explicit; debugging config inheritance is tricky.

---

## Memory Synthesis from Execution Logs
**Maturity:** Emerging
**Problem:** Raw execution logs are too verbose to use as memory; summaries lose important details.
**Solution:** A synthesis agent periodically reads execution logs and extracts key facts, decisions, and patterns into a structured memory file. Future sessions load the synthesized memory, not raw logs.
**Trade-offs:** Synthesis can miss or misinterpret key events; synthesis itself costs tokens.

---

## Proactive Agent State Externalization
**Maturity:** Best-Practice
**Problem:** Agents keep important state only in their context window — which is lost when the session ends.
**Solution:** Agent proactively writes its state to external storage (files, database) at regular intervals and at each significant decision point. State is designed to be resumable.
**Trade-offs:** Requires defining what constitutes "significant state" — underspecified leads to bloated logs.
**HKP Example:** CLAUDE.md, memory/ folder, vault-structure.json

---

## Progressive Disclosure for Large Files
**Maturity:** Established
**Problem:** Large files can't fit in context; loading them fully wastes tokens on irrelevant sections.
**Solution:** Agent starts with a file summary/index. Requests specific sections on demand. Each section load is a separate context injection with targeted content only.
**Trade-offs:** Multiple round trips; agent may not know which section to request without seeing more.

---

## Prompt Caching via Exact Prefix Preservation
**Maturity:** Best-Practice
**Problem:** Repeating the same system prompt across many calls wastes compute and cost.
**Solution:** Structure prompts so that static content (system prompt, reference docs) always appears as an exact prefix. LLM providers cache identical prefixes, reducing cost by 80-90%.
**Trade-offs:** Requires strict prompt structure discipline; any prefix change busts the cache.

---

## Schema-Guided Graph Retrieval for Multi-Hop Reasoning
**Maturity:** Emerging
**Problem:** Simple vector retrieval fails for questions that require connecting information across multiple documents.
**Solution:** Build a knowledge graph from documents. Retrieval follows graph edges: start at the most relevant node, traverse relationships to gather connected context. Schema defines valid relationship types.
**Trade-offs:** Graph construction is expensive; schema design requires domain expertise.

---

## Self-Identity Accumulation
**Maturity:** Emerging
**Problem:** Agents in long tasks lose coherence about their own role and prior decisions.
**Solution:** Agent maintains a "self-identity" document: its current role, key decisions made, commitments given, active constraints. This is injected at the start of each prompt.
**Trade-offs:** Identity document can grow large; stale entries can constrain the agent inappropriately.

---

## Semantic Context Filtering Pattern
**Maturity:** Established
**Problem:** Naive keyword-based retrieval injects irrelevant context that confuses the agent.
**Solution:** Use embedding similarity to filter context candidates. Only inject context with cosine similarity above a threshold to the current task. Re-rank candidates before injection.
**Trade-offs:** Embedding quality determines filter quality; threshold tuning required per domain.

---

## Tool Search Lazy Loading
**Maturity:** Emerging
**Problem:** Loading all available tool schemas into context at once is expensive when only a few tools will be used.
**Solution:** Start with a tool index (names + one-line descriptions only). Agent requests full schema for a tool only when it decides to use it. Schema is injected on demand.
**Trade-offs:** Two-round-trip cost when agent needs a new tool; adds latency.

---

## Working Memory via TodoWrite
**Maturity:** Best-Practice
**Problem:** Agents working on multi-step tasks lose track of progress, completed steps, and next actions within a session.
**Solution:** Maintain an external todo list (file or structured object) as working memory. Agent reads current state, picks next item, executes, marks done. Todo list is the single source of truth for task state.
**Trade-offs:** Todo list can become stale if agent fails mid-step; requires cleanup on failure.
**HKP Example:** Claude Code TodoWrite tool usage
