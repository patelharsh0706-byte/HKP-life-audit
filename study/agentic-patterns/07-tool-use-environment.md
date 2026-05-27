# Tool Use & Environment Patterns

Patterns optimizing how agents discover, select, and interact with tools and their execution environments.

---

## Agent SDK for Programmatic Control
**Maturity:** Validated-in-Production
**Problem:** Agents controlled only through chat interfaces can't be integrated into programmatic workflows and pipelines.
**Solution:** Expose agent capabilities as an SDK: programmatic session management, structured input/output, event streaming, tool call interception. Developers can build on top of agents as infrastructure.
**Trade-offs:** SDK surface area requires versioning and maintenance; programmatic usage may expose capabilities not safe for all callers.

---

## Agent-First Tool Discovery
**Maturity:** Emerging
**Problem:** Agents given a flat list of all available tools are overwhelmed and pick suboptimally.
**Solution:** Tools are organized in a discoverable hierarchy. Agent starts with a tool index, searches for tools relevant to its task, then loads only the tools it needs. Discovery is itself a tool call.
**Trade-offs:** Discovery adds round-trip overhead; agents may not discover tools they would benefit from.

---

## Agent-First Tooling and Logging
**Maturity:** Best-Practice
**Problem:** Tools built for humans (GUIs, interactive CLIs) are difficult for agents to use reliably.
**Solution:** Design tools with agent-first APIs: structured inputs/outputs, machine-readable error messages, idempotent operations, deterministic behavior. Every tool call is logged with full context.
**Trade-offs:** Dual-mode tools (human + agent) are harder to maintain; agent-first design may sacrifice human usability.

---

## Agentic Search Over Vector Embeddings
**Maturity:** Established
**Problem:** Keyword search misses semantically relevant documents; full LLM re-reading of all documents is too expensive.
**Solution:** Embed documents and queries into vector space. Agent searches by semantic similarity, not keywords. Retrieve top-K most similar chunks, inject only those into context.
**Trade-offs:** Embedding quality determines retrieval quality; embedding infrastructure adds operational overhead; exact matches can be missed by semantic search.

---

## AI Web Search Agent Loop
**Maturity:** Validated-in-Production
**Problem:** Single web search queries miss relevant information that requires iterative refinement.
**Solution:** Agent runs a search loop: query → read results → identify gaps → refine query → search again. Continues until confidence threshold is met or max iterations reached.
**Trade-offs:** High latency; token-expensive; needs a stopping condition; risk of getting stuck in refinement loops.

---

