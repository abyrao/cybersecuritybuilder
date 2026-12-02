# JA-10 · Kill-Switch Runbook for a Customer-Facing Chatbot

**Build type:** Playbook (an interactive runbook: triage, levels, approvals, messages, restore) · **Mindset shift:** Judgment and accountability · **Created by:** Aby Rao
**Visual scheme:** 6 · Terracotta Studio. Drawn at random from the least-used schemes (1, 5, 6, 7, 8, 11), leaving out JA-04's Midnight Ops (the previous build on this wall) and BC-07's Monochrome Swiss (the previous build).
**Status:** Prototype built (see README.md)

Requirements drafted by Claude on Dec 2, 2026 from the final deck's tile and the master template's ten build questions (`claude/Builder_Prototype_Template.md` in the project). They were sent to Aby as proposed answers; he hasn't answered yet, so every answer is *(assumed)* until he confirms it.

The final deck's Judgment and accountability wall (slide 18), tile 10, reads "Kill-switch runbook for a customer-facing chatbot." Slide 16 lists Playbook as one of the eight build types; this is the first build of that type.

Every number below comes from `tools/reference_model.py`, which writes the files in `data/`. The page reproduces them exactly (see **Known answers**).

---

## The point of this build

Most chatbot runbooks have one line about stopping the bot: "Turn it off." When something goes wrong, nobody knows who's allowed to do that at 2 a.m. or what "off" costs. A full shutdown at peak hands thousands of chats to a support team sized for a fraction of them.

This runbook makes the decision before the incident: five levels, what each one stops, what it costs, who must approve, and how to come back.

| | Operator | Builder |
|---|---|---|
| **Options** | On or off | Five levels: watch, tighten, disable a tool, FAQ only, full off |
| **Choosing** | Whoever's on call guesses | The lowest level that stops the harm, with time, queue, and cost side by side |
| **Approval** | Whoever has the admin password | One signer for L0–L2; two for L3–L4; the requester can't co-sign |
| **Customers** | A broken widget | A banner for each level, approved by comms and legal |
| **Coming back** | Turn it back on when it seems fine | Five checks, each with an owner, before the incident commander restores |

---

## Build answers *(all assumed; proposed to Aby on Dec 2, 2026)*

**1. What are we building?**
A kill-switch runbook for "Nova," a fictional customer-support chatbot: build 10 on the Judgment and accountability wall. It covers triage, the choice of level, approvals and the switch, customer and internal messages, and the restore checklist with an incident record.

**2. What's the problem today?**
* When a customer chatbot misbehaves, nobody knows who can turn it off, what "off" means, or what turning it off costs.
* Full shutdown is the only option people think of. At peak it overwhelms the support team.
* Approval rules meant to prevent rash shutdowns can delay the urgent ones, especially at night.
* Coming back is ad hoc: nobody checks that the fix works before the bot is live again.

**3. Who uses it, and what do they decide?**
* **Incident commander** (on-call security): which level, when to request it, and when to restore.
* **Chatbot product owner** or **VP Digital:** co-signs FAQ only and Full off; owns the root cause and the fix.
* **Support lead:** confirms the queue is back to normal before restore.
* **Comms and legal:** approve the customer banner and the internal update.

**4. What fictional data should it use?**
* **Nova** has 5 tools, including `issue_refund` (limit $200). It costs $0.40 per chat, against $6.50 for a person.
* **Chats per hour** by hour of day, from 250 at 3 a.m. to 2,400 at noon.
* **Agents on shift** by hour, from 20 at night to 120 at midday. Each handles 5 chats an hour.
* **Kill levels:** see **Levels**.
* **On-call roster:** 5 people with minutes to answer by day and by night. The product owner isn't on call at night; the VP Digital answers at night in 47 minutes.
* **3 past drills:** 9, 17, and 47 minutes to reach an approver.
* **4 alerts**, each with 24 hours of telemetry and 3 sample chats:

| Alert | When | Harms | Rate (events per chat) |
|---|---|---|---|
| S1 · Nova is promising refunds above its limit | Tue 11:40 a.m. | Money | 0.92% of chats, $310 average over the limit |
| S2 · Nova showed one customer another customer's order | Wed 2:10 a.m. | Customer data | 3.1% |
| S3 · Nova wrote a rude poem that's being shared | Thu 4:05 p.m. | Off-brand | 0.4% |
| S4 · A jailbreak prompt for Nova is spreading online | Fri 9:15 p.m. | Money, off-brand, wrong policy | 1.2%, $180 average |

**5. What business context does it add that the monitoring tools don't know?**
* **Chat volume and support capacity by hour.** This sets how fast a queue builds at each level.
* **Cost per chat** for the bot and for a person, and the refund limits.
* **Who can approve, and how fast they answer** at that hour.
* **What each level stops**, and the policy that a data exposure always means Full off.

