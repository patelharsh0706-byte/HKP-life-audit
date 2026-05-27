# Orchestration & Control Patterns

Techniques for coordinating multi-agent systems, managing control flow, and designing robust agent architectures.

---

## Action-Selector Pattern
**Maturity:** Established
**Problem:** Agent must choose between multiple possible tools/actions but prompt injection could hijack the selection.
**Solution:** Separate the action selection step from execution. A dedicated selector agent evaluates options and returns a structured choice; a separate executor runs it. Neither has full context.
**Trade-offs:** More latency, more tokens — but significantly reduces prompt injection surface.

---

## Agent Modes by Model Personality
**Maturity:** Emerging
**Problem:** A single system prompt can't optimally handle creative tasks AND precise analytical tasks.
**Solution:** Define multiple "modes" (e.g. Creative, Analyst, Executor) with different temperatures and system prompts. Route queries to the right mode based on task type.
**Trade-offs:** More config overhead; mode misclassification can hurt quality.

---

## Agent-Driven Research
**Maturity:** Validated-in-Production
**Problem:** Research tasks require iterative search, synthesis, and follow-up — hard to do in a single prompt.
**Solution:** Agent loops: search → read → identify gaps → search again → synthesize. Each iteration refines the research plan.
**Trade-offs:** High token usage; needs a stopping condition to avoid infinite loops.

---

## Artifact-Driven Analysis Pipeline Orchestration
**Maturity:** Emerging
**Problem:** Complex pipelines lose state between steps; each agent starts from scratch.
**Solution:** Each agent step produces a named artifact (file, JSON blob) that the next step reads. Artifacts are the contract between stages.
**Trade-offs:** Artifact schema must be stable; adds file I/O overhead.

---

## Autonomous Workflow Agent Architecture
**Maturity:** Validated-in-Production
**Problem:** Repetitive multi-step workflows (e.g. PR review, data ingestion) require constant human orchestration.
**Solution:** Define the full workflow as a state machine. Agent transitions between states, takes actions, and only surfaces to human when it hits an ambiguous state.
**Trade-offs:** Debugging state machine failures is hard; requires good logging.

---

## Budget-Aware Model Routing with Hard Cost Caps
**Maturity:** Emerging
**Problem:** Running expensive models for every task burns budget quickly.
**Solution:** Route simple tasks to cheaper/smaller models, complex tasks to frontier models. Set hard token/cost caps per request; fail gracefully if exceeded.
**Trade-offs:** Requires cost instrumentation; routing heuristics may misclassify task complexity.

---

## Burn the Boats
**Maturity:** Proposed
**Problem:** Agent keeps revisiting abandoned approaches, wasting tokens on dead ends.
**Solution:** Once a path is explicitly abandoned, write it to a "dead-ends" list in state. Subsequent prompts inject this list: "Do not retry these approaches."
**Trade-offs:** Risk of prematurely closing off approaches that could work with slight modification.

---

## Capability-Escrow-Receipt
**Maturity:** Proposed
**Problem:** In multi-agent systems, an agent claims to have done something but there's no verification.
**Solution:** Each agent action produces a cryptographically signed receipt. Downstream agents check the receipt before proceeding. Escrow holds disputed actions until resolved.
**Trade-offs:** Complex to implement; adds latency; receipt verification requires infrastructure.

---

## Conditional Parallel Tool Execution
**Maturity:** Established
**Problem:** Sequential tool calls for independent data sources wastes latency.
**Solution:** Identify which tool calls are independent (no data dependency) and execute them in parallel. Merge results before next step.
**Trade-offs:** Parallel errors are harder to handle; requires dependency analysis upfront.

---

## Continuous Autonomous Task Loop Pattern
**Maturity:** Validated-in-Production
**Problem:** Long-running tasks (days/weeks) can't fit in a single context window.
**Solution:** Agent runs in a loop: read state from file → take next action → write updated state → sleep → repeat. State file is the memory across loop iterations.
**Trade-offs:** Needs robust stopping conditions; runaway loops can be expensive.

---