## CLI-First Skill Design
**Maturity:** Best-Practice
**Problem:** Agents using GUI-only tools require computer vision or browser automation, which is fragile and slow.
**Solution:** All agent skills are designed around CLI interfaces: scripts, command-line tools, file I/O. If a GUI tool exists, wrap it with a CLI adapter. CLI operations are predictable, scriptable, and fast.
**Trade-offs:** CLI wrappers for GUI tools may not expose all functionality; CLI design requires more upfront work.
**HKP Example:** skills/*.yaml design, Claude Code CLI interface

---

## CLI-Native Agent Orchestration
**Maturity:** Validated-in-Production
**Problem:** Agent orchestration through web APIs has cold starts, authentication overhead, and availability dependencies.
**Solution:** Orchestrate agents entirely through CLI tools: scripts, file-based message passing, process spawning. No external service dependencies. Runs anywhere that has a shell.
**Trade-offs:** Less observable than API-based orchestration; harder to scale across machines; no built-in retry/queueing.

---

## Code Mode MCP Tool Interface Improvement Pattern
**Maturity:** Emerging
**Problem:** MCP tools designed for text responses don't work well when agents need to produce code or structured data.
**Solution:** MCP tools have separate response modes: text mode (for explanations) and code mode (for structured/executable outputs). Agent selects mode based on task type. Code mode outputs are validated against schemas.
**Trade-offs:** Dual-mode tools are more complex to implement; mode selection adds a decision step.

---

## Code-Over-API Pattern
**Maturity:** Best-Practice
**Problem:** Calling external APIs directly from agent prompts makes behavior opaque and hard to audit.
**Solution:** Agent writes code to perform operations rather than calling APIs directly. Code is inspectable, testable, and version-controlled. API calls happen inside the code, not from the agent directly.
**Trade-offs:** Code execution environment required; generated code may have bugs that direct API calls wouldn't; adds a code generation step.

---

## Code-Then-Execute Pattern
**Maturity:** Validated-in-Production
**Problem:** Agents that mix reasoning and execution in the same step produce confused outputs.
**Solution:** Strict separation: agent first writes all the code needed for a task (without executing), then executes in a single batch. Review step between write and execute is optional but possible.
**Trade-offs:** Batch execution means errors in step 3 require rewriting steps 3-N; less interactive debugging.

---

## Dual-Use Tool Design
**Maturity:** Emerging
**Problem:** Tools built only for agents are unusable by humans, and vice versa — teams maintain two versions.
**Solution:** Design tools that work well for both humans and agents: human-readable help text + machine-parseable structured output, interactive mode + batch mode, human error messages + structured error codes.
**Trade-offs:** Dual-use design is more complex; trade-offs between human UX and agent UX must be navigated explicitly.

---

## Dynamic Code Injection (On-Demand File Fetch)
**Maturity:** Established
**Problem:** Pre-loading all code into context is wasteful; agents don't know in advance which code they'll need.
**Solution:** Agent starts with a code index (file names + function signatures). When it needs a specific function, it fetches the full implementation on demand via a tool call. Context grows only as needed.
**Trade-offs:** Multiple fetch round trips add latency; agent may fetch code it doesn't actually need.

---

## Egress Lockdown (No-Exfiltration Channel)
**Maturity:** Emerging
**Problem:** Agents with network access can exfiltrate sensitive data to external destinations.
**Solution:** Agent network access is restricted to an allowlist of approved endpoints. All other outbound connections are blocked at the network level, not just in prompt. Egress attempts to non-approved endpoints are logged and alerted.
**Trade-offs:** Allowlist maintenance overhead; overly restrictive rules break legitimate functionality; network-level enforcement requires infrastructure.

---

## Intelligent Bash Tool Execution
**Maturity:** Best-Practice
**Problem:** Agents running Bash commands blindly can cause unintended system changes or expose sensitive information.
**Solution:** Bash execution layer adds: command parsing before execution, risk classification (read-only vs. destructive), timeout enforcement, output sanitization, and structured logging of every command and its result.
**Trade-offs:** Parsing layer adds latency; complex commands may be misclassified; sanitization can strip output the agent needs.

---

## LLM-Friendly API Design
**Maturity:** Emerging
**Problem:** APIs designed for human developers have inconsistent naming, complex authentication flows, and verbose responses that confuse LLM agents.
**Solution:** Design APIs with LLM agents as primary consumers: consistent naming, self-describing endpoints, structured error messages, minimal authentication complexity, responses trimmed to what agents actually need.
**Trade-offs:** LLM-friendly design may sacrifice flexibility that human developers want; dual audiences require trade-offs.

---

## MCP Pattern Injection
**Maturity:** Emerging
**Problem:** Model Context Protocol (MCP) servers expose raw tool capabilities without usage patterns or examples.
**Solution:** Inject MCP usage patterns alongside tool schemas: common combinations, example calls, anti-patterns to avoid. Agent learns not just what tools exist but how to use them effectively.
**Trade-offs:** Pattern injection increases context size; patterns can become stale as tool behavior evolves.

---

## Multi-Platform Communication Aggregation
**Maturity:** Validated-in-Production
**Problem:** Agents that need to communicate across platforms (Slack, email, GitHub) must implement separate integrations for each.
**Solution:** A communication aggregation layer provides a unified API for all platforms. Agent calls one tool with platform parameter. Aggregator handles platform-specific formatting, authentication, and delivery.
**Trade-offs:** Aggregator is a single point of failure; platform-specific features may not be expressible in the unified API.

---

## Multi-Platform Webhook Triggers
**Maturity:** Established
**Problem:** Agents that poll for new events waste compute and have high latency.
**Solution:** Agents are triggered by webhooks from each platform (GitHub PR event, Slack message, calendar event). Event payloads are normalized to a standard format before reaching the agent.
**Trade-offs:** Webhook infrastructure maintenance; missed webhooks cause silent failures; webhook security (signature verification) required.

---

## Patch Steering via Prompted Tool Selection
**Maturity:** Emerging
**Problem:** Agents given many file editing tools make inconsistent choices (sometimes rewrite whole file, sometimes make targeted edits).
**Solution:** System prompt includes explicit guidance: "prefer Edit over Write for existing files; use Write only for new files." Tool selection is guided, not free-form.
**Trade-offs:** Guidance can become outdated; overly prescriptive guidance prevents agent from using the best tool for edge cases.

---

## Progressive Tool Discovery
**Maturity:** Emerging
**Problem:** Exposing all tools at once overwhelms the agent and leads to suboptimal selections.
**Solution:** Agent starts with core tools only. As task complexity increases, new tools are progressively unlocked. Tool unlocking is triggered by task phase changes, not by agent request.
**Trade-offs:** Agent may not know a better tool exists; unlocking logic must be maintained; less transparent to the agent what's available.

---

## Shell Command Contextualization
**Maturity:** Established
**Problem:** Agents running shell commands in isolation don't understand the environment state they're operating in.
**Solution:** Before each shell command, inject current environment context: working directory, relevant environment variables, recent command history, current file states. Agent commands are context-aware.
**Trade-offs:** Context injection adds overhead; environment state can be stale by the time the command runs.

---

## Static Service Manifest for Agents
**Maturity:** Emerging
**Problem:** Agents discover available services at runtime, leading to inconsistent behavior when services are unavailable.
**Solution:** Maintain a static manifest of all services an agent can access: names, endpoints, capabilities, current health status. Manifest is loaded at agent startup. Agent checks manifest before attempting service calls.
**Trade-offs:** Manifest requires maintenance; health status in manifest may be stale; services not in manifest are inaccessible even if running.

---

## Tool Use Steering via Prompting
**Maturity:** Best-Practice
**Problem:** Without guidance, agents use tools inconsistently — sometimes using a tool, sometimes trying to reason from memory.
**Solution:** System prompt includes explicit tool use policies: "always use search before answering factual questions", "never guess file contents — always read the file", "use the structured output tool, not free-form text".
**Trade-offs:** Policies can be too rigid; edge cases require deviation from policy; policy enforcement competes with instruction following.

---

## Unified Tool Gateway
**Maturity:** Emerging
**Problem:** Agents with many tools have scattered authentication, logging, and error handling across each tool integration.
**Solution:** All tool calls go through a single gateway that provides: unified authentication, centralized logging, rate limiting, retry logic, and error normalization. Tools behind the gateway are simpler to build.
**Trade-offs:** Gateway is a single point of failure; adds latency to all tool calls; gateway maintenance becomes critical path.

---

## Virtual Machine Operator Agent
**Maturity:** Experimental-but-Awesome
**Problem:** Complex multi-step computer tasks (navigating GUIs, running programs) require an agent that can operate a full computer environment.
**Solution:** Agent controls a VM via screenshots + input actions (keyboard, mouse). Vision model interprets screen state. Agent plans and executes actions to complete tasks that require a full desktop environment.
**Trade-offs:** Extremely slow (screenshot + vision + action loop); expensive; fragile to UI changes; only necessary when no CLI/API alternative exists.

---

## Visual AI Multimodal Integration
**Maturity:** Emerging
**Problem:** Agent systems that only handle text miss information available in images, diagrams, and visual interfaces.
**Solution:** Integrate vision capabilities into the agent pipeline. Screenshots, diagrams, charts, and images are first-class inputs. Vision model extracts structured information that text models can use.
**Trade-offs:** Vision models are slower and more expensive than text models; structured extraction from images is less reliable than from text.
