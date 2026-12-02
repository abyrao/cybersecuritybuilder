# JA-06 · Permission Matrix for AI Agents and Service Accounts

**Build type:** Small platform (a registry of non-human identities, with policy checks and a review workflow) · **Mindset shift:** Judgment and accountability · **Created by:** Aby Rao
**Visual scheme:** 4 · Forest Ledger. Every scheme had two builds after BC-06, so this was drawn at random from all of them, leaving out BC-06's Confetti Grid (the previous build) and JA-05's Ocean Depth (the previous build on this wall).
**Status:** Prototype built (see README.md)

Requirements drafted by Claude on Dec 2, 2026 from the final deck's tile and the master template's ten build questions (`claude/Builder_Prototype_Template.md` in the project). **Aby asked for the next three builds while he was away, so these answers are assumed.** Change any of them and the model and page can be rebuilt from `tools/reference_model.py`.

The final deck's Judgment and accountability wall (slide 18), tile 6, reads "Permission matrix for AI agents and service accounts: read, write, approve."

Every number below comes from `tools/reference_model.py`, which writes the files in `data/`. The page reproduces them exactly (see **Known answers**).

---

## The point of this build

AI agents and service accounts collect access the way people do, but nobody leaves, nobody reviews them, and some of them can approve their own work.

This matrix shows every non-human identity's read, write, and approve rights across nine systems. It compares them with what the identity declared at intake (JA-02) and what it used in 30 days, then checks five rules. The result is a right-sized plan that the owner accepts, the CISO rules on exceptions, and IAM applies.

| | Operator | Builder |
|---|---|---|
| **Inventory** | A spreadsheet of service accounts, if any | Every agent and service account, by system and level |
| **Evidence** | What was granted | What was granted, declared, and used |
| **Rules** | Least privilege, in principle | Five checks: agents never approve, no write and approve together, unused goes, a current owner, declared at intake |
| **Change** | Revoke and hope | Owner accepts, CISO decides exceptions (90 days), IAM applies |

---

## Build answers *(assumed by Claude on Dec 2, 2026)*

**1. What are we building?**
A permission matrix for AI agents and service accounts: build 6 on the Judgment and accountability wall. It shows who can read, write, and approve where; checks five policies; and runs a right-size workflow.

**2. What's the problem today?**
* Agents get broad access for a pilot and keep it.
* Some can create and approve the same thing: a payment, a deploy, a merge.
* Service accounts outlive their owners.
* Nobody compares what was asked for with what was granted or used.

**3. Who uses it, and what do they decide?**
* **IAM lead** (Chris Yoon): applies plans once accepted.
* **Finance automation owner** (Marisol Vega) and **Platform lead** (Kenji Mori): accept plans for the identities they own, and can ask to keep a used grant.
* **CISO** (Dev Mehta): decides exceptions and assigns owners.

**4. What fictional data should it use?**
* 14 non-human identities:
  * 8 AI agents, including JA-09's Support Copilot and JA-04's HR chatbot;
  * 6 service accounts, including svc-payroll-sync, whose owner Dale Whitford left (OC-08).
* 9 systems and 43 grants (read, write, or approve on one system). Each grant records whether the intake declared it, actions in the last 30 days, and days since last use.
* The value approved through each approve grant.

**5. What business context does it add that the identity tools don't know?**
* **What the identity is for and who owns it**, from the intake (JA-02).
* **Whether the owner still works here** (HR).
* **What an approval is worth**: $118,400 in 30 days for the invoice agent.

**6. What should the demo reveal?**
Headline:
* **The invoice agent can write and approve in Payments. It approved 41 payments, $118,400, in 30 days, for invoices it entered itself. No person approved them, and approve was never in its intake.**

Supporting:
* 3 identities can write and approve on the same system: the invoice agent, the code review bot, and the deploy account.
* 11 grants are unused for 90 days or never used; 12 were never declared.
* The plan removes 13 of 43 grants. Agents that can approve go from 2 to 0.
* svc-payroll-sync's owner left. Its access stays; it needs a new owner.

**7. What will I click during the demo?**
1. **Matrix:** the invoice agent's row: R, W, and a flagged A on Payments. Toggle **After right-sizing**.
2. **Policy checks:** five rules and what breaks them.
3. **Right-size:** as the IAM lead, **Apply**: blocked. As Marisol, **Accept plan**, then **Ask to keep** approve. IAM is blocked while it's open; Marisol can't decide her own request; the CISO rejects it; IAM applies.
4. As Kenji, ask to keep the deploy account's approve; the CISO approves it until Mar 2, 2027.
5. As the CISO, assign Priya Nair to svc-payroll-sync.

**8. What does the AI do, and where must a person approve?**
Rules, not AI:
* Every check and recommendation. There's no AI in this build's decisions, by design: it governs AI.

People approve:
* **Plans:** the identity's owner accepts.
* **Exceptions:** the CISO decides, and they expire in 90 days. The requester can't decide.
* **Changes:** only the IAM lead applies them (simulated), and only after acceptance and exceptions.
* **Owners:** the CISO assigns a new owner when one has left.

