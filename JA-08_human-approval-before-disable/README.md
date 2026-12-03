# JA-08 · Human Approval Before Disabling Executive or Service Accounts

**Created by Aby Rao** · part of [Cybersecurity Builder](../README.md), the companion repo to *Stop Running What Others Built: The Rise of the Cybersecurity Builder* (Triangle InfoSeCon 2026).

The follow-up to JA-07. For executives and business-critical service accounts, the disablement bot now contains the account in seconds and holds the disablement for a named person. This prototype shows today's queue, replays November under the rule, and lists who decides for each protected account.

**For demo purposes only. All data is fictional and does not represent any organization.** Built by Aby Rao.

**Visual scheme:** 11 · Confetti Grid (cream with a dot grid; indigo for held, sun for over time, teal for kept, pink for disabled · Bricolage Grotesque + Red Hat Mono).

![JA-08: November replayed under the hold rule](thumbnail/ja-08.png)

## How to open

Open `index.html` in any modern browser. It needs no server, no login, and no internet connection; fonts are bundled locally.

## What's inside

* **Waiting on a person:** 6 held requests with timers and routing. Each shows what the bot saw, what it already contained, a simulated AI context summary, who decides, and **Why?**
* **November, replayed:** JA-07's 46 actions, automatic or held, and the finding.
* **Protected accounts:** 41 service accounts (assign owners to the 9 without one), 18 executives, and the hold rule.
* **Everywhere:** a role switcher, a status strip, an activity log, 8 live known-answer checks, presenter mode (P), and reset.

## The reveal

Under the hold rule, **3 of November's 46** disablements would have waited for a person, and **all 3 were wrong**: PAY-SFTP-01, Carla Ortiz, and svc-build-runner. That's **5 h 35 min** of lockout avoided with no real threat delayed. The catch: **9 of 41** protected service accounts have no owner, so their holds page someone who doesn't know the system.

## Demo click path

1. **Waiting on a person:** svc-ci-deployer. As IAM: **Disable** is blocked. As Marcus Lee (owner): **Disable**.
2. Carla Ortiz: as CISO, **Keep enabled**. Dev Mehta: as CISO, blocked (his own account); as CEO, **Disable**.
3. svc-report-etl and Nina Patel are past their limits: the next person can decide.
4. **November, replayed:** filter **Held**; read the finding.
5. **Protected accounts:** as IAM, assign owners to the 9 ownerless services.

## Quality check

* `node tools/check-engine.js`: 25 of 25 comparisons match the Python reference model; 8 of 8 known-answer checks pass.
* Browser QA at 1920×1080 and 1366×768 across 25 steps (every view, blocked and allowed decisions, escalations, presenter mode, Checks, log): 0 problems, no console errors, no network requests.
* Grammar scan: 479 lines, 0 flags.

## Files

`index.html` · `css/styles.css` · `js/app.js` · `js/engine.js` · `js/data.js` · `data/` · `tools/` · `assets/fonts/` · `thumbnail/ja-08.png` · `REQUIREMENTS.md`
