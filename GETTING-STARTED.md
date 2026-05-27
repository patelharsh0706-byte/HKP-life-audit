# Getting Started — HKP Life Audit
**Setup Guide for Paperclip AI (Claude Local)**

---

## Prerequisites

- Paperclip AI desktop application installed
- Claude API access configured (claude-sonnet-4-5 or later)
- This folder saved to a permanent local path on your machine

---

## Step 1 — Set Your Root Path

Before loading agents, open `vault-structure.json` and update the 
`working_directory` paths if your root folder is NOT at `/HKP-life-audit`.

Example: if you saved this to `/Users/alexrivera/Documents/HKP-life-audit`,
replace all instances of `/HKP-life-audit` with that full path.

You can do a global find-and-replace across the `/skills` folder:
- Search: `/HKP-life-audit`
- Replace: `/your/actual/path/HKP-life-audit`

---

## Step 2 — Load the Chief of Staff Agent

1. Open Paperclip AI
2. Click "New Agent" or "Import Agent"
3. Select `skills/chief-of-staff.yaml`
4. Verify the `working_directory` points to your `/synthetic-data` folder
5. Set adapter to `claude (local)` and model to `claude-sonnet-4-5`

---

## Step 3 — Load the 15 Specialist Agents

Repeat Step 2 for each file in the `/skills` folder:

```
benefits-advisor.yaml
business-advisor.yaml
career-advisor.yaml
education-advisor.yaml
health-advisor.yaml
identity-advisor.yaml
insurance-advisor.yaml
legal-advisor.yaml
notes-advisor.yaml
real-estate-advisor.yaml
tax-advisor.yaml
travel-advisor.yaml
vehicles-advisor.yaml
warranties-advisor.yaml
wealth-advisor.yaml
```

Each agent will auto-configure its `working_directory` to its specific domain folder.

---

## Step 4 — Verify the Hierarchy

In Paperclip AI, confirm:
- Chief of Staff shows all 15 specialists under "Delegates To"
- Each specialist shows "Reports To: Chief of Staff"
- No circular dependencies exist

---

## Step 5 — Populate with Your Real Data

The `/synthetic-data` folder contains example documents for a fictional 
user (Alex Rivera). To use with your real life:

1. Navigate to each domain folder (e.g., `/synthetic-data/insurance/00_current`)
2. Delete the example `.txt` files
3. Add your own documents (PDFs, TXTs, Word docs — whatever format your 
   Paperclip instance supports)
4. Keep the `README.md` in each folder updated with what's inside

**Recommended approach:** Start with the domains most relevant to you.
High-impact starting points:
- `/wealth` — net worth + investment accounts
- `/taxes` — latest W-2 and 1099s
- `/insurance` — current policy declarations
- `/career` — current resume + performance review

---

## Step 6 — Run Your First Life Audit

Open the Chief of Staff agent and paste this prompt from `PROMPTS.md`:

> "Take a look at my entire life in this project. Find any blind spots or 
> opportunity areas to optimize. It could be around health, wealth, insurance, 
> or whatever insight you find. Let me know, and then delegate your findings 
> to each of the agents so they can be specific and work on the items you found."

---

## Maintenance

**Weekly:** Run the "Time-Sensitive Alerts Scan" prompt (Chief of Staff)
**Monthly:** Run the full "Life Optimization" prompt  
**Quarterly:** Run "Quarterly Life Review" + portfolio rebalancing check
**Annually:** Update all `00_current` files; archive prior year to `01_prior`

---

## Data Security Note

This system runs locally on your machine via Claude Local. Your documents 
do NOT leave your computer. The `/synthetic-data` folder should be kept in 
a location with appropriate file system permissions. Consider encrypting your 
vault folder using FileVault (Mac) or BitLocker (Windows).

---

*HKP Life Audit v1.0 | Paperclip AI Architecture*
