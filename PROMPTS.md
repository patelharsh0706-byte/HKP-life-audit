# HKP Life Audit — Master Operational Prompts
**Ultra-Thinking Prompt Library** | Paperclip AI Architecture | Updated: 2026

> These prompts are designed to be used inside the HKP Life Audit agent estate.
> Each prompt is calibrated for deep, multi-step reasoning across your personal financial and life data.
> Paste into the appropriate agent context or invoke via the Chief of Staff for cross-domain analysis.

---

## HOW TO USE THESE PROMPTS

1. **Chief of Staff prompts** — paste directly into the Chief of Staff agent chat
2. **Specialist prompts** — paste into the named specialist agent, or ask the Chief of Staff to delegate
3. **Ultra-Thinking mode** — these prompts are pre-calibrated for maximum depth of analysis

---

## TIER 1 — CHIEF OF STAFF (Cross-Domain / Life Optimization)

---

### Issue: Life Optimization (CEO / Chief of Staff)
**Agent:** `chief-of-staff`
**Frequency:** Monthly or after any major life event

```
Take a look at my entire life in this project. Find any blind spots or
opportunity areas to optimize. It could be around health, wealth, insurance,
or whatever insight you find. Let me know, and then delegate your findings
to each of the agents so they can be specific and work on the items you found.
```

**Expected output:** Cross-domain audit report + delegated action items per specialist agent

---

### Issue: Quarterly Life Review (Chief of Staff)
**Agent:** `chief-of-staff`
**Frequency:** Every quarter (April, July, October, January)

```
Conduct a full quarterly life review across all 15 domains in my vault.
For each domain: (1) summarize current state vs. prior quarter, (2) flag
any items that have become urgent since last review, (3) identify any
opportunities I'm leaving on the table. Then synthesize the top 5 priorities
for the next 90 days across all domains.
```

---

### Issue: Annual Net Worth Audit (Chief of Staff + Wealth Advisor)
**Agent:** `chief-of-staff` → delegates to `wealth-advisor`, `tax-advisor`, `real-estate-advisor`
**Frequency:** January 1 of each year

```
It's the start of a new year. Read my complete net worth snapshot, investment
accounts, real estate equity, and tax picture. Give me: (1) a precise net
worth calculation with asset/liability breakdown, (2) year-over-year growth
analysis, (3) whether I'm on track for my stated financial goals, and
(4) the three highest-leverage financial moves I should make in Q1.
```

---

### Issue: Time-Sensitive Alerts Scan (Chief of Staff)
**Agent:** `chief-of-staff`
**Frequency:** Weekly (Monday morning)

```
Scan all 15 domains in my vault and identify everything that is time-sensitive
in the next 30, 60, and 90 days. This includes: payment due dates, renewal
deadlines, document expirations, registration renewals, estimated tax payments,
vesting events, enrollment windows, and any other items with hard deadlines.
Format as a prioritized action calendar.
```

---

## TIER 2 — WEALTH ADVISOR

---

### Issue: Wealth Optimization 15% (Wealth Advisor)
**Agent:** `wealth-advisor`
**Frequency:** Quarterly or when prompted by Chief of Staff

```
Can you take a look at my wealth position and give ten strategies to increase
the wealth position by 15% in the next six months? Very concrete strategies.
```

**Expected output:** 10 numbered strategies with specific dollar amounts, timelines, and implementation steps

---

### Issue: Portfolio Rebalancing Analysis (Wealth Advisor)
**Agent:** `wealth-advisor`
**Frequency:** Quarterly or when market moves >10%

```
Review my current asset allocation across all investment accounts (401k,
Roth IRA, HSA invested portion, taxable brokerage). Compare it to my
target allocation. Calculate the exact trades needed to rebalance, with
tax implications for any taxable account transactions. Prioritize rebalancing
inside tax-advantaged accounts first.
```

---

### Issue: Tax-Loss Harvesting Opportunity Scan (Wealth Advisor + Tax Advisor)
**Agent:** `wealth-advisor` + `tax-advisor`
**Frequency:** Quarterly, especially Q4

```
Scan my taxable brokerage positions for tax-loss harvesting opportunities.
Identify any positions currently showing unrealized losses that could be
harvested to offset capital gains. Suggest appropriate replacement securities
that maintain my target allocation without triggering wash-sale rules.
Calculate estimated tax savings and net benefit.
```

---

### Issue: S-Corp Election Analysis (Business Advisor + Tax Advisor)
**Agent:** `business-advisor` + `tax-advisor`
**Frequency:** Annually when LLC net profit exceeds $80,000

```
My LLC (Rivera Consulting) is generating over $80,000 in net profit annually.
Analyze whether electing S-Corp status would save meaningful self-employment
tax. Show me: (1) SE tax under current LLC structure, (2) estimated tax
with S-Corp election at a reasonable W-2 salary for my role, (3) compliance
costs of S-Corp (payroll, extra filing), and (4) net annual savings.
Make a specific recommendation.
```

