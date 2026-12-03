# JA-07 · Action Log for Automated Account Disablement: What, When, and Why

**Build type:** Workflow (an action log with human review and a rule-change approval) · **Mindset shift:** Judgment and accountability · **Created by:** Aby Rao
**Visual scheme:** 2 · Midnight Ops. Drawn at random from the least-used schemes, leaving out BC-08's Plum & Gold (the previous build) and JA-06's Forest Ledger (the previous build on this wall).
**Status:** Prototype built (see README.md)

Requirements drafted by Claude on Dec 2, 2026 from the final deck's tile and the master template's ten build questions (`claude/Builder_Prototype_Template.md` in the project). **These answers are assumed:** Aby asked to finish the remaining builds in a batch without confirming each one. Change any answer and rerun `tools/reference_model.py`.

The final deck's Judgment and accountability wall, tile 7, reads "Action log for automated account disablement: what, when, and why."

Every number below comes from `tools/reference_model.py`, which writes the files in `data/`. The page reproduces them exactly (see **Known answers**).

---

## The point of this build

Automation that disables accounts is only accountable if each action can be checked afterward. Most logs record what happened and when. The why, meaning the evidence and the signals that met the rule, is the part that goes missing, and it goes missing in the AI-driven rule first.

| | Operator | Builder |
|---|---|---|
| **Log** | Timestamp and account | What, when, and why, with evidence and signals |
| **AI rule** | Trust the score | No signals, no disablement |
| **Review** | Nobody, unless someone complains | IAM reviews every action without a why; the CISO approves changes to what the bot may do |

## The 10 build answers (assumed, Dec 2, 2026)

1. **What:** a log of every account the disablement bot ("Gatekeeper") acted on in November 2026, with what, when, and why for each, a by-rule view, and a review page.
2. **Problem:** the bot acts in minutes. When it's wrong, people and systems are locked out, and nobody can say why it fired.
3. **Users and decisions:** IAM lead (Chris Yoon) reviews actions and requests rule changes; CISO (Dev Mehta) approves them; internal audit (Nadia Cole) reads and exports; HR (Jordan Ellis) reads.
4. **Fictional data:** 46 actions from 4 rules: HR termination (18), inactive 90 days (12), leaked credential (6), and an anomaly score of 0.85 or higher from a simulated AI (10). Each records trigger and action times, evidence, signals, and the outcome. Recurring world: PAY-SFTP-01 and PayCadence (OC-08), Carla Ortiz, Priya Nair, Kenji Mori, Marcus Lee.
5. **Business context:** PAY-SFTP-01 sends payroll files to PayCadence; executives approve quarter close.
6. **The reveal:** 37 of 46 actions (80.4%) record a why. All 9 that don't come from the anomaly rule, which logged a score and not the signals behind it. 4 of those 9 were wrong (44.4%), against 1 of 37 (2.7%) with a why. The bot disabled 3 service and executive accounts, and all 3 were reversed; PAY-SFTP-01 was down 3 h 40 min. 610 minutes lost to errors, 430 of them from actions with no why.
7. **Click path:** Action log (PAY-SFTP-01 selected) → filter No why → By rule (the finding) → Review: audit is blocked; IAM upholds or reverses; IAM requests the rule change; CISO approves.
8. **AI vs people:** the anomaly score is a simulated AI (scripted, no model called). Rules: only IAM reviews; an action that records its why needs no review; only IAM requests a rule change; the requester can't approve; only the CISO approves. Anyone can export.
9. **Known answers:** K1 to K8 below.
10. **Out of scope:** a real identity provider, real HR feeds, re-enabling accounts, alerting. JA-08 covers the human approval step before disabling executive or service accounts.

## Rules

* An action records its why when it has both evidence and signals.
* Wrong = reversed ÷ actions, rounded half-up to one decimal.
* Median minutes to act: middle value, or the average of the two middle values.
* Time lost = minutes from disablement to restore, summed over reversals.

## Views

1. **Action log:** 46 rows with what, when, and why chips, filters (all, no why, reversed, service and exec), and a detail panel with **Why?**
2. **By rule:** a card per rule (actions, median minutes, wrong %, why recorded), a November timeline, and the finding.
3. **Review:** the 9 actions with no why (5 still standing), the rule change, and CSV export.

## Known answers

| ID | Check | Expected |
|---|---|---|
| K1 | What, when, and why | 46 actions; 37 with why (80.4%); 9 without |
| K2 | Missing why | all 9 are R4; R4 records a why on 1 of 10 |
| K3 | Wrong | 5 reversed, 4 with no why; 44.4% vs 2.7% |
| K4 | Time lost | 610 min; 430 from no why |
| K5 | Service and executive | 3 disabled, 3 reversed; PAY-SFTP-01 3 h 40 min |
| K6 | Median minutes | 12.5 · 53 · 4.5 · 1 |
| K7 | Approvals | wrong role, unneeded review, and self-approval blocked |
| K8 | Wording | "No actions", "1 action", "1 h", "3 h 40 min" |

## Files

`index.html`, `css/styles.css`, `js/app.js`, `js/engine.js`, `js/data.js`, `data/actions.json`, `data/expected.json`, `tools/reference_model.py`, `tools/wrap-data.js`, `tools/check-engine.js`, `assets/fonts/` (Inter, JetBrains Mono, OFL), `thumbnail/ja-07.png`.
