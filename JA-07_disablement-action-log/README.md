# JA-07 · Action Log for Automated Account Disablement: What, When, and Why

**Created by Aby Rao** · part of [Cybersecurity Builder](../README.md), the companion repo to *Stop Running What Others Built: The Rise of the Cybersecurity Builder* (Triangle InfoSeCon 2026).

An action log for a fictional account disablement bot: 46 disablements in November 2026 across four rules, each with what was done, when, and why. It shows which rules can explain themselves, and routes the ones that can't to a person.

**For demo purposes only. All data is fictional and does not represent any organization.** Built by Aby Rao.

**Visual scheme:** 2 · Midnight Ops (dark; cyan for structure, teal when a why is recorded, amber when it isn't, red for reversals · Inter + JetBrains Mono).

![JA-07 by rule: the anomaly rule records a why on 1 of 10 actions and is wrong 40% of the time](thumbnail/ja-07.png)

## How to open

Open `index.html` in any modern browser. It needs no server, no login, and no internet connection; fonts are bundled locally.

## What's inside

* **Action log:** every action with what, when, and why chips, four filters, and a detail panel with the evidence, signals, outcome, and **Why?**
* **By rule:** actions, median minutes to act, wrong %, and why recorded for each rule; a November timeline; the finding.
* **Review:**
  * the 9 actions with no why, reviewed by the IAM lead;
  * a change to what the bot may do, requested by IAM and approved by the CISO;
  * CSV export for audit.
* **Everywhere:** a role switcher, a status strip, an activity log, 8 live known-answer checks, presenter mode (P), and reset.

## The reveal

37 of 46 actions record a why. All 9 that don't come from the anomaly rule, a simulated AI that logged a score but not the signals behind it. **4 of those 9 were wrong (44.4%)**, against 1 of 37 with a why (2.7%). It disabled 3 service and executive accounts, and all 3 were reversed: PAY-SFTP-01 was down 3 h 40 min, and payroll files to PayCadence missed two runs.

## Demo click path

1. **Action log:** PAY-SFTP-01 is selected. Read the amber **Why · not recorded** block, then the reversal.
2. Filter **No why**, then **Service and exec**.
3. **By rule:** read the finding. **Why?** on the anomaly rule.
4. **Review** as internal audit: **Uphold** is blocked. As IAM lead: uphold or reverse the 5 that still stand.
5. As IAM lead: **Request** the rule change. **Approve** is blocked (you requested it). As CISO: **Approve**.

## Quality check

* `node tools/check-engine.js`: 37 of 37 comparisons match the Python reference model; 8 of 8 known-answer checks pass.
* Browser QA at 1920×1080 and 1366×768 across 24 steps (every view and filter, blocked and approved actions, presenter mode, Checks, activity log): 0 problems, no console errors, no network requests.
* Grammar scan: 474 lines, no real errors (the scanner flags "1 of 10 record", where "record" agrees with "actions").

## Files

`index.html` · `css/styles.css` · `js/app.js` · `js/engine.js` · `js/data.js` · `data/` · `tools/` · `assets/fonts/` · `thumbnail/ja-07.png` · `REQUIREMENTS.md`