---

## TIER 3 — SPECIALIST DOMAIN PROMPTS

---

### Issue: Insurance Coverage Gap Audit (Insurance Advisor)
**Agent:** `insurance-advisor`

```
Conduct a comprehensive audit of my insurance portfolio. Cross-reference
my current net worth ($635,000+) and income ($200,000+ combined) against
my existing coverage limits. Identify: (1) any coverage gaps that represent
unacceptable risk, (2) whether my umbrella policy limit is sufficient,
(3) any policies I'm over-insured on, and (4) bundling opportunities to
reduce premiums. Provide specific dollar recommendations.
```

---

### Issue: Career Promotion Strategy (Career Advisor)
**Agent:** `career-advisor`

```
I want to get promoted to Staff PM at Acme Corp in the next H2 review cycle.
Read my current performance review and resume. Design a specific 90-day
action plan to position me for promotion. Include: stakeholder management
moves, metrics I need to move, visibility-building activities, and how to
frame my impact in promotion conversations. Be specific to my actual role
and accomplishments.
```

---

### Issue: Estate Plan Update Trigger (Legal Advisor)
**Agent:** `legal-advisor`

```
Review my current estate plan documents. My net worth has grown significantly
this year. Identify: (1) any documents that need updating given my current
asset levels and family situation, (2) any gaps between what's in the trust
and what should be in it, (3) whether my beneficiary designations across all
accounts (401k, IRA, life insurance) are aligned with my estate plan intent,
and (4) whether I need to upgrade from a revocable trust to any more
sophisticated planning structures.
```

---

### Issue: Tax Optimization for Estimated Payments (Tax Advisor)
**Agent:** `tax-advisor`

```
I have both W-2 income and LLC self-employment income. Review my current
tax situation including my estimated tax worksheet. Tell me: (1) exact
quarterly payment amounts and due dates for federal and CA, (2) whether
I'm on track for safe harbor, (3) any deductions I might be missing,
and (4) year-end moves I should make before December 31 to minimize
my tax bill. Be specific with dollar amounts.
```

---

### Issue: Health Optimization Plan (Health Advisor)
**Agent:** `health-advisor`

```
Review my health summary including my latest lab results and fitness data.
Create a specific 90-day health optimization plan addressing: (1) getting
my LDL below 100 through specific dietary and supplement interventions,
(2) half-marathon training plan aligned to my October race date,
(3) any preventive care I'm overdue for, and (4) optimizing my HSA
spending strategy. Quantify health goals where possible.
```

---

### Issue: Travel Rewards Optimization (Travel Advisor)
**Agent:** `travel-advisor`

```
Review my current loyalty program balances and upcoming travel plans.
Optimize my points strategy for: (1) the Maui family trip in August,
(2) the Japan scouting trip in November, and (3) maximizing the companion
pass before year-end. Tell me exactly which points to use, which to
transfer, and what credit card spending to route where between now and
each trip departure date.
```

---

## TIER 4 — ADVANCED / COMPOUND PROMPTS

---

### Issue: Life Insurance Adequacy Review (Insurance + Wealth Advisor)
**Agent:** `insurance-advisor` → cross-reference with `wealth-advisor`

```
Calculate my true life insurance need using the DIME method (Debt, Income
replacement, Mortgage, Education). Factor in: my mortgage balance, Jordan's
income, Maya's education costs, and our current investment assets that would
remain. Determine if my current coverage ($240k employer + $250k supplemental)
is adequate, and if not, what additional coverage I need, what type (term vs.
permanent), and at what cost given my current health profile.
```

---

### Issue: HELOC + Investment Property Analysis (Real Estate + Wealth Advisor)
**Agent:** `real-estate-advisor` + `wealth-advisor`

```
I have approximately $400,000 in home equity available. Analyze the
opportunity to use a HELOC as a down payment for a rental property investment.
Model three scenarios: (1) 25% down on a $600k SF Bay Area condo,
(2) 25% down on a $400k out-of-state rental (Austin TX or Phoenix AZ),
(3) leaving equity in place and investing the HELOC capacity in index funds.
For each scenario show: projected cash-on-cash return, cap rate, total
return over 5 years, and risk profile.
```

---

### Issue: Financial Independence / FIRE Number Analysis (Wealth Advisor)
**Agent:** `wealth-advisor`

```
Based on my current net worth, savings rate, investment portfolio, and
anticipated expenses, calculate my FIRE number (Financial Independence /
Retire Early target). Use the 4% safe withdrawal rate as a baseline,
but also model 3.5% and 3% for conservatism. Given my current trajectory,
project: (1) my FI date at current savings rate, (2) what changes to my
savings rate or income would accelerate FI by 2 years, and (3) whether
barista FIRE or coast FIRE are realistic nearer-term milestones.
```

---

*End of PROMPTS.md — HKP Life Audit v1.0*
*Built on Paperclip AI Architecture | Chief of Staff Hierarchy*
