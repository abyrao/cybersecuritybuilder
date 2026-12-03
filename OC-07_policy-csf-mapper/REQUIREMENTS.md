# OC-07 · Policy-to-NIST CSF 2.0 Control Mapper

**Build type:** Assistant (suggests mappings; people review, sign off, and fill the gaps) · **Mindset shift:** Ownership and craft · **Created by:** Aby Rao
**Visual scheme:** 3 · Glacier. Drawn at random from the least-used schemes, leaving out JA-06's Forest Ledger (the previous build) and OC-06's Graphite & Lime (the previous build on this wall).
**Status:** Prototype built (see README.md)

Requirements drafted by Claude on Dec 2, 2026 from the final deck's tile and the master template's ten build questions (`claude/Builder_Prototype_Template.md` in the project). **Aby asked Claude to build the remaining tiles, so these answers are assumed.** Change any of them and the model and page can be rebuilt from `tools/reference_model.py`.

The final deck's Ownership and craft wall (slide 17), tile 7, reads "Policy-to-NIST CSF 2.0 control mapper."

The 6 functions and 22 categories are NIST CSF 2.0's own IDs and names. Every policy, statement, owner, and date is fictional. Every number below comes from `tools/reference_model.py`, and the page reproduces them exactly (see **Known answers**).

---

## The point of this build

"We're aligned to NIST" usually means someone built a crosswalk spreadsheet once. Nobody can say which sentence in which policy covers which category, or which categories nothing covers.

This mapper reads each policy statement by statement, suggests CSF 2.0 categories (simulated AI), and scores coverage per category. It shows the gaps. A person reviews weak suggestions, the policy owner signs off, and the drafted language for each gap goes through the owner before it counts.

| | Operator | Builder |
|---|---|---|
| **Evidence** | A crosswalk spreadsheet | Every statement, the categories it maps to, and the confidence |
| **Coverage** | "Aligned" | Full, partial, or none for each of 22 categories, with the rule shown |
| **Gaps** | Found at audit | Shown now, with drafted language for the owner |
| **Policy health** | Unknown | Stale policies and statements that map to nothing |

---

## Build answers *(assumed by Claude on Dec 2, 2026)*

**1. What are we building?**
A policy-to-NIST CSF 2.0 mapper: build 7 on the Ownership and craft wall. It maps 9 policies to the 22 CSF 2.0 categories, shows coverage and gaps, and runs review, sign-off, and new-language approval.

**2. What's the problem today?**
* Mappings live in spreadsheets that go stale the day after the audit.
* "Should" statements and one-line mentions get counted as coverage.
* Old policies stay on the books with requirements nobody follows (fax machines), and real gaps (recovery) go unnoticed.

**3. Who uses it, and what do they decide?**
* **GRC analyst** (Sofia Grant): reviews weak suggestions and proposes new language.
* **Policy owners**, such as **Marcus Lee** (Asset Management, Backup and Recovery): sign off their mapping and approve new language.
* **CISO** (Dev Mehta, also owner of the Information Security Policy): publishes the coverage report.

**4. What fictional data should it use?**
* 9 policies with owners and last-review dates. They include JA-09's AI Acceptable Use Policy v2.1.
* 49 statements, each "must" or "should", with suggested categories rated high, medium, or low.
* NIST CSF 2.0's 6 functions and 22 categories.

**5. What business context does it add that a framework spreadsheet doesn't?**
* **The actual sentence** behind each mapping, and whether it's a "must".
* **Who owns each policy**, and when it was last reviewed.
* **Statements that belong nowhere**, so they can be retired.

**6. What should the demo reveal?**
Headline:
* **Recover has no coverage at all: 0 of 2 categories.** The Backup and Recovery Policy, unreviewed for 49 months, covers taking backups and rotating tapes, not running a recovery or telling anyone how it's going.

Supporting:
* 14 of 22 categories are fully covered, 4 partially, and 4 not at all (ID.IM, DE.AE, RC.RP, RC.CO).
* Accepting every weak suggestion still leaves 2 categories uncovered.
* 3 policies are past their own two-year review rule.
* The newest policy (AI Acceptable Use) maps to 7 categories; the Access Control Policy maps to 1.
* 2 statements map to nothing: fax machines, and a finance control.

