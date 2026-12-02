# BC-07 · Vendor SOC 2 Report Summary for Procurement

**Build type:** Report (a one-page summary per vendor, with a renewal calendar and a portfolio view) · **Mindset shift:** Business communication · **Created by:** Aby Rao
**Visual scheme:** 10 · Monochrome Swiss. Drawn at random from the least-used schemes (1, 5, 6, 7, 8, 10, 11, each used once), leaving out JA-04's Midnight Ops (the previous build) and BC-05's Forest Ledger (the previous build on this wall).
**Status:** Prototype built (see README.md)

Requirements drafted by Claude on Dec 2, 2026 from the final deck's tile and the master template's ten build questions (`claude/Builder_Prototype_Template.md` in the project). They were sent to Aby as proposed answers; he hasn't answered yet, so every answer is *(assumed)* until he confirms it.

The final deck's Business communication wall (slide 16), tile 7, reads "Vendor SOC 2 report summary for procurement." Slide 16 lists Report as one of the eight build types; this is the first build of that type. It reuses LedgerLens AI from JA-02.

Every number below comes from `tools/reference_model.py`, which writes the files in `data/`. The page reproduces them exactly (see **Known answers**).

---

## The point of this build

Procurement receives an 80-page SOC 2 report, sees an auditor's logo, and files it. Security reads it weeks later, if at all, often after the renewal is signed. The report holds four things that change the decision, and none of them is on the cover:
* whether the opinion is qualified;
* whether the audit period is still current;
* whether the report covers the product we actually buy;
* which controls the report assumes *we* run.

This build turns each report into one page in procurement's language, tied to the renewal date.

| | Operator | Builder |
|---|---|---|
| **What procurement gets** | "SOC 2 received ✓" in the vendor file | One page: renew, renew with conditions, or hold, and why |
| **When** | Whenever security gets to it | Ordered by renewal date, with the next 90 days on top |
| **The report's assumptions** | Ignored | Each customer-side control (CUEC) checked against our own identity provider and access review logs |
| **Contract** | Standard terms | Specific clauses for what the report found: bridge letter, scope, remediation evidence |
| **Accountability** | Security reviewed it | The analyst approves the summary, procurement records the decision, and the business owner signs for our side |

---

## Build answers *(all assumed; proposed to Aby on Dec 2, 2026)*

**1. What are we building?**
A vendor SOC 2 report summary for procurement: build 7 on the Business communication wall. It's a renewal calendar, a one-page summary per report, a check of the controls the report assumes we run, a memo with contract conditions, and a portfolio view of assurance gaps.