## Cross-Cycle Consensus Relay
**Maturity:** Proposed
**Problem:** In multi-agent systems, agents make conflicting decisions across cycles without awareness of each other.
**Solution:** A consensus relay agent aggregates decisions from all agents at the end of each cycle, resolves conflicts, and broadcasts the canonical state for the next cycle.
**Trade-offs:** Consensus relay is a bottleneck; adds a full LLM call per cycle.

---

## Custom Sandboxed Background Agent
**Maturity:** Validated-in-Production
**Problem:** Long-running or risky agent tasks shouldn't block the main thread or have access to production systems.
**Solution:** Spawn background agents in isolated sandboxes (Docker, VMs) with restricted file and network access. Results are surfaced back via a message queue.
**Trade-offs:** Infrastructure overhead; sandbox setup time adds latency.

---

## Declarative Multi-Agent Topology Definition
**Maturity:** Best-Practice
**Problem:** Multi-agent systems become spaghetti when agent relationships are implicit in code.
**Solution:** Define the entire agent topology in a single config file (JSON/YAML): agents, their roles, who reports to whom, what data each can access. Code reads this config, doesn't hardcode relationships.
**Trade-offs:** Config can drift from code; needs validation tooling.
**HKP Example:** vault-structure.json

---

## Deterministic Zero-LLM Orchestration
**Maturity:** Established
**Problem:** Using LLMs to decide routing and orchestration is expensive and non-deterministic.
**Solution:** Orchestration layer is pure code (no LLM calls). Only leaf-node tasks use LLMs. The routing, sequencing, and error handling is deterministic.
**Trade-offs:** Less flexible to novel query types; requires upfront classification logic.

---

## Discrete Phase Separation
**Maturity:** Established
**Problem:** Mixing planning, execution, and verification in one prompt leads to confused outputs.
**Solution:** Enforce strict phases: Phase 1 = plan only (no action), Phase 2 = execute only (no planning), Phase 3 = verify only. Each phase has its own prompt and context.
**Trade-offs:** Rigid; some tasks naturally interleave planning and execution.

---

## Disposable Scaffolding Over Durable Features
**Maturity:** Emerging
**Problem:** Agents build elaborate scaffolding (helper scripts, temp files) that outlives its usefulness and clutters the environment.
**Solution:** Any scaffolding created during a task is tagged as disposable. A cleanup step at the end removes all tagged artifacts. Only outputs explicitly marked as durable are kept.
**Trade-offs:** Risk of removing something needed; requires clear tagging discipline.

---

## Distributed Execution with Cloud Workers
**Maturity:** Validated-in-Production
**Problem:** Single-machine agent execution bottlenecks on CPU/memory for parallel workloads.
**Solution:** Dispatch sub-tasks to cloud workers (Lambda, Cloud Run, etc.). Orchestrator collects results asynchronously. Enables near-infinite horizontal scaling.
**Trade-offs:** Network latency; cold start times; complex error handling across distributed workers.

---

## Dual LLM Pattern
**Maturity:** Best-Practice
**Problem:** Prompt injection attacks can compromise an agent by embedding malicious instructions in user content.
**Solution:** Use two LLMs: a quarantined LLM that processes untrusted content (user input, web pages), and a privileged LLM that handles trusted system operations. The quarantined LLM cannot directly trigger privileged actions.
**Trade-offs:** 2× model costs; adds latency; boundary enforcement requires careful design.

---

## Economic Value Signaling in Multi-Agent Networks
**Maturity:** Proposed
**Problem:** In large agent networks, agents don't know the economic value/priority of tasks they're asked to do.
**Solution:** Each task carries a value signal (urgency, business impact score). Agents prioritize high-value tasks and can refuse or defer low-value work when under load.
**Trade-offs:** Value signals can be gamed; requires a trusted source for value assignment.

---

## Explicit Posterior-Sampling Planner
**Maturity:** Proposed
**Problem:** Greedy planning (always pick the best next step) leads to locally optimal but globally suboptimal plans.
**Solution:** Sample multiple possible plans from the LLM (temperature > 0), score each against a goal function, then execute the highest-scoring plan.
**Trade-offs:** Multiple plan generations are expensive; scoring function design is non-trivial.

---

