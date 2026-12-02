# OC-06 · Vulnerability Ticket Router

**Build type:** Workflow (route, group, approve, hand off) · **Mindset shift:** Ownership and craft · **Created by:** Aby Rao
**Visual scheme:** 7 · Graphite & Lime. Drawn at random from the least-used schemes (Graphite & Lime and Confetti Grid had one build each), leaving out JA-05's Ocean Depth (the previous build) and OC-08's Neon Grid (the previous build on this wall).
**Status:** Prototype built (see README.md)

Requirements drafted by Claude on Dec 2, 2026 from the final deck's tile and the master template's ten build questions (`claude/Builder_Prototype_Template.md` in the project). **Aby asked for the next three builds while he was away, so these answers are assumed.** Change any of them and the model and page can be rebuilt from `tools/reference_model.py`.

The final deck's Ownership and craft wall (slide 17), tile 6, reads "Vulnerability ticket router: sends each finding to the right team's ticket queue with fix guidance."

Every number below comes from `tools/reference_model.py`, which writes the files in `data/`. The page reproduces them exactly (see **Known answers**).

---

## The point of this build

Scanners route findings by subnet, so most of them land with the team that runs the network segment, not the team that can make the change. Tickets bounce, and the clock runs while they do.

This router decides who can actually fix each finding (image, code, appliance, laptop, or host), groups findings into one ticket per team and fix, and adds priority, a due date, and how to fix it. A person approves the batch, and teams accept or push back. Every pushback becomes a rule suggestion.

| | Operator | Builder |
|---|---|---|
| **Routing** | The scanner's default: subnet owner | Six rules: image, code, appliance, laptop, departed owner, then asset owner |
| **Volume** | One ticket per finding (46) | One ticket per team and fix (19) |
| **Priority** | Scanner severity | Severity, known exploitation, and internet exposure, with an SLA due date |
| **Pushback** | Tickets bounce in email | Reassign with a reason; it becomes a rule suggestion someone approves |

---

## Build answers *(assumed by Claude on Dec 2, 2026)*

**1. What are we building?**
A vulnerability ticket router: build 6 on the Ownership and craft wall. It takes this week's enriched findings (OC-03) and routes each one to the team that can fix it, as one ticket per team and fix, with fix guidance.

**2. What's the problem today?**
* The scanner assigns by subnet, so Infrastructure gets most findings, including container images, application code, and other teams' hosts.
* Each finding becomes its own ticket, so one fix shows up as 8 tickets.
* Owners leave, and findings on their assets go nowhere.

**3. Who uses it, and what do they decide?**
* **Vulnerability triage lead** (Nadia Cole): approves the batch and owns the triage queue.
* **Platform lead** (Kenji Mori) and **Infrastructure lead** (Marcus Lee): accept or reassign their tickets.
* **Head of security operations** (Lena Fischer): approves routing rule changes.

**4. What fictional data should it use?**
* 34 assets from OC-03 and OC-08's estate, including the 22 servers, appliances, and cluster nodes, plus 12 laptops. Each has an owner, team, class, internet exposure, and (for applications) the code repository.
* 9 fixes covering 46 findings, with fictional CVE numbers, severity, and known-exploited status.
* 8 teams and queues, and SLAs of 7, 30, 60, and 90 days for P1–P4.
* Last quarter's median of 9 days lost per misrouted ticket.

**5. What business context does it add that the scanner doesn't know?**
* **Who builds the image and who owns the code**, not just who runs the host.
* **Whether the owner still works here** (HR, as in OC-05 and OC-08).
* **Internet exposure and known exploitation**, from OC-03, for priority.

**6. What should the demo reveal?**
Headline:
* **The scanner's default would send 29 of 46 findings to the wrong team.** Infrastructure would get 31 and can fix 2. The router sends them to 8 queues as 19 tickets. At 9 days per bounce, that's 261 days of exposure avoided.

Supporting:
* One OpenSSL base-image fix covers 8 findings and goes to Platform as a single ticket.
* PAY-SFTP-01's owner left (OC-08), so its 2 findings go to triage with Priya Nair suggested.
* The VPN firmware flaw is known exploited: P1, due Dec 9.
* The browser update is one ticket for 12 laptops.

**7. What will I click during the demo?**
1. **Findings:** the OpenSSL fix. Every row is Platform; the scanner's default, struck through, is Infrastructure. Click **Why?**
2. **Before vs after:** the flow from the scanner's default to the router.
3. **Tickets:** try **Create 19 tickets** as the Platform lead: blocked. Switch to the triage lead and create them.
4. As the Platform lead, accept PLAT-401, then reassign PLAT-402 (kernel on kv-prod-01) to Infrastructure.
5. **Rules:** the reassignment became RC-1. The Platform lead can't approve it; the head of security operations can.

**8. What does the AI do, and where must a person approve?**
Rules, not AI:
* Routing, grouping, priority, and due dates.

Simulated AI (labeled "simulated"):
* Drafts the fix guidance on each ticket from the scanner's fix data.

People approve:
* **Batch:** the triage lead creates the tickets.
* **Tickets:** only the owning team's lead accepts or reassigns.
* **Rule changes:** the head of security operations approves; the person who suggested it can't.

**9. How will I know it's right?**
See **Known answers**: K1–K10, run live in the Checks panel and by `tools/check-engine.js`.

**10. What should it not do?**
* Create real tickets or connect to a real tracker (ticket creation is simulated).
* Change priorities by hand: severity, exploitation, and exposure decide.
* Drop findings with no owner: they go to triage.

---

## Rules
* **Routing**, first match wins:

