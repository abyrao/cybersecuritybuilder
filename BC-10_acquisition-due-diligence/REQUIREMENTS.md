# BC-10 · Security Due Diligence One-Pager for an Acquisition

**Build type:** Report (a one-pager for the deal committee, with sign-off) · **Mindset shift:** Business communication · **Created by:** Aby Rao
**Visual scheme:** 10 · Monochrome Swiss. Drawn at random from the least-used schemes, leaving out OC-09's Graphite & Lime (the previous build) and BC-08's Plum & Gold (the previous build on this wall).
**Status:** Prototype built (see README.md)

Requirements drafted by Claude on Dec 2, 2026 from the final deck's tile and the master template's ten build questions (`claude/Builder_Prototype_Template.md` in the project). **These answers are assumed:** Aby asked to finish the remaining builds in a batch without confirming each one. Change any answer and rerun `tools/reference_model.py`.

The final deck's Business communication wall, tile 10, reads "Security due diligence one-pager for an acquisition."

Every number below comes from `tools/reference_model.py`, which writes the files in `data/`. The page reproduces them exactly (see **Known answers**).

---

## The point of this build

Security diligence usually ends as a long questionnaire nobody on the deal team reads. This build turns it into one page with a verdict, a cost, a timeline, and deal conditions, and scores the target on its evidence rather than its answers, calibrated against the last acquisition.

| | Operator | Builder |
|---|---|---|
| **Input** | The target's questionnaire answers | Answers checked against evidence, area by area |
| **Output** | "No major concerns" | A verdict, remediation cost and time, and escrow and warranty terms |
| **Calibration** | None | Last deal's answers, evidence, and post-close test results side by side |

## The 10 build answers (assumed, Dec 2, 2026)

1. **What:** a one-pager on Tallyfin (a fictional expense-management SaaS) for the deal committee, the 12-area claims-and-evidence table behind it, and a comparison with Ledgerly.
2. **Problem:** the last acquisition, Ledgerly, looked ready on its answers and tested at 53.0% after close; it now sits outside our SOC 2 report (BC-08).
3. **Users and decisions:** security diligence lead (Hannah Reyes) drafts; CISO (Dev Mehta) signs the rating; General Counsel (Grace Kim) approves the conditions; VP Corporate Development (Nina Patel) sends it to the deal committee.
4. **Fictional data:** Tallyfin (210 employees, $24.0M ARR, 900 customers, $96.0M price, closing Feb 2027); 12 areas with claim, evidence, severity, remediation cost, and months; Ledgerly's diligence results from Apr 2026.
5. **Business context:** Tallyfin's customers will ask for our SOC 2 report the day the deal closes.
6. **The reveal:** Tallyfin's answers say 91.7% ready; the evidence says 62.5%. 5 areas were claimed but not shown, including a SOC 2 Type I presented as Type II and an undisclosed 2024 incident. Remediation is $800K and 9 months; escrow $1.0M (1.0% of price). Last deal, answers were off by 42.8 points and evidence by 7.2.
7. **Click path:** One-pager → Why? on the verdict → Claims and evidence (lens toggle; Logging, Breach history) → Last deal → sign-off: draft, CISO, Legal, send.
8. **AI vs people:** a simulated AI writes the narrative paragraph from a fixed template (no model is called). Rules: only the diligence lead drafts; the drafter can't sign or approve; only the CISO signs the rating; only Legal approves the conditions; only Corporate Development sends, and only after both.
9. **Known answers:** K1 to K8 below.
10. **Out of scope:** valuation, legal drafting, live evidence collection, more than one target.

## Rules

* Answer score: yes 1, partly 0.5, no 0. Evidence score: verified 1, partial 0.5, none 0. Readiness = average × 100, rounded half-up to one decimal.
* Claimed but not shown: answered yes, evidence not verified.
* Remediation = sum of area estimates; timeline = the longest item. Escrow = remediation × 1.25.
* Top risks: high severity first, then longest, then most expensive.

## Views

1. **One-pager:** headline, verdict, four numbers, a simulated AI narrative, top risks, conditions, the Ledgerly calibration, sign-off, and Markdown download.
2. **Claims and evidence:** the 12 areas with a lens toggle and a detail panel, each with **Why?**
3. **Last deal:** answers, evidence, and tested readiness for Ledgerly and Tallyfin, and the finding.

## Known answers

| ID | Check | Expected |
|---|---|---|
| K1 | Claimed vs evidenced | 91.7%, 62.5%, 29.2 points apart |
| K2 | Claimed, not shown | IAM, LOG, INC, RPT, BRCH |
| K3 | Cost and escrow | $800K, 9 months, $1.0M escrow = 1.0% of price |
| K4 | Ledgerly | answers 95.8% vs tested 53.0% (42.8 off); evidence 45.8% (7.2 off) |
| K5 | Top risks | RPT, LOG, IAM, BRCH, TEAM |
| K6 | Weights | 100, 0, 75, 50 on test inputs |
| K7 | Approvals | wrong role, self-sign, and sending early all blocked |
| K8 | Wording | "No gaps", "1 gap", "1 month", "9 months" |

## Files

`index.html`, `css/styles.css`, `js/app.js`, `js/engine.js`, `js/data.js`, `data/diligence.json`, `data/expected.json`, `tools/reference_model.py`, `tools/wrap-data.js`, `tools/check-engine.js`, `assets/fonts/` (Inter Tight, IBM Plex Mono, OFL), `thumbnail/bc-10.png`.
