# JA-08 · Human Approval Before Disabling Executive or Service Accounts

**Build type:** Simulator (replays last month under the new rule) with a live approval queue · **Mindset shift:** Judgment and accountability · **Created by:** Aby Rao
**Visual scheme:** 11 · Confetti Grid. Drawn at random from the least-used schemes, leaving out BC-10's Monochrome Swiss (the previous build) and JA-07's Midnight Ops (the previous build on this wall).
**Status:** Prototype built (see README.md)

Requirements drafted by Claude on Dec 2, 2026 from the final deck's tile and the master template's ten build questions (`claude/Builder_Prototype_Template.md` in the project). **These answers are assumed:** Aby asked to finish the remaining builds in a batch without confirming each one. Change any answer and rerun `tools/reference_model.py`.

The final deck's Judgment and accountability wall, tile 8, reads "Human approval step before disabling executive or service accounts."

Every number below comes from `tools/reference_model.py`, which reads JA-07's action log and writes the files in `data/`. The page reproduces them exactly (see **Known answers**).

---

## The point of this build

JA-07 showed that every executive and service account the bot disabled in November was a mistake. The answer isn't to switch automation off; it's to let the bot contain in seconds and have the right person decide on disabling. This build shows who that person is, what they see, and what last month would have looked like.

| | Operator | Builder |
|---|---|---|
| **Protected accounts** | Same rules as everyone | Bot contains, then a named person decides |
| **Who decides** | Whoever is on call | The service owner, or the CISO for executives; never the account holder |
| **Evidence it works** | Hope | November replayed under the rule |

## The 10 build answers (assumed, Dec 2, 2026)

1. **What:** a queue of disablements held for a person, a replay of November under the hold rule, and the protected account list with owners.
2. **Problem:** the disablement bot locked out payroll, an executive, and the build pipeline in November, all by mistake.
3. **Users and decisions:** service owners (Marcus Lee) decide for their service accounts; the IAM lead (Chris Yoon) decides for ownerless services and assigns owners; the CISO (Dev Mehta) decides for executives; the CEO (Morgan Hale) for the CISO's own account and late executive holds.
4. **Fictional data:** 18 executives and 41 critical service accounts (9 with no owner); JA-07's 46 November actions; 6 held requests on Dec 2 with signal, containment, context, and time since flagged.
5. **Business context:** PAY-SFTP-01 carries payroll to PayCadence; executives approve quarter close.
6. **The reveal:** under the hold rule, 3 of November's 46 actions would have waited for a person, and all 3 were wrong: 335 minutes of lockout avoided, no real threat delayed. 2 wrong disablements of ordinary accounts remain (JA-07's signals rule fixes those). 9 of 41 protected services have no owner, so their holds page someone who doesn't know the system.
7. **Click path:** Queue (svc-ci-deployer) → IAM blocked, owner disables → Carla Ortiz (CISO keeps) → Dev Mehta's own account (CEO) → overdue holds → November, replayed → Protected accounts: assign owners.
8. **AI vs people:** the context summary is a simulated AI (fixed text, no model). Rules: the bot contains but never approves; service owner decides (IAM lead if none); CISO decides for executives (CEO for the CISO); nobody decides on their own account; past 15 minutes (leaked credential) or 60 (anomaly), the next person can decide too; only the IAM lead assigns owners.
9. **Known answers:** K1 to K8 below.
10. **Out of scope:** paging, real identity provider actions, re-enabling, changing the protected list's tiers.

## Rules

* Protected = on the executive list or the critical service list.
* Approver: service owner, else IAM lead; executive, the CISO, or the CEO for the CISO's account.
* Escalation past the limit: service to the IAM lead (or the CISO if the IAM lead was the approver); executive to the CEO.
* Replay assumption: held actions that were reversed in November would have been declined, since the reason was on record.

## Views

1. **Waiting on a person:** 6 held requests with timers and routing; a detail panel with what the bot saw, containment, simulated AI context, who decides, and the decision, with **Why?**
2. **November, replayed:** 46 actions, automatic or held, with outcomes, and the finding.
3. **Protected accounts:** 41 services (owners, assign the 9 missing), 18 executives, and the hold rule.

## Known answers

| ID | Check | Expected |
|---|---|---|
| K1 | Replay | 46 actions: 3 held, 43 automatic; 3 held were wrong; 0 true positives delayed |
| K2 | Time | 335 of 610 minutes avoided; 2 wrong remain (275 min) |
| K3 | Protected list | 59 = 18 + 41; 9 services without an owner |
| K4 | Routing | H-01 Marcus Lee · H-02 Dev Mehta · H-03 Marcus Lee · H-04 Morgan Hale · H-05 Chris Yoon · H-06 Dev Mehta |
| K5 | Time limits | 15 on time, 16 late; H-05 → Dev Mehta, H-06 → Morgan Hale |
| K6 | Own account | Dev Mehta blocked on his own account; CEO allowed |
| K7 | Approvals | bot, wrong person, and non-IAM owner assignment blocked |
| K8 | Wording | "No requests", "1 request", "9 min", "1 h 14 min" |

## Files

`index.html`, `css/styles.css`, `js/app.js`, `js/engine.js`, `js/data.js`, `data/approval.json`, `data/expected.json`, `tools/reference_model.py`, `tools/wrap-data.js`, `tools/check-engine.js`, `assets/fonts/` (Bricolage Grotesque, Red Hat Mono, OFL), `thumbnail/ja-08.png`.
