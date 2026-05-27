# Learning & Adaptation Patterns

Patterns enabling agents and agent systems to improve over time through experience, feedback, and self-modification.

---

## Agent Reinforcement Fine-Tuning (Agent RFT)
**Maturity:** Emerging
**Problem:** Base models are not optimized for agentic behavior — they treat every step as independent rather than reasoning about long-horizon consequences.
**Solution:** Fine-tune models specifically on agentic trajectories using RL. Reward signals come from task completion, not just token-level quality. Model learns to plan across multiple steps.
**Trade-offs:** Requires large amounts of agentic trajectory data; fine-tuning is expensive; model can overfit to specific task distributions.
**Source:** OpenAI Agent RFT research (2025)

---

## Compounding Engineering Pattern
**Maturity:** Validated-in-Production
**Problem:** Engineering improvements are one-off — each improvement doesn't make future improvements easier.
**Solution:** Each engineering task leaves behind: better tooling, better tests, better documentation, and better agent prompts. The system is designed so each improvement compounds. Agent explicitly asks: "what artifacts from this task will make the next similar task faster?"
**Trade-offs:** Requires discipline to invest in artifacts rather than just closing tickets; compounding only works if artifacts are maintained.

---

## Frontier-Focused Development
**Maturity:** Best-Practice
**Problem:** Developers build systems that are just capable enough for today's models — missing capabilities that slightly better models would unlock.
**Solution:** Design agent systems for model capabilities 6-12 months ahead of current frontier. Use current models with scaffolding to approximate future capabilities. When better models arrive, scaffolding becomes unnecessary and drops off.
**Trade-offs:** Risk of building for capabilities that don't arrive on schedule; scaffolding can become technical debt.

---

## Memory Reinforcement Learning (MemRL)
**Maturity:** Emerging
**Problem:** Agents don't learn from past mistakes within a deployment — they repeat the same errors session after session.
**Solution:** Encode agent experiences (task, action, outcome) into a memory that persists across sessions. Use RL to update memory retrieval and usage policies based on which memories led to good outcomes.
**Trade-offs:** Memory grows unboundedly without pruning; false memories can actively mislead; RL instability in memory update.

---

## Shipping as Research
**Maturity:** Best-Practice
**Problem:** Agent capabilities are evaluated in research settings that don't reflect production conditions.
**Solution:** Ship to production early, even with known limitations. Real usage generates data that no research eval can replicate. Use production data to drive research priorities and capability development.
**Trade-offs:** Early shipping exposes users to degraded experience; requires good error handling and graceful degradation.

---

## Skill Library Evolution
**Maturity:** Emerging
**Problem:** Agent skill definitions are written once and never updated based on performance data.
**Solution:** Skills are versioned. After each batch of runs, analyze skill performance. Low-performing skills are flagged for human review and prompt refinement. High-performing skills are marked as stable. Library evolves continuously.
**Trade-offs:** Version management complexity; skill regression when "improving" a previously stable skill.
**HKP Example:** skills/*.yaml versioning

---

## Variance-Based RL Sample Selection
**Maturity:** Emerging
**Problem:** Training on all available experience data is inefficient — easy examples don't improve the model.
**Solution:** Select training samples where the model shows high variance (inconsistent performance across multiple rollouts). These are the frontier cases where improvement is possible. Focus training compute on variance-high examples.
**Trade-offs:** Variance estimation requires multiple rollouts per example, which is expensive; high-variance cases may be outliers, not representative of real distribution.