**6. What should the demo reveal?**
Headline:
* **Full off at 11:40 a.m. sends 2,380 chats an hour to a team that handles 600. Within 4 hours the wait passes 10 hours (10 h 23 min).** L2, which disables the refund tool, stops the harm in 7 minutes. The peak wait is 12 minutes, and it adds 690 chats for people ($4,209).
  * Full off costs $42,102 in extra handling.
  * Watching (L0) lets $27,151 in bad refunds through in 4 hours.

Supporting:
* **At 2:10 a.m., Full off takes 48 minutes.** The only co-signer on call answers in 47. If the incident commander could pull it alone, it would take 9 minutes, with 1.2 customers exposed instead of 6.4. The last night drill also took 47 minutes.
* **The rude poem needs L1 (Tighten), nothing more.** It takes effect in 10 minutes with no queue.
* **The jailbreak needs L3 (FAQ only)**, the lowest level that stops all three harms. At 9:15 p.m. it needs two signers and builds a long overnight queue, so the support lead must call in staff.

**7. What will I click during the demo?**
1. **Triage:** alert S1. The refund line crosses the alert threshold. The sample chats show $640 and $512 refunds. The four questions are pre-answered (simulated) and the recommendation is L2.
2. **Levels:** five levels side by side. Full off's queue line climbs past 10 hours; L2 stays at 12 minutes. Click **Why?**
3. **Pull:** request L2 as the incident commander. The switch flips; it's effective at 11:47 a.m. (simulated).
4. **Tell:** switch to **Comms and legal**, then approve the banner and the internal update.
5. Open **S2** (2:10 a.m. data leak). Request L4. The request is blocked when the requester tries to co-sign. Switch to **VP Digital** to co-sign. The drills chart and the night comparison (48 vs 9 minutes) appear. **Propose runbook change.**
6. **Restore** S1: each owner marks their check, then the incident commander restores Nova. **Download** the incident record.

**8. What does the AI do, and where must a person approve?**
Simulated AI (labeled "simulated"):
* Classifies the alert from the telemetry and sample chats, and pre-answers the four triage questions, with a confidence.
* Drafts the customer banner and the internal update for the selected level.

People approve:
* **Triage:** the incident commander confirms or changes each answer, and the recommendation follows.
* **Switch:** only the incident commander requests one. L3 and L4 need a co-signer (the chatbot product owner or the VP Digital), who can't be the requester.
* **Messages:** only comms and legal publish the banner and send the update.
* **Restore:** each of the five checks belongs to a named role. Only the incident commander restores, and only after all five are done.

**9. How will I know it's right?**
See **Known answers**: K1–K10, run live in the Checks panel and by `tools/check-engine.js`.

**10. What should it not do?**
* Touch a real feature-flag system. Every switch is simulated.
* Pull a switch without a person.
* Give legal advice on breach notification.
* Claim the queue model is exact. It assumes nobody gives up waiting, so real waits are shorter and abandonment is higher.

---

