# BC-10 · Security Due Diligence One-Pager for an Acquisition

**Created by Aby Rao** · part of [Cybersecurity Builder](../README.md), the companion repo to *Stop Running What Others Built: The Rise of the Cybersecurity Builder* (Triangle InfoSeCon 2026).

A one-page security diligence summary for a fictional acquisition, Tallyfin, written for the deal committee. It scores the target on the evidence it sent, not its questionnaire answers, turns the gaps into cost, time, and deal conditions, and checks the method against the last deal, Ledgerly.

**For demo purposes only. All data is fictional and does not represent any organization.** Built by Aby Rao.

**Visual scheme:** 10 · Monochrome Swiss (white and greys, black for structure and verified evidence, one red for gaps · Inter Tight + IBM Plex Mono).

![BC-10: Tallyfin says 91.7% ready; the evidence says 62.5%](thumbnail/bc-10.png)

## How to open

Open `index.html` in any modern browser. It needs no server, no login, and no internet connection; fonts are bundled locally.

## What's inside

* **One-pager:** verdict, four numbers, a simulated AI narrative, top risks, conditions, the Ledgerly calibration, a four-step sign-off, and Markdown download.
* **Claims and evidence:** 12 areas, what Tallyfin said and what it could show, with a lens toggle and **Why?**
* **Last deal:** Ledgerly's answers, evidence, and post-close test results next to Tallyfin's.
* **Everywhere:** a role switcher, a status strip, an activity log, 8 live known-answer checks, presenter mode (P), and reset.

## The reveal

Tallyfin's answers say **91.7%** ready; its evidence says **62.5%**. Five areas were claimed but not shown, including a SOC 2 Type I presented as Type II and a 2024 incident left out of the questionnaire. Fixing it costs **$800K and 9 months**, so the one-pager asks for **$1.0M in escrow**. Last deal, Ledgerly's answers overstated readiness by 42.8 points; its evidence was off by 7.2.

## Demo click path

1. **One-pager:** read the headline. **Why?** on the verdict and the conditions.
2. As Corporate Development: **Send** is blocked. As the diligence lead: **Draft**, then **Sign** is blocked (you drafted it).
3. As CISO: **Sign**. As General Counsel: **Approve**. As Corporate Development: **Send**.
4. **Claims and evidence:** toggle the lens; open Logging and Breach history.
5. **Last deal:** read the finding.

## Quality check

* `node tools/check-engine.js`: 20 of 20 comparisons match the Python reference model; 8 of 8 known-answer checks pass.
* Browser QA at 1920×1080 and 1366×768 across 24 steps (every view, blocked and approved sign-offs, presenter mode, Checks, log): 0 problems, no console errors, no network requests.
* Grammar scan: 320 lines, no real errors (the scanner flags "SOC 2 report" as a number before a singular noun).

## Files

`index.html` · `css/styles.css` · `js/app.js` · `js/engine.js` · `js/data.js` · `data/` · `tools/` · `assets/fonts/` · `thumbnail/bc-10.png` · `REQUIREMENTS.md`
