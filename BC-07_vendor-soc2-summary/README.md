# BC-07 · Vendor SOC 2 Report Summary for Procurement

**Created by Aby Rao** · part of [Cybersecurity Builder](../README.md), the companion repo to *Stop Running What Others Built: The Rise of the Cybersecurity Builder* (Triangle InfoSeCon 2026).

Turns each vendor's SOC 2 report into one page procurement can act on, ordered by renewal date. Each page leads with a recommendation (renew, renew with conditions, or hold). It then checks four things the cover never shows: a qualified opinion, a stale audit period, a report that covers the wrong product, and controls the report assumes *we* run but don't.

**For demo purposes only. All data is fictional and does not represent any organization.** Built by Aby Rao.

**Visual scheme:** 10 · Monochrome Swiss (white, black rules, red only for gaps on our side · Inter Tight + IBM Plex Mono).

![BC-07 PayCadence summary: the gaps are ours](thumbnail/bc-07.png)

## How to open

Open `index.html` in any modern browser. It needs no server, no login, and no internet connection; fonts are bundled locally.

## What's inside

* **Calendar:** 40 vendor renewals over 12 months in four tier lanes. Dots are sized by spend and styled by the assurance we hold. A red ring marks a gap on our side. A list shows the next 90 days (17 vendors, $2.89M).
* **Summary:** one page per report, with a recommendation stamp and six rows:
  * opinion;
  * audit period (a timeline with any bridge letter and the uncovered gap);
  * scope (what the report covers vs what we buy);
  * exceptions (sample dots);
  * subservice organizations;
  * our side.

  Every row has a **Why?**, and the source quotes carry page numbers (extraction simulated).
* **Our side:** each complementary user entity control (CUEC) the report assumes we run, checked against our identity provider export and access review log. A matrix covers all 6 reports, and actions with owners need **Acknowledge** from the business owner.
* **Memo:** an AI-drafted (simulated) one-page memo with contract conditions and our-side actions. Then a 5-step approval: draft, analyst approves, send, procurement decides (a reason is required to go against the recommendation), owner acknowledges. **Download** as Markdown, or **Print**.
* **Portfolio:** tier × assurance matrix with count and spend; click a cell to list its vendors. 7 critical or high vendors have no SOC 2 Type II ($1.73M).
* **Everywhere:** role switcher (vendor risk analyst, procurement manager, business owner), status strip, activity log, 12 live known-answer checks, presenter mode, reset, and tooltips on hover and keyboard focus.

## Demo click path

1. **Calendar:** TalentLoop renews in 9 days. PayCadence's dot carries a red ring. Click **PayCadence**.
2. **Summary:** opinion, period, scope, exceptions, and subservice are all clean. **Our side: 2 of 4 controls in place** is in red. Click its **Why?**
3. **Our side:** admin access was last reviewed 349 days ago, and 38 local accounts skip SSO and MFA. The matrix shows the same pattern at CloudVault.
4. **Memo:** "Renew PayCadence. The report is clean; the gaps are ours." **Approve summary**, then **Send**.
5. Switch to **Procurement manager** → **Renew with conditions**. Switch to **Business owner** → **Acknowledge**.
6. Pick **TalentLoop** (qualified, Hold, 9 days) and **Helix** (report covers the wrong product) for contrast.
7. **Portfolio:** the hatched Gap cells, 7 critical or high vendors with nothing on file. **Reset** when done.

**Keyboard:** `1`–`5` switch views · `P` presenter mode · `Esc` closes panels.

## Quality check

* `node tools/check-engine.js`: the JavaScript engine matches the Python model on all 84 comparisons (portfolio totals, the tier × assurance matrix, and every recommendation, finding, severity, clause, and action). All 12 known-answer checks pass.
* The **Checks** panel runs K1–K12 live (see `REQUIREMENTS.md`): 12 of 12 pass.
* Playwright drove 24 states at 1920×1080 and 1366×768: all six vendors in Summary, Our side, and Memo; a blocked approval; the full approval flow; the portfolio drill-down; presenter mode on three views; checks and the log. Results:
  * no overlapping or clipped text, including calendar labels (placed to avoid collisions);
  * nothing outside its box or the screen;
  * no horizontal scroll;
  * the footer always visible;
  * no console errors;
  * no network requests.
* A grammar scan of 613 distinct lines of visible text and tooltips checked singular and plural ("1 day", "1 action", "0 findings").

## Files

| Path | Purpose |
|---|---|
| `index.html` | Page structure |
| `css/styles.css` | Monochrome Swiss scheme, calendar, summary page, matrices, approval steps, print |
| `js/data.js` | Vendor, report, and control data, wrapped from `data/*.json` |
| `js/engine.js` | Tiering, findings, recommendations, memo drafts (simulated AI), approval rules, K1–K12 (pure) |
| `js/app.js` | Views, charts, approvals, log |
| `data/` | Source JSON and expected results |
| `tools/reference_model.py` | The Python model that produced every number |
| `tools/wrap-data.js` | Wraps `data/*.json` into `js/data.js` |
| `tools/check-engine.js` | Confirms the JavaScript engine matches the Python model |
| `assets/fonts/` | Inter Tight and IBM Plex Mono (SIL Open Font License) |
| `thumbnail/bc-07.png` | PayCadence summary, for promotion |
| `REQUIREMENTS.md` | Build requirements, rules, and known answers |