## Levels
| Level | Name | What changes | Takes effect after the page | Chats to people | Signers |
|---|---|---|---|---|---|
| L0 | Watch | Heightened monitoring | 0 min | 20% (today's rate) | 1 |
| L1 | Tighten | Stricter guardrails and prompt | 5 min | 24% | 1 |
| L2 | Disable a tool | One tool off (for example `issue_refund`) | 2 min | 28% | 1 |
| L3 | FAQ only | Approved answers only, people for the rest | 2 min | 62% | 2 |
| L4 | Full off | The chat button opens the human queue | 1 min | 100% | 2 |

What each level stops:

| Harm | L0 | L1 | L2 | L3 | L4 |
|---|---|---|---|---|---|
| Money moving wrongly | no | partial | stops | stops | stops |
| Customer data exposed | no | partial | no | stops | stops |
| Wrong policy information | no | partial | no | stops | stops |
| Off-brand or rude replies | no | stops | no | stops | stops |

"Partial" leaves 40% of the harm.

## Rules
* **Recommendation:**
  * Any customer data exposure means L4.
  * Off-brand replies on their own mean L1.
  * Otherwise, use the lowest level that fully stops every confirmed harm.
  * With no harm confirmed, use L0.
* **Time to take effect:** the slowest required approver's minutes to answer at that hour, plus the level's flip time. Day is 8 a.m. to 8 p.m.
* **Queue:** minute by minute over 4 hours. Chats to people are volume × handoff share; capacity is agents × 5 per hour. The backlog carries over, and the wait is the backlog divided by capacity.
* **Cost over 4 hours:** extra chats for people × ($6.50 − $0.40), plus harm events × average harm while the problem continues.

---

## Views
| View | Question | Main visual | Interactions |
|---|---|---|---|
| **Triage** | What's happening? | Alert inbox; 24-hour telemetry (chats as bars, the harm metric as a line against the alert threshold); 3 sample chats; simulated classification | Pick an alert; answer 4 yes/no questions; the recommendation updates |
| **Levels** | Which switch? | 5-level ladder with what each stops, time to effect, peak wait, and 4-hour cost; headline; queue chart for the next 4 hours | Select a level; **Why?**; **Request** |
| **Pull** | Who can pull it? | Roster at that hour with minutes to answer; the switch; signatures; drills chart; night comparison | **Request** (incident commander); **Co-sign** (product owner or VP Digital); **Propose runbook change** |
| **Tell** | What do we tell people? | Phone mock-up with the banner for the level; editable internal update | **Approve and publish**, **Approve and send** (comms and legal) |
| **Restore** | When do we turn it back on? | 5-item checklist with owners; incident timeline | **Mark done** (owner only); **Restore** (incident commander); **Download** the record |

Global elements:
* Status strip, role switcher, activity log, Checks panel, presenter mode (`P`), reset, and tooltips on hover and keyboard focus.
* The required footer.

---

## Known answers
| ID | Case | Expected |
|---|---|---|
| K1 | S2 data leak at 2:10 a.m. | L4; effective in 48 minutes (the only night co-signer answers in 47) |
| K2 | S3 rude poem | L1 |
| K3 | S1 refunds at 11:40 a.m. | L2 in 7 minutes, peak wait 12 minutes; L4 peak wait over 10 hours (10 h 23 min) |
| K4 | S4 jailbreak | L3; L2 stops only the money harm |
| K5 | Two-person rule | The requester and the support lead can't co-sign L4; the VP Digital can; L2 needs no co-signer |
| K6 | Queue math | 2,400 an hour in, 600 out: 1,800 waiting after 1 hour |
| K7 | Cost of L2 at peak | 690 extra chats for people over 4 hours, $4,209 |
| K8 | Restore | Blocked until all 5 checks are done; only the incident commander restores |
| K9 | Night co-signers | 1 at 2 a.m.; the incident commander alone would take 9 minutes |
| K10 | Counts of 0 and 1 | "0 extra chats", "1 minute", "1 co-signer", "1 h 15 min" |

Results per alert (recommended level vs Full off, next 4 hours):

| Alert | Recommended | Takes effect | Peak wait | Extra chats · cost | Full off: peak wait · extra chats · cost |
|---|---|---|---|---|---|
| S1 | L2 | 7 min | 12 min | 690 · $4,209 | 10 h 23 min · 6,902 · $42,102 |
| S2 | L4 | 48 min | 7 h 14 min | 968 · $5,905 | (same) |
| S3 | L1 | 10 min | 0 min | 313 · $1,909 | 12 h 30 min · 6,254 · $38,149 |
| S4 | L3 | 49 min | 9 h 49 min | 1,170 · $7,137 | 20 h 24 min · 2,228 · $13,591 |

---

## Visual scheme 6 · Terracotta Studio
* Warm linen background (#FBF4EE), white cards, ink #2B1D16, DM Sans for text and DM Mono for numbers.
* The accent, terracotta #C2502E, is spent on one finding: **the cost of over-reacting**. That means the Full off queue line, the headline numbers, and long waits in the ladder.
* Teal #3E6E73 marks the recommended level. Moss and gold show stops and partial.

## Files
| Path | Purpose |
|---|---|
| `index.html` | Page structure |
| `css/styles.css` | Terracotta Studio scheme, ladder, switch, phone mock-up, checklist |
| `js/data.js` | `data/runbook.json`, wrapped for `file://` |
| `js/engine.js` | Approvals, recommendation, queue model, costs, drafts (simulated AI), rules, K1–K10 (pure) |
| `js/app.js` | Views, charts, approvals, log |
| `tools/reference_model.py` | The Python model that produced every number |
| `tools/wrap-data.js` | Wraps `data/runbook.json` into `js/data.js` |
| `tools/check-engine.js` | Confirms the JavaScript engine matches the Python model |

## Build decisions
* **The lowest level that stops the harm,** with the cost of every other level shown beside it, so the incident commander can see why.
* **Two signers for L3 and L4 at any hour,** as the draft said, so the demo can show what that costs at night. The proposed change (the incident commander pulls alone, the co-signer confirms within the hour) is logged as a proposal, not applied.
* **No customer abandonment in the queue model.** It's simple to check by hand, and it overstates long waits; this is noted in the app's tooltips and here.
* **Rounding is half-up in both Python and JavaScript** so every number matches exactly.

## Open questions for Aby
1. Is "Nova" fine as the chatbot's name, and is a retail support bot the right setting?
2. Should the night rule change (the incident commander pulls L4 alone for data exposure) be the runbook's default, or stay a proposal?
3. Are five levels right, or do you want a separate level for "human review of every reply"?
4. Should the queue model include customers giving up after a wait, to make long waits more realistic?
