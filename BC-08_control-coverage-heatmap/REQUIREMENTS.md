# BC-08 · SOC 2 and ISO 27001 Control Coverage Heatmap by Business Unit

**Build type:** Dashboard (a heatmap with business context and two approval flows) · **Mindset shift:** Business communication · **Created by:** Aby Rao
**Visual scheme:** 9 · Plum & Gold. Drawn at random from the least-used schemes, leaving out OC-07's Glacier (the previous build) and BC-09's Paper & Signal (the previous build on this wall).
**Status:** Prototype built (see README.md)

Requirements drafted by Claude on Dec 2, 2026 from the final deck's tile and the master template's ten build questions (`claude/Builder_Prototype_Template.md` in the project). **These answers are assumed:** Aby asked to finish the remaining builds in a batch without confirming each one. Change any answer and rerun `tools/reference_model.py`.

The final deck's Business communication wall, tile 8, reads "SOC 2 and ISO 27001 control coverage heatmap by business unit."

Every number below comes from `tools/reference_model.py`, which writes the files in `data/`. The page reproduces them exactly (see **Known answers**).

---

## The point of this build

A compliance heatmap usually answers "how green are we?" The better question for the business is "which units can we vouch for to customers, and does our audit cover them?" This build puts audit scope and revenue on the same screen as the test results.

| | Operator | Builder |
|---|---|---|
| **Heatmap** | Pass rates by control | Pass rates by unit and area, with SOC 2 and ISO scope lenses |
| **Central controls** | A red cell per unit | One owner, one fix: the inherited control shows in every row it touches |
| **Customers** | Send the SOC 2 report to whoever asks | A statement for customers the report doesn't cover, approved by Legal |

## The 10 build answers (assumed, Dec 2, 2026)

1. **What:** a heatmap of last cycle's control test results, 6 business units × 10 control areas, with SOC 2 and ISO 27001 scope lenses, a business view per unit, and two actions.
2. **Problem:** leadership sees "SOC 2: clean" and assumes it covers the company. It covers 4 of 5 revenue units. The acquisition isn't in it, and its customers are asking for our report.
3. **Users and decisions:** compliance lead (Hannah Reyes) decides what to raise; General Counsel (Grace Kim) approves what customers hear; VP Sales (Marcus Webb) sends it; CISO (Dev Mehta) approves audit scope.
4. **Fictional data:** 10 areas mapped to real SOC 2 criteria and ISO/IEC 27001:2022 Annex A references; 6 units (Core Platform, Payments, Customer Portal, Data and Analytics, Ledgerly acquired Jun 2026, Corporate IT); pass and test counts per cell; ARR, customers, and report requests per unit. Access control, people security, and vendor management run centrally in Corporate IT and are inherited by every unit except Ledgerly.
5. **Business context:** $115.0M ARR; 623 customer requests for our SOC 2 report this year.
6. **The reveal:** Ledgerly is outside the SOC 2 report at 53.0% readiness, with 8 of 10 areas below 70% (6 failing). It holds $17.0M ARR (14.8%), and 118 of its 520 customers asked for our report. Supporting: one central access review (5 of 8 tests, 62.5%) shows up in 5 rows, including Payments, which otherwise reads 91.8%; ISO's certificate scope leaves out $44.5M ARR.
7. **Click path:** Heatmap → SOC 2 lens (Ledgerly hatches out) → Payments · Access (inherited, Why?) → Business units (the finding) → Actions: draft, approve, send the statement; request and approve the scope change.
8. **AI vs people:** the customer statement is drafted by a simulated AI (a fixed template filled with the page's numbers; no model is called). Rules: compliance drafts, Legal approves (not the drafter), Sales sends only after approval. Compliance requests the scope change; the CISO approves (not the requester).
9. **Known answers:** K1 to K8 below.
10. **Out of scope:** real audit evidence, sampling rules, auditor opinions, sending anything, other frameworks.

## Rules

* Cell result = passed ÷ tests × 100, rounded half-up to one decimal. Inherited cells (central areas, units that inherit) use Corporate IT's tests.
* Bands: 90 and up strong; 75–89.9 ok; 60–74.9 weak; below 60 failing.
* Readiness = all passed ÷ all tests across the 10 areas.
* A cell is in a lens if its unit is in that audit's scope.

## Views

1. **Heatmap:** 60 cells, lens toggle (all, SOC 2, ISO 27001), a cell panel with clause references, who runs it, and **Why?**
2. **Business units:** a card per unit (ARR, customers, report requests, a mini heat strip, readiness, areas below 70%, **Why?**) and the finding.
3. **Actions:** the customer statement (simulated AI, three steps), the scope change, and what fixing the central access review does to each row.

## Known answers

| ID | Check | Expected |
|---|---|---|
| K1 | Grid and scope | 60 cells; 50 in SOC 2 scope; 30 in ISO scope |
| K2 | Ledgerly | 53.0%, 8 areas below 70%, outside SOC 2, $17.0M (14.8%), 118 requests |
| K3 | Central access review | 62.5% in 5 rows |
| K4 | Payments | 91.8%, 1 area below 70%, inherited |
| K5 | ISO scope | $44.5M ARR outside |
| K6 | Bands | 90 strong, 89.9 ok, 75 ok, 74.9 weak, 60 weak, 59.9 failing |
| K7 | Approvals | wrong role and self-approval blocked at every step |
| K8 | Wording | "No areas", "1 area", "8 areas" |

## Files

`index.html`, `css/styles.css`, `js/app.js`, `js/engine.js`, `js/data.js`, `data/coverage.json`, `data/expected.json`, `tools/reference_model.py`, `tools/wrap-data.js`, `tools/check-engine.js`, `assets/fonts/` (Outfit, Fira Code, OFL), `thumbnail/bc-08.png`.