**2. What's the problem today?**
* SOC 2 reports are long, technical, and written for auditors. Procurement can't tell a clean report from a qualified one.
* Renewals are signed before security reviews the report, or the report is never read against how we use the vendor.
* Four things slip through: qualified opinions, stale audit periods without a bridge letter, reports that cover a different product, and complementary user entity controls (CUECs) we don't run.
* Carved-out subservice organizations (a vendor's own hosting provider) go untested unless someone asks for their report.

**3. Who uses it, and what do they decide?**
* **Procurement manager:** renew, renew with conditions, or hold. Records the decision.
* **Vendor risk analyst:** checks the summary against the report and approves it before it goes to procurement.
* **Business owner** (for example the VP Payroll for PayCadence): acknowledges the actions on our side, because no contract clause fixes them.

**4. What fictional data should it use?**
* **Vendor register** (procurement system export): 40 vendors with service, business owner, annual spend ($8.19M in total), renewal date (Dec 11, 2026 to Dec 1, 2027), data handled, and the assurance on file.
* **6 SOC 2 Type II report extracts** (simulated AI extraction from the PDFs). Each has the opinion, auditor, period, scope, exceptions with tested and failed counts, management responses, subservice organizations, CUECs with page numbers, any bridge letter, and an excerpt from the opinion:

| Report | Vendor | What it shows |
|---|---|---|
| R01 | PayCadence (payroll processing, $1.24M) | Clean, current, in scope; 2 of 4 CUECs not in place on our side |
| R02 | TalentLoop (recruiting, $186K) | Qualified on CC8.1 change management (7 of 25 changes unapproved); renews in 9 days |
| R03 | CloudVault Backup (HR file backup, $92K) | Period ended Sep 30, 2025, no bridge letter; colocation provider carved out with no report; 1 CUEC gap |
| R04 | Helix ($412K) | Report covers Helix Desk; we buy Helix Voice |
| R05 | SignPath (e-signatures, $64K) | Clean in every respect |
| R06 | LedgerLens AI (invoice extraction, $148K; from JA-02) | 1 access exception (2 of 40 leavers removed late), with a fix; bridge letter through Oct 31, 2026 |

* **Our controls:** an identity provider export (SSO, MFA, and local accounts per app), an access review log (last review date per app), the HR deprovisioning feed, and an integration inventory.
* Every vendor, person, auditor, and report is fictional.

**5. What business context does it add that the reports don't have?**
* **What each vendor handles**, which sets the tier: payroll or customer data is Critical, employee or financial data is High, internal data is Moderate, and no data is Low. The tier sets the assurance needed: SOC 2 Type II for Critical and High, SOC 2 or ISO 27001 for Moderate, nothing for Low.
* **The renewal date and spend** from procurement, so the summary arrives before the signature.
* **What we actually buy**, to test the report's scope.
* **Whether we run each CUEC**, from our own logs.
* **Who owns the vendor**, so actions on our side have a name.

**6. What should the demo reveal?**
Headline:
* **PayCadence's report is clean. The gaps are ours.** The opinion is unqualified, the period is current, the scope matches, and there are no exceptions. But 2 of the 4 controls the report assumes we run aren't in place:
  * admin access to the payroll portal was last reviewed 349 days ago (the limit is quarterly);
  * 38 local accounts sign in without SSO, so MFA isn't enforced for them.

  The recommendation is "Renew with conditions" with no contract clauses, only 2 actions on our side, owned by the VP Payroll and the IAM team.

Supporting:
* **TalentLoop is qualified and renews in 9 days.** Hold, or sign a 90-day extension with a remediation clause.
* **CloudVault's report is 14 months old** (428 days since the period ended) with no bridge letter. Hold.
* **Helix's report covers a different product.** Hold until Helix provides a report covering Helix Voice.
* **Portfolio:** 17 vendors renew in the next 90 days ($2.89M). 7 critical or high vendors have no SOC 2 Type II at all ($1.73M).

**7. What will I click during the demo?**
1. **Calendar:** the next 90 days. TalentLoop is 9 days out. PayCadence's dot has a red ring for a gap on our side.
2. Click **PayCadence**. The summary page shows every row clean except **Our side: 2 of 4 controls in place**, in red. Click **Why?**
3. **Our side:** the 2 controls that aren't in place, each with evidence from our own logs, and the matrix across all 6 reports.
4. **Memo:** the AI-drafted page reads "Renew PayCadence. The report is clean; the gaps are ours." **Approve summary** as the analyst, then **Send**.
5. Switch to **Procurement manager** and record **Renew with conditions**. Switch to **Business owner** and **Acknowledge**.
6. Open **TalentLoop** (Hold, 9 days) and **Helix** (wrong product) for contrast.
7. **Portfolio:** the 7 critical and high vendors with no assurance at all.

**8. What does the AI do, and where must a person approve?**
Simulated AI (labeled "simulated"):
* Extracts the opinion, period, scope, exceptions, subservice organizations, and CUECs from each report, with page numbers so the analyst can check them.
* Drafts the one-page memo, the contract clauses, and the actions on our side from fixed templates.

People approve:
* **Summary:** only the vendor risk analyst approves the memo, and only the analyst sends it.
* **Decision:** only the procurement manager records it, and only after the memo is sent. A decision that differs from the recommendation needs a reason of at least 15 characters.
* **Our side:** only the business owner acknowledges the actions on our side.

**9. How will I know it's right?**
See **Known answers**: K1–K12, run live in the Checks panel and by `tools/check-engine.js`.

**10. What should it not do?**
* Parse real PDFs. The extracts are fictional and pre-extracted.
* Give legal advice. Contract clauses are drafts for counsel.
* Score vendors beyond what their SOC 2 report and our controls show, or replace a full third-party risk program.
* Send anything. "Send" is simulated.

---

## Rules

### Tier and assurance
| Data handled | Tier | Assurance needed |
|---|---|---|
| Payroll (SSNs, bank accounts) or customer personal data | Critical | SOC 2 Type II |
| Employee personal data or company financial data | High | SOC 2 Type II |
| Internal business data | Moderate | SOC 2 or ISO 27001 |
| No company data | Low | None |

Coverage: **Reviewed here** (one of the 6 reports), **On file, not reviewed**, **Gap** (the tier's requirement isn't met; a Type I report doesn't count), or **Not needed** (Low).

### Findings
| Finding | Severity | Side |
|---|---|---|
| Qualified opinion | High | Vendor |
| More than 365 days since the period (or bridge letter) ended | High | Vendor |
| 183 to 365 days since | Medium | Vendor |
| Report scope isn't the product we buy | High | Vendor |
| Exception on access controls, for a Critical or High vendor (not already covered by the qualification) | Medium | Vendor |
| Other exceptions | Low | Vendor |
| Carved-out subservice organization with no report on file | Medium | Vendor |
| CUEC not in place on our side | High for Critical vendors, Medium otherwise | Ours |

CUEC tests against our own data:
* **MFA:** in place only if the app uses SSO with MFA and has no local accounts.
* **Access review:** in place if the last review was within the CUEC's interval (quarterly is 92 days; LedgerLens asks for twice a year, 183 days).
* **Offboarding:** in place if the app is on the HR deprovisioning feed.
* **Transfer:** in place if files move over the encrypted channel the report names.

### Recommendation
* **Hold:** any High finding on the vendor's side, for a Critical or High vendor.
* **Renew with conditions:** otherwise, any finding of Medium or higher. Vendor-side findings become contract clauses; our-side findings become actions with an owner.
* **No conditions:** nothing above Low.
* **Urgent:** the renewal is 30 days away or less.

---

## Views
| View | Question | Main visual | Interactions |
|---|---|---|---|
| **Calendar** | What renews next? | 12-month timeline in 4 tier lanes, dots sized by spend and styled by assurance, red ring for gaps on our side, next-90-days band | Hover any vendor; click a reviewed vendor to open its summary; next-90-days list |
| **Summary** | What does the report say? | One page: a stamp with the recommendation; rows for opinion, period (timeline with bridge letter and gap), scope (report vs what we buy), exceptions (sample dots), subservice, and our side (CUEC bar) | **Why?** on every row; source quotes with page numbers |
| **Our side** | What must we do? | Each CUEC with our evidence and status; a matrix of 6 vendors × 4 control types | **Acknowledge** (business owner) |
| **Memo** | What do we tell procurement? | The AI-drafted page; a 5-step approval panel | **Approve summary**, **Send** (analyst); **Renew / Renew with conditions / Hold** (procurement); **Acknowledge** (owner); **Download**, **Print** |
| **Portfolio** | Where are we exposed? | Tier × assurance matrix with count and spend per cell | Click a cell to list its vendors |

Global elements:
* Status strip, role switcher, activity log, Checks panel (K1–K12), presenter mode (`P`), reset, and tooltips on hover and keyboard focus.
* The required footer.

---

## Data files
| File | Contents |
|---|---|
| `data/vendors.json` | 40 vendors, data types, tier rule, assurance labels |
| `data/reports.json` | 6 report extracts, CUEC categories, evidence sources |
| `data/controls.json` | Our controls per reviewed vendor (SSO, MFA, local accounts, last review, offboarding, transfer) |
| `data/expected.json` | Every number and recommendation the page must reproduce |

---

## Known answers
| ID | Case | Expected |
|---|---|---|
| K1 | SignPath | Unqualified, current, in scope, every control in place: No conditions, 0 findings |
| K2 | CloudVault Backup | Period ended Sep 30, 2025, no bridge letter, 428 days: stale, Hold |
| K3 | PayCadence | Clean opinion, 2 of 4 CUECs in place: Renew with conditions, 0 clauses, 2 actions on our side |
| K4 | TalentLoop | Qualified on CC8.1, renews in 9 days: Hold, urgent |
| K5 | Helix | Report covers Helix Desk, we buy Helix Voice: Hold |
| K6 | LedgerLens AI | 1 access exception, bridge letter current: Renew with conditions, 1 clause |
| K7 | Tiering | Payroll is Critical; no data is Low; internal plus employee is High |
| K8 | Next 90 days | 17 vendors, $2,894,000 |
| K9 | Assurance gaps | 7 critical or high vendors, $1,733,000 |
| K10 | Access review age | 349 days: not in place; 60 days: in place |
| K11 | Approvals | Procurement can't approve; the owner can't approve; no decision before sending; a different decision needs a reason |
| K12 | Counts of 0 and 1 | "0 findings", "1 day", "1 local account", "2 contract conditions" |

Portfolio (tier × assurance, count and spend):

| | Reviewed here | On file | Gap | Not needed |
|---|---|---|---|---|
| Critical | 4 · $1.81M | 10 · $2.89M | 2 · $440K | 0 |
| High | 2 · $334K | 5 · $718K | 5 · $1.29M | 0 |
| Moderate | 0 | 4 · $396K | 2 · $176K | 0 |
| Low | 0 | 0 | 0 | 6 · $141K |

---

## Visual scheme 10 · Monochrome Swiss
* White and #F4F4F4 surfaces, #111111 ink with 2-pixel rules, Inter Tight for text and IBM Plex Mono for numbers.
* The accent, #E10600, is spent on one finding only: **gaps on our side**. That means the PayCadence headline, the red ring on the calendar, the red CUEC rows and matrix cells, and the "Gaps on our side" tile.
* Because the accent is red, other statuses use black, grey, outline, and hatching instead of red and green: Hold is solid black, Renew with conditions is outlined, and an assurance gap is hatched.

## Files
| Path | Purpose |
|---|---|
| `index.html` | Page structure |
| `css/styles.css` | Monochrome Swiss scheme, calendar, summary page, matrices, approval steps, print |
| `js/data.js` | `data/*.json`, wrapped for `file://` |
| `js/engine.js` | Tiering, findings, recommendations, memo and clause drafts (simulated AI), approval rules, K1–K12 (pure) |
| `js/app.js` | Views, charts, approvals, log |
| `tools/reference_model.py` | The Python model that produced every number |
| `tools/wrap-data.js` | Wraps `data/*.json` into `js/data.js` |
| `tools/check-engine.js` | Confirms the JavaScript engine matches the Python model |

## Build decisions
* **One page per report, one decision per page.** The summary leads with the recommendation stamp and puts the evidence underneath, so procurement can stop reading after the first line.
* **Our side is separate from the vendor's side.** A CUEC gap never becomes a contract clause; it becomes an action with an owner. That's why PayCadence's memo has no clauses at all.
* **The decision belongs to procurement.** The page recommends, but procurement can decide otherwise with a reason, which is logged.
* **LedgerLens AI** carries over from JA-02 for continuity across builds.

## Open questions for Aby
1. Are the six vendors and their stories the right set, or do you want one that reflects a vendor type you see often (for example a payroll or benefits provider with an ISO-only certificate)?
2. Should "Hold" for an urgent renewal default to recommending a 90-day extension, as it does now?
3. Is the tiering rule (payroll or customer data is Critical) close to how your team tiers vendors, or should spend also raise a tier?
4. Keep the company unnamed like the other builds?