## Factory over Assistant
**Maturity:** Best-Practice
**Problem:** "Assistant" agents are reactive and shallow — they answer questions but don't produce durable outputs.
**Solution:** Design agents as factories: they take inputs and produce structured, versioned artifacts (reports, configs, code) rather than conversational responses. Outputs are stored, not just displayed.
**Trade-offs:** Requires artifact schema design upfront; less conversational UX.

---

## Feature List as Immutable Contract
**Maturity:** Emerging
**Problem:** Agents drift from requirements during long tasks — gradually changing scope without explicit approval.
**Solution:** At task start, agent generates a feature list. This list is locked and injected into every subsequent prompt. Any deviation requires explicit contract amendment (user approval).
**Trade-offs:** Rigid for exploratory tasks; amendment process adds friction.

---

## Hybrid LLM/Code Workflow Coordinator
**Maturity:** Validated-in-Production
**Problem:** Full LLM orchestration is expensive; full code orchestration is inflexible.
**Solution:** Use code for deterministic routing, sequencing, and data passing. Use LLM only for decision points that require language understanding or judgment.
**Trade-offs:** Requires identifying which decisions need LLM vs code — a design judgment call.

---

## Inference-Time Scaling
**Maturity:** Validated-in-Production
**Problem:** Harder problems don't get better results just by using a bigger model — they need more compute at inference time.
**Solution:** Allocate more tokens/steps to harder tasks: longer chain-of-thought, more sampling iterations, more verification passes. Scale compute based on task difficulty signal.
**Trade-offs:** Difficulty estimation adds overhead; can over-invest in tasks that don't need it.

---

## Initializer-Maintainer Dual Agent Architecture
**Maturity:** Emerging
**Problem:** Setting up a system and maintaining it over time require different reasoning styles.
**Solution:** Initializer agent does the one-time setup (creates files, establishes schema, seeds data). Maintainer agent handles ongoing updates with awareness of existing state.
**Trade-offs:** Handoff between agents requires clear state documentation.

---

## Inversion of Control
**Maturity:** Established
**Problem:** Agents that call everything directly become tightly coupled and hard to test.
**Solution:** Agents declare what they need (tools, data, other agents) and an orchestration layer injects the dependencies. Agent code doesn't know which specific implementation it gets.
**Trade-offs:** More abstraction; dependency injection framework adds complexity.

---

## Iterative Multi-Agent Brainstorming
**Maturity:** Emerging
**Problem:** Single-agent brainstorming converges too quickly on the first reasonable idea.
**Solution:** Multiple agents independently generate ideas, then critique each other's ideas, then synthesize. Diversity of initial generation prevents premature convergence.
**Trade-offs:** High token cost; requires a synthesis step that can itself be biased.

---

## Lane-Based Execution Queueing
**Maturity:** Emerging
**Problem:** Mix of fast/slow and high/low priority tasks creates head-of-line blocking.
**Solution:** Separate execution lanes by task type (fast lane, slow lane, critical lane). Each lane has its own queue and worker pool. Tasks are routed to lanes at intake.
**Trade-offs:** Lane starvation if one lane is always full; overhead of lane management.

---

## Language Agent Tree Search (LATS)
**Maturity:** Emerging
**Problem:** Greedy single-path agent execution fails on tasks with many valid solution paths.
**Solution:** Agent explores a tree of possible actions (like MCTS). At each node, it samples multiple next actions, executes the most promising, and backtracks when paths fail.
**Trade-offs:** Exponential compute in worst case; requires a reliable value function to prune the tree.

---

## LLM Map-Reduce Pattern
**Maturity:** Validated-in-Production
**Problem:** Documents or datasets too large for a single context window can't be processed in one LLM call.
**Solution:** Map phase: split input into chunks, process each independently. Reduce phase: aggregate chunk outputs into a final answer.
**Trade-offs:** Aggregation quality depends on chunk independence; cross-chunk reasoning is lost.

---

## Multi-Model Orchestration for Complex Edits
**Maturity:** Validated-in-Production
**Problem:** A single model isn't optimal for all sub-tasks in a complex editing pipeline.
**Solution:** Use specialized models for each sub-task: fast model for classification, powerful model for generation, cheap model for validation. Orchestrator routes between them.
**Trade-offs:** Model API management complexity; output format mismatches between models.

