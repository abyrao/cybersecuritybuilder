# BC-06 · HR Access Risk Scorecard

**Created by Aby Rao** · part of [Cybersecurity Builder](../README.md), the companion repo to *Stop Running What Others Built: The Rise of the Cybersecurity Builder* (Triangle InfoSeCon 2026).

A scorecard that grades each department on departed users who still have access and on privileged access hygiene. Each departed account is weighted by what it can do, so a domain admin counts for more than a CRM login. The scorecard shows HR where the problem starts and runs a disable queue with HR, CISO, and IAM approvals. Department leaders get their own page, released by the CISO.

**For demo purposes only. All data is fictional and does not represent any organization.** Built by Aby Rao.

**Visual scheme:** 11 · Confetti Grid (cream dot grid, pink for privileged departed accounts, letter grades · Bricolage Grotesque + Red Hat Mono).

![BC-06 scorecard: Engineering grades F on one domain admin; Sales has more accounts but less risk](thumbnail/bc-06.png)

## How to open

Open `index.html` in any modern browser. It needs no server, no login, and no internet connection; fonts are bundled locally. Nothing is disabled for real.

## What's inside

* **Scorecard:** 9 departments with grade, score, and seven measures as a heatmap. Sort by score or by departed accounts; the callout shows what the count hides.
* **Department:** the score, built from 100 minus four deductions, three comparisons with the company, and the departed accounts still active (IDs only).
* **Root cause:** late HR entries against days to disable, with fixes drafted by a simulated AI.
* **Actions:** the 36 departed accounts, highest risk first, each with its approval steps, and the release of leader scorecards.
* **Everywhere:**
  * a role switcher (CISO, HR business partner, IAM lead, VP Engineering);
  * a status strip;
  * an activity log;
  * 9 live known-answer checks;
  * presenter mode;
  * reset;
  * tooltips on hover and keyboard focus.

## Demo click path

1. **Scorecard:** **Sort by departed accounts**: Sales is first with 14. **Sort by score**: Engineering is first, grade F. Click **Why?**
2. **Engineering:** 100 − 34 for departed accounts (a domain admin, still active 61 days) − 6.6 − 9 − 4 = 46.
3. **Root cause:** 41.2% of terminations were entered after the last day. HR and Legal enter them on time and disable the same day.
4. **Actions:** as the **IAM lead**, **Disable** the domain admin: blocked. Switch to **HR** and **Confirm departure**, then the **CISO** to approve, then back to IAM to disable.
5. As the CISO, **Release to 9 leaders**. Switch to **VP Engineering**: only Engineering is visible. Then **Reset**.

**Keyboard:** `1`–`4` switch views · `P` presenter mode · `Esc` closes panels.

## Quality check

* `node tools/check-engine.js`: the JavaScript engine matches the Python model on all 83 comparisons (every department's counts, points, percentages, score, and grade; company totals; both rankings). All 9 known-answer checks pass.
* The **Checks** panel runs K1–K9 live (see `REQUIREMENTS.md`): 9 of 9 pass.
* Playwright drove 24 states at 1920×1080 and 1366×768:
  * both sorts and two **Why?** dialogs;
  * Engineering, Legal (no departed accounts), and Sales;
  * the root cause chart;
  * blocked, partial, and complete disables;
  * a blocked and a successful release;
  * the leader's view of all four views;
  * presenter mode on all four views;
  * checks and the log.

  Results:
  * no overlapping or clipped text;
  * nothing outside its box or the screen;
  * no horizontal scroll;
  * the footer always visible;
  * no console errors;
  * no network requests.
* A grammar scan of 420 distinct lines of visible text and tooltips checked singular and plural ("1 departed account", "No departed accounts", "1 departure").

## Files

| Path | Purpose |
|---|---|
| `index.html` | Page structure |
| `css/styles.css` | Confetti Grid scheme, heatmap, score breakdown, queue |
| `js/data.js` | Scorecard data, wrapped from `data/scorecard.json` |
| `js/engine.js` | Points, scores, grades, ranking, approvals, K1–K9 (pure) |
| `js/app.js` | Views, heatmap, scatter, disable queue, release, log |
| `data/` | Source JSON and expected results |
| `tools/reference_model.py` | The Python model that produced every number |
| `tools/wrap-data.js` | Wraps `data/scorecard.json` into `js/data.js` |
| `tools/check-engine.js` | Confirms the JavaScript engine matches the Python model |
| `assets/fonts/` | Bricolage Grotesque and Red Hat Mono (SIL Open Font License) |
| `thumbnail/bc-06.png` | The scorecard, for promotion |
| `REQUIREMENTS.md` | Build requirements, scoring rules, and known answers |