**7. What will I click during the demo?**
1. **Coverage:** Recover is empty. Click RC.RP, then **Why?**
2. **Policies:** Backup and Recovery. As Marcus, **Sign off**: blocked until the weak RC.RP suggestion is reviewed. As the GRC analyst, accept it; Marcus signs off.
3. **Gaps:** the GRC analyst proposes the drafted language; Marcus approves both Recover statements. RC.RP goes from none to full.
4. As the CISO, **Publish report**: blocked until every weak suggestion is reviewed.

**8. What does the AI do, and where must a person approve?**
Simulated AI (labeled "simulated"):
* Suggests categories for each statement, with confidence.
* Drafts language for each gap.

Rules, not AI:
* Coverage levels.

People approve:
* **Weak suggestions:** the GRC analyst accepts or rejects them. Low-confidence suggestions don't count until accepted.
* **Sign-off:** only the policy owner, after review.
* **New language:** the GRC analyst proposes it; only the policy owner approves it (the proposer can't).
* **Report:** only the CISO publishes, after every weak suggestion is reviewed.

**9. How will I know it's right?**
See **Known answers**: K1–K10, run live in the Checks panel and by `tools/check-engine.js`.

**10. What should it not do?**
* Map controls or evidence (that's OC-01 and BC-08); it maps policy statements.
* Change a policy without the owner's approval.
* Count a weak suggestion before a person accepts it.

---

## Rules
* **Counting:** high and medium suggestions count unless rejected. Low suggestions count only if accepted.
* **Full:** 2 or more counted statements, at least one "must". **Partial:** 1 statement, or only "should" statements. **None:** nothing counted.
* **Stale:** last reviewed 24 months or more before Dec 2, 2026.
* **Approved new language:** counts as a "must" statement with a high-confidence mapping.

---

## Views
| View | Question | Main visual | Interactions |
|---|---|---|---|
| **Coverage** | Do our policies cover the framework? | 22 categories in 6 functions, colored full, partial, or none; the selected category's statements | Pick a category; **Why?** |
| **Policies** | What does each policy actually say? | 9 policies (stale flags); statements with "must"/"should" and suggestion chips | Accept or reject weak suggestions; **Sign off mapping** |
| **Gaps** | What do we need to write? | Drafted language for the 4 uncovered categories; coverage report by function | **Propose**, **Approve**, **Publish report** |

Global elements:
* Status strip, role switcher, activity log, Checks panel, presenter mode (`P`), reset, and tooltips on hover and keyboard focus.
* The required footer.

---

## Known answers
| ID | Case | Expected |
|---|---|---|
| K1 | Scope | 9 policies, 49 statements, 22 categories |
| K2 | Coverage before review | 14 full, 4 partial, 4 none |
| K3 | Recover | 0 of 2 covered; RC.RP and RC.CO none |
| K4 | Accept every weak suggestion | 8 suggestions; 15 full, 5 partial, 2 none |
| K5 | Stale | Access Control (43 months), Incident Response (33), Backup and Recovery (49) |
| K6 | Maps to nothing | S17 (fax machines), S27 (two-person invoice approval) |
| K7 | Breadth | AI Acceptable Use: 7 categories; Access Control: 1 |
| K8 | Approvals | The owner can't review suggestions; sign-off waits for review; only the owner signs off; the proposer can't approve; the owner approves; publishing waits for every review; only the CISO publishes |
| K9 | Closing Recover | With 2 new Backup and Recovery statements: RC.RP partial, RC.CO partial |
| K10 | Counts | "No categories", "1 category", "22 categories" |

Coverage by function, before review: Govern 4 of 6 full · Identify 2 of 3 · Protect 4 of 5 · Detect 1 of 2 · Respond 3 of 4 · Recover 0 of 2.

---

## Visual scheme 3 · Glacier
* Cool white background (#F5F8FB), white cards, slate ink. Manrope for text, IBM Plex Mono for IDs.
* Blue #2563EB fills fully covered categories. Amber marks partial coverage and weak suggestions; red dashed outlines mark gaps.
* Teal marks sign-offs and approved language; violet marks simulated AI.

## Files
| Path | Purpose |
|---|---|
| `index.html` | Page structure |
| `css/styles.css` | Glacier scheme, category grid, statements, gaps |
| `js/data.js` | `data/mapper.json`, wrapped for `file://` |
| `js/engine.js` | Coverage, staleness, orphans, approvals, K1–K10 (pure) |
| `js/app.js` | Views, reviews, sign-off, drafted language, report, log |
| `tools/reference_model.py` | The Python model that produced every number |
| `tools/wrap-data.js` | Wraps `data/mapper.json` into `js/data.js` |
| `tools/check-engine.js` | Confirms the JavaScript engine matches the Python model |
