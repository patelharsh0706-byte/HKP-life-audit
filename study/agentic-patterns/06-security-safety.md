# Security & Safety Patterns

Protective patterns for keeping agent systems safe, auditable, and resistant to misuse in production.

---

## Cryptographic Governance Audit Trail
**Maturity:** Emerging
**Problem:** Agent action logs can be tampered with — there's no way to prove an agent took a specific action at a specific time.
**Solution:** Each agent action produces a signed receipt with: action hash, timestamp, agent identity, inputs, outputs. Receipts are chained (each includes hash of previous). Tampering breaks the chain.
**Trade-offs:** Key management complexity; adds latency per action; storage overhead for receipt chain.

---

## Denial Tracking & Permission Escalation
**Maturity:** Established
**Problem:** When agents are denied access, denials are silently dropped — patterns of repeated denial aren't visible.
**Solution:** Log every denied action: what was requested, by which agent, why denied, at what time. Aggregate denials to surface permission gaps vs. malicious attempts. Legitimate gaps trigger permission escalation review.
**Trade-offs:** Denial logging storage overhead; false positives in malicious-vs-legitimate classification.

---

## Deterministic Security Scanning Build Loop
**Maturity:** Validated-in-Production
**Problem:** Agent-generated code can introduce security vulnerabilities that aren't caught before merge.
**Solution:** Every code generation step is followed by a deterministic security scan (SAST tools, dependency checks). Scan results are fed back to the agent as structured findings. Agent must resolve all critical findings before output is accepted.
**Trade-offs:** False positive rate of SAST tools can block valid code; adds latency; some vulnerabilities aren't caught by SAST.

---

## Deterministic Threat Rule Scanning
**Maturity:** Established
**Problem:** LLM-based security evaluation is non-deterministic — the same code might pass one day and fail the next.
**Solution:** Security checks use deterministic rule engines (regex, AST analysis, known-pattern matching) rather than LLM judgment. LLM is used only for explaining findings, not making pass/fail decisions.
**Trade-offs:** Rule-based scanning misses novel threat patterns; rules require maintenance as threat landscape evolves.

---

## External Credential Sync
**Maturity:** Established
**Problem:** Agents that store credentials in their context or config files create secret exposure risks.
**Solution:** Agents never hold credentials directly. Credentials are fetched from a secrets manager (Vault, AWS Secrets Manager) at runtime, used for the minimum necessary duration, then discarded. Never logged.
**Trade-offs:** Secrets manager becomes a critical dependency; rotation requires careful coordination.

---

## Hook-Based Safety Guard Rails for Autonomous Code Agents
**Maturity:** Validated-in-Production
**Problem:** Autonomous code agents can take irreversible actions (delete files, push to prod, send emails) before safety checks can intervene.
**Solution:** Safety hooks intercept all agent actions before execution. Hooks check: is this action in the approved list? Is it reversible? Does it exceed scope? Block and surface to human if any check fails.
**Trade-offs:** Hooks add latency to every action; overly aggressive hooks block legitimate agent actions; hooks must be updated as agent capabilities expand.
**HKP Example:** Claude Code permission system (approve/deny tool calls)

---

## Isolated VM per RL Rollout
**Maturity:** Validated-in-Production
**Problem:** RL training rollouts that execute code can cause cross-contamination between training episodes.
**Solution:** Each RL rollout gets a fresh, isolated VM. VM is destroyed after rollout completes. No state persists between episodes. Ensures each rollout starts from a clean environment.
**Trade-offs:** VM provisioning overhead (cold start); significant infrastructure cost at scale; requires VM orchestration platform.

---

## Non-Custodial Spending Controls
**Maturity:** Emerging
**Problem:** Agents with access to financial APIs can make unauthorized transactions.
**Solution:** Agent never holds funds or payment credentials directly. All financial actions go through a non-custodial proxy that enforces: per-transaction limits, whitelist of permitted recipients, human approval above a threshold.
**Trade-offs:** Proxy becomes a bottleneck; approval latency for large transactions; proxy is a high-value attack target.

---

## PII Tokenization
**Maturity:** Best-Practice
**Problem:** Agent prompts containing PII (names, emails, SSNs) expose sensitive data to LLM providers and logs.
**Solution:** Before injecting into prompts, replace PII with opaque tokens (e.g. PERSON_001, EMAIL_002). Agent operates on tokenized data. De-tokenize only in the final output layer, never in intermediate steps.
**Trade-offs:** Tokenization must be consistent across a session; complex PII like addresses requires entity resolution; some reasoning requires actual values (e.g. date calculations on birthdates).

---

## Policy-Gated Tool Proxy
**Maturity:** Best-Practice
**Problem:** Agents with direct tool access can call any tool without policy enforcement.
**Solution:** All tool calls go through a proxy that enforces policy: is this agent allowed to call this tool? With these parameters? At this time? Proxy logs all calls and denials centrally.
**Trade-offs:** Proxy is a single point of failure; adds latency; policy rules require ongoing maintenance.
**HKP Example:** read_access scoping in vault-structure.json limits each specialist to its domain.

---

## Sandboxed Tool Authorization
**Maturity:** Established
**Problem:** Agents inherit all tool permissions from their environment, including tools they should never use.
**Solution:** Each agent runs in a sandbox with an explicit allowlist of authorized tools. Attempting to call an unauthorized tool raises an error and is logged. Authorization is defined in agent config, not code.
**Trade-offs:** Allowlist management overhead; overly restrictive sandboxes block legitimate tool use.

---

## Soulbound Identity Verification
**Maturity:** Proposed
**Problem:** In multi-agent systems, a compromised agent can impersonate another agent and inherit its permissions.
**Solution:** Each agent has a cryptographic identity (keypair) that is bound to its definition at creation. All inter-agent messages are signed. Receiving agents verify signatures before accepting instructions.
**Trade-offs:** Key management infrastructure required; adds latency to all inter-agent communication; key compromise is catastrophic.

---

## Transitive Vouch-Chain Trust
**Maturity:** Proposed
**Problem:** In large agent networks, establishing trust between agents that have never directly interacted requires a trusted authority.
**Solution:** Agents can vouch for each other transitively: A trusts B, B trusts C, therefore A has basis to trust C (with reduced confidence per hop). Trust degrades with chain length. Circular vouching is rejected.
**Trade-offs:** Complex trust graph management; trust chain can be manipulated if one node is compromised; long chains have low effective trust.

---

## Zero-Trust Agent Mesh
**Maturity:** Emerging
**Problem:** Agent systems default to implicit trust between agents in the same system — a compromised agent can pivot to others.
**Solution:** Apply zero-trust principles: every agent-to-agent call requires authentication and authorization, regardless of network location. No implicit trust based on being in the same system. Every call is logged and auditable.
**Trade-offs:** Significant authentication overhead; complex to implement in existing agent systems; can reduce inter-agent communication speed substantially.
