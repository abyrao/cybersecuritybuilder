# OC-09 · Risk Exception Tracker with 90-Day Expiry Reminders

**Created by Aby Rao** · part of [Cybersecurity Builder](../README.md), the companion repo to *Stop Running What Others Built: The Rise of the Cybersecurity Builder* (Triangle InfoSeCon 2026).

A tracker for 28 fictional security exceptions, each approved for 90 days at a time. It counts down to expiry, shows every reminder and whether it reached anyone, and records who renewed, closed, or reassigned each one.

**For demo purposes only. All data is fictional and does not represent any organization.** Built by Aby Rao.

**Visual scheme:** 7 · Graphite & Lime (dark; lime for in date, amber for due, rose for expired, lavender for renewed cycles · Space Grotesk + JetBrains Mono).

![OC-09: how long a 90-day exception lasts](thumbnail/oc-09.png)

## How to open

Open `index.html` in any modern browser. It needs no server, no login, and no internet connection; fonts are bundled locally.

## What's inside

* **Exceptions:** countdowns, five filters, and a detail panel with cycles, owner, compensating control, reminders, a simulated AI renewal brief, and decisions, each with **Why?**
* **How long 90 days lasts:** every exception's age in 90-day blocks, and the finding.
* **Reminders:** everything sent this cycle, the departed owner's exceptions with reassignment, and the next 14 days.
* **Everywhere:** a role switcher, a status strip, an activity log, 8 live known-answer checks, presenter mode (P), and reset.

## The reveal

**7 exceptions expired and are still in force**, 5 of them high risk, after 38 reminders and escalations. 5 were renewed 3 or more times and average **13.4 months** old. Dale Whitford left in August and still owns 4; **13 of 57 reminders bounced**.

## Demo click path

1. **Exceptions:** EX-302 (Dale's, 30 days overdue) is selected. **Draft brief**.
2. Filter **Renewed 3+**, then **Owner left**.
3. **How long 90 days lasts:** read the finding.
4. **Reminders** as Marcus Lee: **Reassign** is blocked. As GRC: reassign Dale's exceptions.
5. EX-307 as Marcus: **Request renewal**, then **Approve** is blocked. As the security architect: **Approve**. EX-301 needs the CISO.

## Quality check

* `node tools/check-engine.js`: 81 of 81 comparisons match the Python reference model; 8 of 8 known-answer checks pass.
* Browser QA at 1920×1080 and 1366×768 across 26 steps (every view and filter, blocked and approved actions, presenter mode, Checks, log): 0 problems, no console errors, no network requests.
* Grammar scan: 574 lines, 0 flags.

## Files

`index.html` · `css/styles.css` · `js/app.js` · `js/engine.js` · `js/data.js` · `data/` · `tools/` · `assets/fonts/` · `thumbnail/oc-09.png` · `REQUIREMENTS.md`
