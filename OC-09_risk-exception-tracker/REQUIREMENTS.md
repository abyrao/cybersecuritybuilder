# OC-09 · Risk Exception Tracker with 90-Day Expiry Reminders

**Build type:** Workflow (a tracker with reminders, renewals, and approvals) · **Mindset shift:** Ownership and craft · **Created by:** Aby Rao
**Visual scheme:** 7 · Graphite & Lime. Drawn at random from the least-used schemes, leaving out JA-07's Midnight Ops (the previous build) and OC-07's Glacier (the previous build on this wall).
**Status:** Prototype built (see README.md)

Requirements drafted by Claude on Dec 2, 2026 from the final deck's tile and the master template's ten build questions (`claude/Builder_Prototype_Template.md` in the project). **These answers are assumed:** Aby asked to finish the remaining builds in a batch without confirming each one. Change any answer and rerun `tools/reference_model.py`.

The final deck's Ownership and craft wall, tile 9, reads "Risk exception tracker with 90-day expiry reminders."

Every number below comes from `tools/reference_model.py`, which writes the files in `data/`. The page reproduces them exactly (see **Known answers**).

---

## The point of this build

A 90-day exception is a promise to fix something soon. Reminders make the promise visible, but they don't make anyone decide. This tracker counts decisions (renew, close, reassign) with a name on each, and shows how long "90 days" really lasts.

| | Operator | Builder |
|---|---|---|
| **Expiry** | A date in a spreadsheet | Countdown, reminders, and escalation, with expired exceptions called out |
| **Renewal** | Re-approve when asked | Owner requests, someone else approves; from the third renewal, only the CISO |
| **Ownership** | Whoever filed it | Departed owners flagged; GRC reassigns |

## The 10 build answers (assumed, Dec 2, 2026)

1. **What:** a tracker for 28 open security exceptions with countdowns, reminder history, an age chart, renewal and closure decisions, and owner reassignment.
2. **Problem:** exceptions approved for 90 days quietly run for a year or more, and reminders go to people who no longer work here.
3. **Users and decisions:** GRC analyst (Sofia Grant) tracks and reassigns; owners (Marcus Lee) request renewal or close; the security architect (Priya Nair) approves renewals 1 and 2; the CISO (Dev Mehta) approves renewal 3 onward.
4. **Fictional data:** 28 exceptions across patching, encryption, access, network, logging, and endpoint, each with system, risk, owner, first approval date, renewals, and compensating control. Recurring world: PAY-SFTP-01 and PayCadence, Dale Whitford (left Aug 3, 2026), Marcus Lee, Kenji Mori, Priya Nair.
5. **Business context:** 11 are high risk, including the payroll transfer to PayCadence and the ERP database.
6. **The reveal:** 7 exceptions have expired and are still in force (5 high risk), after 38 reminders and escalations. 5 were renewed 3 or more times and average 13.4 months old; the oldest is 500 days. Dale Whitford, who left in August, owns 4, and 13 of 57 reminders bounced.
7. **Click path:** Exceptions (EX-302 selected, Dale's, 30 days overdue) → filters → How long 90 days lasts → Reminders → reassign Dale's exceptions; renew EX-307 (architect) and EX-301 (CISO).
8. **AI vs people:** a simulated AI drafts a renewal brief from a fixed template (no model is called). Rules: the owner or GRC requests renewal; the requester can't approve; the security architect approves renewals 1 and 2; only the CISO approves renewal 3 onward; the owner or GRC closes; only GRC reassigns, and never to someone who has left.
9. **Known answers:** K1 to K8 below.
10. **Out of scope:** sending real email, ticketing integration, risk scoring, exception intake.

## Rules

* Expiry = first approval + 90 days × (renewals + 1). Days left counted from Dec 2, 2026.
* Status: below 0 expired; 0 to 14 due; 15 to 30 due soon; over 30 in date.
* Owner reminders at 30, 14, 7, and 0 days before expiry in the current cycle; weekly escalations to the approver after expiry. Reminders to someone who has left bounce.
* Renewing sets a new expiry 90 days from today.

## Views

1. **Exceptions:** table with countdowns and five filters; a detail panel with cycles, owner, compensating control, reminders, a simulated AI renewal brief, and decisions, with **Why?**
2. **How long 90 days lasts:** age of every exception in 90-day blocks, and the finding.
3. **Reminders:** every reminder this cycle, the departed owner's exceptions with reassignment, and the next 14 days.

## Known answers

| ID | Check | Expected |
|---|---|---|
| K1 | Status counts | 28 open: 7 expired, 4 due, 6 soon, 11 later |
| K2 | Expired, still in force | 5 high risk; 38 reminders and escalations |
| K3 | Renewed 3+ | 5, average 408 days (13.4 months); oldest EX-312 at 500 days |
| K4 | Owner left | 4 owned by Dale Whitford; 13 of 57 reminders bounced |
| K5 | Status edges | -1 expired, 0 due, 14 due, 15 soon, 30 soon, 31 ok |
| K6 | Reminder schedule | EX-311: 3; EX-302: 4 bounced plus 4 escalations |
| K7 | Approvals | wrong role, self-approval, missing CISO, and reassigning to a leaver blocked |
| K8 | Wording | "No exceptions", "1 exception", "expires today", "1 day left", "30 days overdue" |

## Files

`index.html`, `css/styles.css`, `js/app.js`, `js/engine.js`, `js/data.js`, `data/exceptions.json`, `data/expected.json`, `tools/reference_model.py`, `tools/wrap-data.js`, `tools/check-engine.js`, `assets/fonts/` (Space Grotesk, JetBrains Mono, OFL), `thumbnail/oc-09.png`.