---

## Opponent Processor / Multi-Agent Debate Pattern
**Maturity:** Emerging
**Problem:** Single-agent answers lack critical scrutiny — the agent argues for its first answer.
**Solution:** Two agents debate: one argues for the proposed answer, one argues against. A judge agent evaluates the debate and produces a final verdict.
**Trade-offs:** 3× cost; debate can be superficial if agents don't have access to new information.

---

## Oracle and Worker Multi-Model Approach
**Maturity:** Validated-in-Production
**Problem:** Using a frontier model for every task is wasteful; using a weak model everywhere produces poor results.
**Solution:** Oracle (large, expensive model) handles complex reasoning and planning. Workers (small, cheap models) handle execution. Oracle only activates for decisions that require judgment.
**Trade-offs:** Oracle/worker boundary is a design judgment; misrouting is costly.

---

## Parallel Tool Call Learning
**Maturity:** Established
**Problem:** Models default to sequential tool calls even when parallelism is safe.
**Solution:** Explicitly prompt the model to identify parallelizable tool calls and batch them. Fine-tune or few-shot with examples of parallel tool usage.
**Trade-offs:** Parallel errors are harder to debug; not all tool call combinations are safe to parallelize.

---

## Plan-Then-Execute Pattern
**Maturity:** Best-Practice
**Problem:** Agents that plan and execute simultaneously produce incoherent actions — they execute before fully thinking through consequences.
**Solution:** Strict two-phase: Phase 1 = produce a complete plan (numbered steps, expected outcomes). Phase 2 = execute each step in order, checking against the plan.
**Trade-offs:** Plan can be wrong; rigid plan following fails when environment changes mid-execution.

---

## Planner-Worker Separation for Long-Running Agents
**Maturity:** Validated-in-Production
**Problem:** Long-running agents lose their plan in the context window as execution fills it up.
**Solution:** Separate planner agent (maintains the plan, tracks progress) from worker agent (executes individual steps). Planner has a compressed context; worker has focused task context.
**Trade-offs:** Planner/worker communication overhead; plan-reality divergence requires reconciliation.

---

## Progressive Autonomy with Model Evolution
**Maturity:** Emerging
**Problem:** New agent deployments are risky — giving full autonomy immediately can cause damage.
**Solution:** Start with human-in-the-loop for all decisions. Gradually remove approval gates as the agent demonstrates reliability on each decision type. Track approval-override rate to decide when to automate.
**Trade-offs:** Slow to reach full autonomy; requires good metrics on agent reliability per decision type.

---

## Progressive Complexity Escalation
**Maturity:** Emerging
**Problem:** Starting with the hardest version of a task leads to over-engineered solutions.
**Solution:** Agent starts with the simplest possible solution, verifies it works, then adds complexity only if needed. Each escalation is a deliberate step, not a default.
**Trade-offs:** Multiple escalation iterations add latency; simple solutions may not generalize.

---

## Recursive Best-of-N Delegation
**Maturity:** Proposed
**Problem:** Single best-of-N sampling at one level doesn't explore the full solution space.
**Solution:** Apply best-of-N at multiple levels recursively: sample N plans → for each plan sample N implementations → for each implementation sample N verifications. Select the best path through the tree.
**Trade-offs:** Exponential cost; requires careful pruning to be practical.

---

## Self-Rewriting Meta-Prompt Loop
**Maturity:** Experimental-but-Awesome
**Problem:** Static system prompts degrade in quality as the task domain evolves.
**Solution:** Agent periodically evaluates its own system prompt against recent performance, proposes edits, and — with human approval — updates its own prompt for future runs.
**Trade-offs:** Risk of prompt drift toward degenerate behavior; requires human oversight at each update.

---

## Signal-Driven Agent Activation
**Maturity:** Emerging
**Problem:** Polling-based agent activation wastes compute and adds latency.
**Solution:** Agents activate on signals (webhook, file change, queue message, schedule) rather than polling. Each agent listens for its specific trigger signal.
**Trade-offs:** Signal infrastructure overhead; missed signals cause silent failures.

---