**9. How will I know it's right?**
See **Known answers**: K1–K9, run live in the Checks panel and by `tools/check-engine.js`.

**10. What should it not do?**
* Revoke anything for real.
* Remove used access silently: the owner sees the plan and can ask for an exception.
* Remove a service account's working access just because its owner left.

---

## Rules
* **P1:** an AI agent with approve on any system breaks the rule.
* **P2:** an identity with write and approve on the same system breaks the rule (separation of duties).
* **P3:** a grant unused for 90 days or more, or never used, breaks the rule.
* **P4:** an identity whose owner has left, or has no owner, breaks the rule.
* **P5:** a grant that wasn't declared at intake breaks the rule.
* **Plan:** remove a grant if it breaks P1 or P3, or if it's the approve half of a P2 pair. Everything else stays. P4 leads to a new owner, not to removal.
* **Exception:** only for a grant being removed that was used in the last 30 days; it lasts 90 days (until Mar 2, 2027).

---

## Views
| View | Question | Main visual | Interactions |
|---|---|---|---|
| **Matrix** | What can each agent and service account do? | 14 identities × 9 systems with R, W, A badges; identity panel with usage and flags | **Now** / **After right-sizing**; pick an identity; **Why?** |
| **Policy checks** | Which grants break the rules? | Five checks, each with its count and offending grants or identities | Open an identity |
| **Right-size** | What do we take away, and who agrees? | Identities with status; the plan with each change; the CISO's queue | **Accept plan**, **Ask to keep**, **Apply**, **Approve** / **Reject**, **Assign owner** |

Global elements:
* Status strip, role switcher, activity log, Checks panel, presenter mode (`P`), reset, and tooltips on hover and keyboard focus.
* The required footer.

---

## Known answers
| ID | Case | Expected |
|---|---|---|
| K1 | Scope | 14 identities (8 agents, 6 service accounts), 9 systems, 43 grants |
| K2 | Invoice agent | Write and approve on Payments; 41 approvals, $118,400 in 30 days; approve not in its intake |
| K3 | Policy counts | P1 2 · P2 3 · P3 11 · P4 2 · P5 12 |
| K4 | Right-sizing | Remove 13 of 43; 30 remain; agents with approve 2 → 0 |
| K5 | Departed owner | svc-payroll-sync: 0 of 3 grants removed; Priya Nair suggested |
| K6 | Clean identity | sales-email-agent: 3 grants, 0 removed |
| K7 | Workflow | IAM blocked before acceptance; IAM can't accept; owner accepts; owner asks to keep; IAM blocked while open; owner can't decide; CISO decides; IAM applies |
| K8 | Exception expiry | 90 days: 2027-03-02 |
| K9 | Counts | "No grants", "1 grant", "43 grants" |

Grants removed by the plan:

| Identity | System and level | Why |
|---|---|---|
| invoice-agent | Payments · approve | P1, P2, P5 (41 actions in 30 days) |
| invoice-agent | Email and calendar · write | P3, P5 (never used) |
| invoice-agent | Data warehouse · read | P3, P5 (140 days) |
| expense-agent | HR system · read | P3, P5 (200 days) |
| support-copilot | CRM · write | P3, P5 (never used) |
| code-review-bot | Code repositories · approve | P1, P2, P3, P5 (95 days) |
| hr-chatbot | HR system · write | P3, P5 (never used) |
| ops-forecast-agent | Data warehouse · write | P3, P5 (120 days) |
| ops-forecast-agent | Production cloud · read | P3, P5 (never used) |
| svc-deploy | Production cloud · approve | P2 (205 actions in 30 days) |
| svc-reporting | Payroll · read | P3, P5 (120 days) |
| svc-legacy-ftp | Payments · read | P3, P5 (400 days) |
| svc-legacy-ftp | Email and calendar · write | P3, P5 (400 days) |

---

## Visual scheme 4 · Forest Ledger
* Sage background (#F3F5F0), white cards, ink #1C2B22. Fraunces for headings and big numbers, Inter for text.
* Rust #B5543C is spent on grants that break a policy. Forest green marks what stays, acceptances, and applied plans.
* Gold marks exceptions; plum marks AI agents; blue marks service accounts.

## Files
| Path | Purpose |
|---|---|
| `index.html` | Page structure |
| `css/styles.css` | Forest Ledger scheme, matrix, policy cards, plan |
| `js/data.js` | `data/matrix.json`, wrapped for `file://` |
| `js/engine.js` | Policy checks, recommendations, workflow rules, K1–K9 (pure) |
| `js/app.js` | Views, matrix, plans, exceptions, owners, log |
| `tools/reference_model.py` | The Python model that produced every number |
| `tools/wrap-data.js` | Wraps `data/matrix.json` into `js/data.js` |
| `tools/check-engine.js` | Confirms the JavaScript engine matches the Python model |
