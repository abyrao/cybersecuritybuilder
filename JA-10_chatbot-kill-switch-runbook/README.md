# JA-10 · Kill-Switch Runbook for a Customer-Facing Chatbot

**Created by Aby Rao** · part of [Cybersecurity Builder](../README.md), the companion repo to *Stop Running What Others Built: The Rise of the Cybersecurity Builder* (Triangle InfoSeCon 2026).

An interactive runbook for "Nova," a fictional customer-support chatbot, built on five kill levels instead of one off switch. For each alert it shows four things: what each level stops, how long it takes to approve and take effect at that hour, what it does to the support queue, and what it costs. Then it walks through the approvals, the messages to customers and staff, and the checks before Nova comes back.

**For demo purposes only. All data is fictional and does not represent any organization.** Built by Aby Rao.

**Visual scheme:** 6 · Terracotta Studio (warm linen, terracotta for the cost of over-reacting, teal for the recommended level · DM Sans + DM Mono).

![JA-10 levels: full off at peak vs disabling one tool](thumbnail/ja-10.png)

## How to open

Open `index.html` in any modern browser. It needs no server, no login, and no internet connection; fonts are bundled locally. No real switch is touched.

## What's inside

* **Triage:** four alerts. Each has 24 hours of telemetry (chats per hour and the harm metric against its alert threshold), three sample chats, a simulated classification, and four yes/no questions the incident commander confirms. The recommendation follows the answers.
* **Levels:** L0 Watch, L1 Tighten, L2 Disable a tool, L3 FAQ only, L4 Full off. Each shows what it stops, minutes to take effect, peak wait for a person, and the 4-hour cost. A headline compares Full off with the recommendation, and a chart shows the support queue for every level over the next 4 hours.
* **Pull:** the on-call roster at that hour with minutes to answer, the switch, signatures (two for L3 and L4, never the requester twice), past drills, and a night comparison: two signers vs the incident commander alone.
* **Tell:** a phone mock-up with the customer banner for the level and an editable internal update, both drafted (simulated). Comms and legal approve them.
* **Restore:** five checks, each with an owner. The incident commander restores only when all five are done. The incident record can be downloaded as Markdown.
* **Everywhere:**
  * a role switcher (incident commander, chatbot product owner, VP Digital, support lead, comms and legal);
  * a status strip;
  * an activity log;
  * 10 live known-answer checks;
  * presenter mode;
  * reset;
  * tooltips on hover and keyboard focus.

## Demo click path

1. **Triage:** alert S1. Refunds over $200 climb past the alert line. Nova is refunding $640 and $512. The recommendation is **L2 Disable a tool**.
2. **Levels:** Full off at 11:40 a.m. sends 2,380 chats an hour to a team that handles 600, and the wait passes **10 hours**. L2 stops it in 7 minutes with a 12-minute peak wait. Click **Why?**
3. **Pull:** **Request L2**. The switch flips; it's effective at 11:47 a.m. (simulated).
4. **Tell:** switch to **Comms and legal**. Click **Approve and publish** for the banner, then **Approve and send** for the internal update.
5. Click alert **S2**, the 2:10 a.m. data leak. Policy says Full off. **Request L4** as incident commander, then try to **Co-sign** yourself: blocked. Switch to **VP Digital** to co-sign. It takes 48 minutes, against 9 if the incident commander could pull it alone. Click **Propose runbook change**.
6. **Restore** S1: mark each check as its owner, then **Restore Nova to L0** as incident commander. Click **Download** for the record, then **Reset**.

**Keyboard:** `1`–`5` switch views · `P` presenter mode · `Esc` closes panels.

## Quality check

* `node tools/check-engine.js`: the JavaScript engine matches the Python model on all 282 comparisons, which cover every level of every alert: signatures, minutes, harm events, costs, queue peaks, and extra chats. All 10 known-answer checks pass.
* The **Checks** panel runs K1–K10 live (see `REQUIREMENTS.md`): 10 of 10 pass.
* Playwright drove 24 states at 1920×1080 and 1366×768:
  * all four alerts;
  * a changed triage answer;
  * the switch with one and two signers, including a blocked self-co-sign;
  * publishing;
  * a blocked checklist step, then a full restore;
  * presenter mode on three views;
  * checks and the log.

  Results:
  * no overlapping or clipped text;
  * nothing outside its box or the screen;
  * no horizontal scroll;
  * the footer always visible;
  * no console errors;
  * no network requests.
* A grammar scan of 609 distinct lines of visible text and tooltips checked singular and plural ("1 minute", "1 person needed", "1 co-signer").

## Files

| Path | Purpose |
|---|---|
| `index.html` | Page structure |
| `css/styles.css` | Terracotta Studio scheme, ladder, switch, phone mock-up, checklist |
| `js/data.js` | Runbook data, wrapped from `data/runbook.json` |
| `js/engine.js` | Approvals, recommendation, queue model, costs, drafts (simulated AI), rules, K1–K10 (pure) |
| `js/app.js` | Views, charts, approvals, log |
| `data/` | Source JSON and expected results |
| `tools/reference_model.py` | The Python model that produced every number |
| `tools/wrap-data.js` | Wraps `data/runbook.json` into `js/data.js` |
| `tools/check-engine.js` | Confirms the JavaScript engine matches the Python model |
| `assets/fonts/` | DM Sans and DM Mono (SIL Open Font License) |
| `thumbnail/ja-10.png` | Levels view for S1, for promotion |
| `REQUIREMENTS.md` | Build requirements, levels, rules, and known answers |