| Rule | Condition | Goes to |
|---|---|---|
| R1 | Container image | Platform |
| R2 | Application dependency | The team that owns the repository |
| R3 | Network appliance | Network |
| R4 | Laptop | End-user computing |
| R5 | Owner has left | Vulnerability triage (the owner's manager is suggested) |
| R6 | Otherwise | The asset owner's team |

* **Scanner default:** appliances to Network, laptops to End-user computing, everything else to Infrastructure.
* **Grouping:** one ticket per fix and team.
* **Priority:** P1 if known exploited, or critical with any internet-facing asset. P2 if critical, or high with an internet-facing asset. P3 if high, or medium with an internet-facing asset. P4 otherwise.
* **Due date:** Dec 2, 2026 plus the SLA (P1 7 days, P2 30, P3 60, P4 90).
* **Days lost:** misrouted findings × 9 (last quarter's median per bounce).

---

## Views
| View | Question | Main visual | Interactions |
|---|---|---|---|
| **Findings** | Who fixes each finding? | 9 fixes; findings with route, rule, and the scanner's default; why this team | Pick a fix or finding; **Why?**; open the ticket |
| **Before vs after** | Where would they have gone? | Flow from default team to router team; days lost; table by team | Hover a flow |
| **Tickets** | What lands in each queue? | 8 queues; tickets with priority and due date; ticket with assets and fix guidance | **Create tickets**; **Accept**; **Reassign** with a reason |
| **Rules** | How does it decide? | 6 rules with hits; suggested changes | **Approve**, **Reject** |

Global elements:
* Status strip, role switcher, activity log, Checks panel, presenter mode (`P`), reset, and tooltips on hover and keyboard focus.
* The required footer.

---

## Known answers
| ID | Case | Expected |
|---|---|---|
| K1 | Volume | 46 findings → 19 tickets in 8 queues |
| K2 | Scanner default | 29 of 46 to the wrong team; Infrastructure gets 31 and owns 2 |
| K3 | Image finding | k8s-prod-node-01 → Platform (R1), not Infrastructure |
| K4 | Departed owner | PAY-SFTP-01: 2 findings to triage (R5); suggest Priya Nair |
| K5 | Known exploited | NET-403: P1, due 2026-12-09, 3 appliances |
| K6 | Critical and internet-facing | Build server plugin: PLAT-404, P1 |
| K7 | Grouping | Browser update: 1 ticket with 12 laptops |
| K8 | Approvals | Only triage creates tickets; only the owning lead accepts or reassigns; rule changes need the head of security operations, not the requester |
| K9 | Fix guidance | 19 of 19 tickets have guidance and a due date |
| K10 | Counts | "1 asset", "12 assets" |

Tickets:

| Ticket | Fix | Assets | Priority | Due |
|---|---|---|---|---|
| PLAT-401 | OpenSSL in the base-node image | 8 | P2 | Jan 1, 2027 |
| PAYSYS-401 | Linux kernel | 1 | P3 | Jan 31, 2027 |
| INFRA-401 | Linux kernel | 2 | P3 | Jan 31, 2027 |
| DATA-401 | Linux kernel | 3 | P3 | Jan 31, 2027 |
| PLAT-402 | Linux kernel | 1 | P3 | Jan 31, 2027 |
| VULN-401 | Linux kernel (PAY-SFTP-01) | 1 | P2 | Jan 1, 2027 |
| WEB-401 | Linux kernel | 1 | P2 | Jan 1, 2027 |
| NET-401 | Linux kernel | 1 | P3 | Jan 31, 2027 |
| PAYSYS-402 | fastjson-lite | 1 | P2 | Jan 1, 2027 |
| WEB-402 | fastjson-lite | 4 | P1 | Dec 9, 2026 |
| WEB-403 | Weak TLS | 2 | P3 | Jan 31, 2027 |
| NET-402 | Weak TLS | 1 | P4 | Mar 2, 2027 |
| NET-403 | VPN and firewall firmware | 3 | P1 | Dec 9, 2026 |
| EUC-401 | Browser update | 12 | P3 | Jan 31, 2027 |
| PAYSYS-403 | PostgreSQL | 1 | P4 | Mar 2, 2027 |
| DATA-402 | PostgreSQL | 1 | P4 | Mar 2, 2027 |
| VULN-402 | SSH config (PAY-SFTP-01) | 1 | P3 | Jan 31, 2027 |
| PLAT-403 | SSH config | 1 | P3 | Jan 31, 2027 |
| PLAT-404 | Build server plugin | 1 | P1 | Dec 9, 2026 |

---

## Visual scheme 7 · Graphite & Lime
* Graphite background (#1C1F22), cards #262A2E, text #ECEFF1. Space Grotesk for text, JetBrains Mono for hosts, ticket keys, and numbers.
* Lime #B5F23D marks the router's answer: the right team, the right flow.
* Rose marks misroutes and P1; amber marks triage and P2; sky marks queues and links; lavender marks rules and AI-drafted guidance.

## Files
| Path | Purpose |
|---|---|
| `index.html` | Page structure |
| `css/styles.css` | Graphite & Lime scheme, tables, flow, tickets |
| `js/data.js` | `data/router.json`, wrapped for `file://` |
| `js/engine.js` | Routing, grouping, priority, due dates, approvals, K1–K10 (pure) |
| `js/app.js` | Views, flow chart, batch, accept and reassign, rule changes, log |
| `tools/reference_model.py` | The Python model that produced every number |
| `tools/wrap-data.js` | Wraps `data/router.json` into `js/data.js` |
| `tools/check-engine.js` | Confirms the JavaScript engine matches the Python model |
