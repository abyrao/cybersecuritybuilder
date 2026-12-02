# OC-06 · Vulnerability Ticket Router

**Created by Aby Rao** · part of [Cybersecurity Builder](../README.md), the companion repo to *Stop Running What Others Built: The Rise of the Cybersecurity Builder* (Triangle InfoSeCon 2026).

Routes each vulnerability finding to the team that can actually fix it: Platform for base images, the repository owner for code, Network for appliances, and triage when the owner has left. It groups findings into one ticket per team and fix, with priority, a due date, and how to fix it. The triage lead approves the batch, teams accept or reassign, and every reassignment becomes a rule suggestion.

**For demo purposes only. All data is fictional and does not represent any organization.** Built by Aby Rao.

**Visual scheme:** 7 · Graphite & Lime (graphite, lime for the router's answer, rose for misroutes · Space Grotesk + JetBrains Mono).

![OC-06: the scanner's default sends 31 findings to Infrastructure; the router spreads them across 8 teams](thumbnail/oc-06.png)

## How to open

Open `index.html` in any modern browser. It needs no server, no login, and no internet connection; fonts are bundled locally. No real tickets are created.

## What's inside

* **Findings:** 9 fixes from this week's scan. For each finding: the team, the rule that matched, and the scanner's default (struck through when it's wrong), with **Why?**
* **Before vs after:** a flow from the scanner's default team to the router's team, days lost, and counts by team.
* **Tickets:** 8 queues and 19 tickets, each with priority, due date, assets, and fix guidance drafted by a simulated AI. **Create tickets**, then **Accept** or **Reassign** with a reason.
* **Rules:** six routing rules with how many findings each matched, and rule changes suggested by reassignments.
* **Everywhere:**
  * a role switcher (triage lead, Platform lead, Infrastructure lead, head of security operations);
  * a status strip;
  * an activity log;
  * 10 live known-answer checks;
  * presenter mode;
  * reset;
  * tooltips on hover and keyboard focus.

## Demo click path

1. **Findings:** the OpenSSL base-image fix. All 8 findings go to **Platform**; the scanner would have sent them to Infrastructure. Click **Why?**
2. **Before vs after:** **29 of 46** misrouted by default. Infrastructure would get 31 and can fix 2. That's 261 days of exposure lost to bounces.
3. **Tickets:** as the Platform lead, click **Create 19 tickets**: blocked. Switch to the triage lead and create them.
4. Switch to the Platform lead. **Accept** PLAT-401, then **Reassign** PLAT-402 (the kernel on kv-prod-01) to Infrastructure.
5. Open VULN-401: PAY-SFTP-01's owner left, so triage gets it with Priya Nair suggested. Open NET-403: known exploited, P1, due Dec 9.
6. **Rules:** RC-1 came from your reassignment. As the Platform lead you can't approve it; switch to the head of security operations and approve it. Then **Reset**.

**Keyboard:** `1`–`4` switch views · `P` presenter mode · `Esc` closes panels.

## Quality check

* `node tools/check-engine.js`: the JavaScript engine matches the Python model on all 74 comparisons (every finding's route, rule, and default; every ticket's key, team, size, priority, and due date; totals by team, rule, and priority). All 10 known-answer checks pass.
* The **Checks** panel runs K1–K10 live (see `REQUIREMENTS.md`): 10 of 10 pass.
* Playwright drove 23 states at 1920×1080 and 1366×768:
  * three fixes and a **Why?** dialog;
  * the before-vs-after flow;
  * a blocked and an approved batch;
  * a blocked and an approved acceptance, and a reassignment;
  * the triage, Network, and End-user computing queues;
  * a blocked and an approved rule change;
  * presenter mode on all four views;
  * checks and the log.

  Results:
  * no overlapping or clipped text;
  * nothing outside its box or the screen;
  * no horizontal scroll;
  * the footer always visible;
  * no console errors;
  * no network requests.
* A grammar scan of 432 distinct lines of visible text and tooltips checked singular and plural ("1 asset", "1 ticket", "1 finding").

## Files

| Path | Purpose |
|---|---|
| `index.html` | Page structure |
| `css/styles.css` | Graphite & Lime scheme, tables, flow, tickets |
| `js/data.js` | Routing data, wrapped from `data/router.json` |
| `js/engine.js` | Routing, grouping, priority, due dates, approvals, K1–K10 (pure) |
| `js/app.js` | Views, flow chart, batch, accept and reassign, rule changes, log |
| `data/` | Source JSON and expected results |
| `tools/reference_model.py` | The Python model that produced every number |
| `tools/wrap-data.js` | Wraps `data/router.json` into `js/data.js` |
| `tools/check-engine.js` | Confirms the JavaScript engine matches the Python model |
| `assets/fonts/` | Space Grotesk and JetBrains Mono (SIL Open Font License) |
| `thumbnail/oc-06.png` | Before vs after, for promotion |
| `REQUIREMENTS.md` | Build requirements, rules, and known answers |