## Specification-Driven Agent Development
**Maturity:** Best-Practice
**Problem:** Agents built without upfront specs are hard to test and tend to drift from intent.
**Solution:** Write the spec first (inputs, outputs, constraints, failure modes). Agent system prompt is derived from the spec. Tests are derived from the spec. Spec is the source of truth.
**Trade-offs:** Spec-writing takes time upfront; specs can be incomplete for novel tasks.

---

## Stop Hook Auto-Continue Pattern
**Maturity:** Emerging
**Problem:** Long-running agents stop unnecessarily when they hit ambiguous states, requiring human intervention for trivial decisions.
**Solution:** Define a set of safe auto-continue conditions. When agent would normally stop, check against conditions. If safe, auto-continue with a logged rationale. Only truly ambiguous states surface to human.
**Trade-offs:** Risk of auto-continuing past a state that needed human review.

---

## Sub-Agent Spawning
**Maturity:** Best-Practice
**Problem:** A single agent handling complex multi-domain tasks becomes a god-object with degraded performance.
**Solution:** Coordinator agent decomposes tasks and spawns specialized sub-agents for each subtask. Sub-agents have scoped context and tools. Coordinator aggregates results.
**Trade-offs:** Spawning overhead; result aggregation quality depends on coordinator's synthesis ability.
**HKP Example:** Chief of Staff → 15 domain specialists

---

## Subject Hygiene for Task Delegation
**Maturity:** Established
**Problem:** Delegated tasks accumulate context from the parent that pollutes the sub-agent's reasoning.
**Solution:** When delegating, strip all irrelevant context. Sub-agent prompt contains only: task definition, required inputs, expected output format. Nothing else from parent context.
**Trade-offs:** May strip context that was actually relevant; requires careful context distillation.

---

## Swarm Migration Pattern
**Maturity:** Proposed
**Problem:** Large-scale refactors or migrations require making consistent changes across thousands of files.
**Solution:** Deploy a swarm of identical agents, each assigned a non-overlapping subset of files. Central coordinator tracks progress and handles conflicts when agents produce inconsistent outputs.
**Trade-offs:** Conflict resolution is complex; swarm coordination overhead at scale.

---

## Three-Stage Perception Architecture
**Maturity:** Emerging
**Problem:** Agents that process raw inputs directly are sensitive to noise and format variations.
**Solution:** Stage 1: perception (raw input → structured representation). Stage 2: reasoning (structured input → decision). Stage 3: action (decision → concrete output). Each stage is a separate prompt/model.
**Trade-offs:** Three LLM calls per action; perception errors propagate through all stages.

---

## Tool Capability Compartmentalization
**Maturity:** Best-Practice
**Problem:** Giving agents access to all tools increases blast radius of mistakes and prompt injection attacks.
**Solution:** Each agent gets only the tools it needs for its specific role. Tool access is defined in agent config, not at runtime. No agent has access to tools outside its domain.
**Trade-offs:** Requires upfront tool access planning; may need reconfiguration as agent scope evolves.
**HKP Example:** read_access scoping in vault-structure.json

---

## Tool Selection Guide
**Maturity:** Established
**Problem:** Agents with many tools available often pick the wrong one, especially when tools have overlapping functionality.
**Solution:** System prompt includes a decision tree or priority order for tool selection: "Use X when Y, use Z when W, never use A when B is available."
**Trade-offs:** Guide can become stale as tools evolve; overly prescriptive guides reduce agent flexibility.

---

## Tree-of-Thought Reasoning
**Maturity:** Established
**Problem:** Linear chain-of-thought fails on problems that require exploring multiple solution branches.
**Solution:** Agent explicitly generates multiple reasoning branches at each decision point, evaluates each branch, and selects the most promising path forward.
**Trade-offs:** High token cost; branch evaluation quality depends on the model's self-assessment accuracy.

---

## Workspace-Native Multi-Agent Orchestration
**Maturity:** Validated-in-Production
**Problem:** Multi-agent systems built outside the workspace (separate services, APIs) have high integration overhead.
**Solution:** Agents operate directly in the workspace (filesystem, git repo) using native tools. Coordination happens via shared files and conventions, not external message buses.
**Trade-offs:** File-based coordination has race conditions at scale; works best for sequential or low-concurrency workflows.
