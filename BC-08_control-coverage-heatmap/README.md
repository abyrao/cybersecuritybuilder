# BC-08 · SOC 2 and ISO 27001 Control Coverage Heatmap by Business Unit

**Created by Aby Rao** · part of [Cybersecurity Builder](../README.md), the companion repo to *Stop Running What Others Built: The Rise of the Cybersecurity Builder* (Triangle InfoSeCon 2026).

A control coverage heatmap for a fictional software company: 6 business units × 10 control areas, with SOC 2 and ISO 27001 scope lenses and the revenue behind each unit. It shows which units we can vouch for to customers, and which ones our audit doesn't cover.

**For demo purposes only. All data is fictional and does not represent any organization.** Built by Aby Rao.

**Visual scheme:** 9 · Plum & Gold (plum for structure and audit scope, gold for revenue outside it · Outfit + Fira Code).

![BC-08 business units: Ledgerly is outside the SOC 2 report at 53.0% readiness](thumbnail/bc-08.png)

## How to open

Open `index.html` in any modern browser. It needs no server, no login, and no internet connection; fonts are bundled locally.

## What's inside

* **Heatmap:** pass rates for every unit and area, with lenses for SOC 2 and ISO 27001 scope. Arrows mark controls Corporate IT runs for everyone. Click any cell for its clause references and **Why?**
* **Business units:** ARR, customers, report requests, readiness, and the finding.
* **Actions:**
  * a statement to Ledgerly customers, drafted by a simulated AI, approved by Legal, sent by Sales;
  * a request to add Ledgerly to SOC 2 scope, approved by the CISO;
  * what fixing the central access review does to each row.
* **Everywhere:** a role switcher, a status strip, an activity log, 8 live known-answer checks, presenter mode (P), and reset.

## The reveal

Ledgerly, acquired in June 2026, is outside our SOC 2 report at **53.0% readiness**, with 8 of 10 areas below 70%. It holds **$17.0M of ARR (14.8%)**, and **118 of its 520 customers** asked for our SOC 2 report this year. Meanwhile, one missed access review in Corporate IT shows up as the same 62.5% in 5 rows, including Payments, which otherwise reads 91.8%.

## Demo click path

1. **Heatmap**, then **SOC 2 scope**: Ledgerly's row hatches out.
2. Click **Payments · Access**: inherited from Corporate IT. **Why?**
3. **Business units**: read the finding.
4. **Actions** as VP Sales: **Send** is blocked. As compliance: **Draft with AI**, then **Approve** is blocked (you drafted it). As General Counsel: **Approve**. As VP Sales: **Send**.
5. As compliance: **Request** the scope change. As CISO: **Approve**.

## Quality check

* `node tools/check-engine.js`: 85 of 85 comparisons match the Python reference model; 8 of 8 known-answer checks pass.
* Browser QA at 1920×1080 and 1366×768 across 26 steps (every view, blocked and approved actions, presenter mode, Checks, log): 0 problems, no console errors, no network requests.
* Grammar scan: 487 lines, no real errors (the scanner flags "SOC 2 report" as a number before a singular noun).

## Files

`index.html` · `css/styles.css` · `js/app.js` · `js/engine.js` · `js/data.js` · `data/` · `tools/` · `assets/fonts/` · `thumbnail/bc-08.png` · `REQUIREMENTS.md`
