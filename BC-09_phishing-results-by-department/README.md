# BC-09 · Phishing Simulation Results by Department, with Next Steps

**Created by Aby Rao** · part of [Cybersecurity Builder](../README.md), the companion repo to *Stop Running What Others Built: The Rise of the Cybersecurity Builder* (Triangle InfoSeCon 2026).

A quarterly phishing simulation report for a fictional 4,200-person company. It ranks departments two ways: by click rate, and by password risk, which weights each password entered by what that account can do. It then turns the results into next steps that people approve, and one page per department leader that never names anyone.

**For demo purposes only. All data is fictional and does not represent any organization.** Built by Aby Rao.

**Visual scheme:** 1 · Paper & Signal (warm paper, signal orange for passwords taken from privileged people, blue for reporting · Space Grotesk + IBM Plex Mono).

![BC-09 departments ranked by password risk: Finance moves from 7th to 1st](thumbnail/bc-09.png)

## How to open

Open `index.html` in any modern browser. It needs no server, no login, and no internet connection; fonts are bundled locally.

## What's inside

* **Overview:** the headline, the two rankings side by side, click and report rates by lure, and five findings, each with **Why?**
* **Departments:** click rate against report rate (bubble size is headcount), and a ranking you can switch between click rate and password risk.
* **Department:** campaign-by-campaign results, password entries by access tier, four comparisons with the company, and repeat clickers (IDs for HR only).
* **Next steps:** 7 steps drafted by a simulated AI. The awareness lead approves each; HR also approves anything about individuals.
* **Leader reports:** one page per department, counts only. It's released once every step that applies to the department is decided, and can be downloaded as Markdown.
* **Everywhere:**
  * a role switcher (awareness lead, HR business partner, CISO, VP Finance);
  * a status strip;
  * an activity log;
  * 10 live known-answer checks;
  * presenter mode;
  * reset;
  * tooltips on hover and keyboard focus.

## Demo click path

1. **Overview:** Finance clicks at **6.0%** against 9.0% company-wide, 7th of 9. But **4 of 22 payment approvers** entered their password. Click **Why?**
2. **Departments:** switch the ranking to **Password risk**. Finance moves up 6 places to 1st.
3. **Finance:** the fake invoice worked best here. 4 payment approvers × 5 points, plus 3 others: 23 points.
4. **Next steps:** as the awareness lead, approve N1–N5. N4 (coaching the 23 repeat clickers) waits for HR. Switch to **HR business partner** and approve it.
5. **Leader reports:** switch back to the awareness lead and **Release** Finance. Sales stays blocked until N7 is decided. Switch to **VP Finance**: only Finance's page is visible. **Download** it, then **Reset**.

**Keyboard:** `1`–`5` switch views · `P` presenter mode · `Esc` closes panels.

## Quality check

* `node tools/check-engine.js`: the JavaScript engine matches the Python model on all 151 comparisons (company totals; every department's counts, rates, risk, and ranks; every campaign; the rankings and findings). All 10 known-answer checks pass.
* The **Checks** panel runs K1–K10 live (see `REQUIREMENTS.md`): 10 of 10 pass.
* Playwright drove 25 states at 1920×1080 and 1366×768:
  * the overview with two **Why?** dialogs;
  * both rankings;
  * four departments, including repeat-clicker IDs as HR;
  * blocked, partial, and full approvals;
  * a blocked and a successful release, a draft, and the VP Finance's restricted view;
  * presenter mode on all five views;
  * checks and the log.

  Results:
  * no overlapping or clipped text;
  * nothing outside its box or the screen;
  * no horizontal scroll;
  * the footer always visible;
  * no console errors;
  * no network requests.
* A grammar scan of 540 distinct lines of visible text and tooltips checked singular and plural ("1 password entry", "1 pt", "No clicks", "1 person").

## Files

| Path | Purpose |
|---|---|
| `index.html` | Page structure |
| `css/styles.css` | Paper & Signal scheme, charts, tables, one-pager |
| `js/data.js` | Results data, wrapped from `data/phishing.json` |
| `js/engine.js` | Totals, rates, rankings, approvals, one-pagers, K1–K10 (pure) |
| `js/app.js` | Views, charts, approvals, release, log |
| `data/` | Source JSON and expected results |
| `tools/reference_model.py` | The Python model that produced every number |
| `tools/wrap-data.js` | Wraps `data/phishing.json` into `js/data.js` |
| `tools/check-engine.js` | Confirms the JavaScript engine matches the Python model |
| `assets/fonts/` | Space Grotesk and IBM Plex Mono (SIL Open Font License) |
| `thumbnail/bc-09.png` | Departments ranked by password risk, for promotion |
| `REQUIREMENTS.md` | Build requirements, rules, and known answers |
