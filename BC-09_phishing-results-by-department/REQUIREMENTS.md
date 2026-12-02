# BC-09 · Phishing Simulation Results by Department, with Next Steps

**Build type:** Report (a quarterly results report with drafted next steps and one page per leader) · **Mindset shift:** Business communication · **Created by:** Aby Rao
**Visual scheme:** 1 · Paper & Signal. Drawn at random from the least-used schemes, leaving out OC-08's Neon Grid (the previous build) and BC-07's Monochrome Swiss (the previous build on this wall).
**Status:** Prototype built (see README.md)

Requirements drafted by Claude on Dec 2, 2026 from the final deck's tile and the master template's ten build questions (`claude/Builder_Prototype_Template.md` in the project). **Aby confirmed these answers on Dec 2, 2026.**

The final deck's Business communication wall (slide 16), tile 9, reads "Phishing simulation results by department, with next steps."

Every number below comes from `tools/reference_model.py`, which writes the files in `data/`. The page reproduces them exactly (see **Known answers**).

---

## The point of this build

Most phishing reports rank departments by click rate and stop there. Click rate treats every click the same. A payment approver who types their password into a fake sign-in page is a different problem from an intern who clicks a package-delivery link.

This report keeps the click rate but adds what each account can do, then turns the results into next steps that people approve and one page per leader that never names anyone.

| | Operator | Builder |
|---|---|---|
| **Ranking** | Click rate, highest first | Click rate and password risk, weighted by access |
| **Reporting** | Not counted | Report rate and time to report, per department |
| **Next steps** | "More training for everyone" | Specific steps per department, approved by the awareness lead (and HR for anything about individuals) |
| **Leaders** | A spreadsheet with names | One page each, counts only, released when its steps are decided |

---

## Build answers *(confirmed by Aby on Dec 2, 2026)*

**1. What are we building?**
A quarterly phishing simulation report: build 9 on the Business communication wall. It covers results by lure and by department, a ranking by click rate and by password risk, a page per department, drafted next steps with approvals, and a one-pager per leader.

**2. What's the problem today?**
* Click rate hides who clicked. The people who can move money or change systems count the same as everyone else.
* Reporting, the behavior we want, is rarely shown.
* Next steps are generic, and nobody approves them.
* Leader reports either name people (which damages trust) or say nothing useful.

**3. Who uses it, and what do they decide?**
* **Awareness lead** (Mia Chen): approves next steps and releases leader reports.
* **HR business partner** (Jordan Ellis): approves any step about individuals; the only role that sees employee IDs.
* **CISO** (Dev Mehta): reads the report.
* **VP Finance** (Carla Ortiz): sees only Finance's one-pager, once it's released.

**4. What fictional data should it use?**
* JA-01's company: 4,200 employees in 9 departments (Finance, HR, Sales, Marketing, Engineering, Customer Support, Legal, Operations, Executive), each with a leader.
* 4 campaigns in Q4 2026, each sent to everyone: fake invoice (Oct 7), MFA reset (Oct 28), shared document (Nov 12), package delivery (Nov 25).
* Per department and campaign: sent, opened, clicked, passwords entered, reported.
* Passwords entered by access tier: payment approver, IT admin, executive, other staff. Headcounts: 22 payment approvers in Finance and 6 in Operations, 40 IT admins, 12 executives.
* Median minutes to report, training completion, and 23 anonymous repeat clickers (employee IDs only).
* 7 next steps.

**5. What business context does it add that the phishing platform doesn't know?**
* **Access tier** for each person who entered a password, and a weight for each tier.
* **Department leaders**, and which next steps apply to them.
* **Who may see what**: leaders see counts, HR sees IDs.

**6. What should the demo reveal?**
Headline:
* **Finance clicks at 6.0%, against 9.0% company-wide: 7th of 9. But 4 of its 7 password entries came from payment approvers (4 of 22).** Weighted by access, Finance ranks first with 23 points.

Supporting:
* Sales clicks most (14.0%) and reports most (31.0%).
* The MFA-reset lure collected 33 passwords: 3.0× the other three lures' average of 11. It was also the least reported (17.0%).
* 23 people clicked in 3 or more of the 4 campaigns.
* Customer Support reports fastest: median 4 minutes.

**7. What will I click during the demo?**
1. **Overview:** the headline and the two rankings side by side. Click **Why?**
2. **Departments:** switch the ranking from **Click rate** to **Password risk**. Finance moves up 6 places.
3. **Finance:** the fake invoice worked best; 4 payment approvers entered a password.
4. **Next steps:** approve N1–N5 as the awareness lead. N4 (coaching repeat clickers) waits for HR. Switch to **HR** and approve it.
5. **Leader reports:** release Finance's one-pager. Switch to **VP Finance**: only Finance is visible.

**8. What does the AI do, and where must a person approve?**
Simulated AI (labeled "simulated"):
* Drafts the 7 next steps from the results.

People approve:
* **Next steps:** the awareness lead approves each one. Steps about individuals (N4) also need HR. The VP Finance and the CISO can't approve.
* **Leader reports:** only the awareness lead releases them, and only after every step that applies to that department is approved or rejected.
* **Names:** leader reports never include names or IDs. Only HR sees employee IDs.

**9. How will I know it's right?**
See **Known answers**: K1–K10, run live in the Checks panel and by `tools/check-engine.js`.

**10. What should it not do?**
* Name or shame individuals in anything a leader sees.
* Send real phishing emails or connect to a real platform.
* Treat a click as a disciplinary matter.

---

## Rules
* **Rates:** clicked, reported, and opened, divided by emails sent (headcount × 4), rounded half-up to one decimal.
* **Password risk:** each password entry counts by the account's access: payment approver 5, IT admin 4, executive 3, other staff 1. Ties go to the department with more entries.
* **Repeat clicker:** clicked in 3 or more of the 4 campaigns.
* **Lure that worked best:** the campaign with the highest click rate in that department.
* **Next steps for a department:** steps tagged to it, plus "all departments" steps, plus N5 for any department with a password entry.

---

## Views
| View | Question | Main visual | Interactions |
|---|---|---|---|
| **Overview** | Who took the bait, and does it matter? | Headline, the two rankings, two key numbers; by-lure bars; five findings | **Why?** on each finding |
| **Departments** | Which departments need help first? | Click rate vs report rate (bubble = headcount); ranking with movement | **Click rate** / **Password risk** toggle; click a department |
| **Department** | How did this department do? | Campaign table; password entries by access; four comparisons; repeat clickers | Pick a department; **Why?** |
| **Next steps** | What do we do next? | 7 drafted steps with departments, owner, and approvals | **Approve**, **Reject** |
| **Leader reports** | What does each leader get? | Departments with status; the one-pager | **Release**, **Download** |

Global elements:
* Status strip, role switcher, activity log, Checks panel, presenter mode (`P`), reset, and tooltips on hover and keyboard focus.
* The required footer.

---

## Known answers
| ID | Case | Expected |
|---|---|---|
| K1 | Totals | 16,800 sent, 1,512 clicks, 9.0%; departments add up to the company |
| K2 | Finance click rate | 6.0% vs 9.0%; 7th of 9 |
| K3 | Finance password risk | 7 entries, 4 from payment approvers; 23 points, 1st |
| K4 | Sales | Most clicks (14.0%) and most reports (31.0%) |
| K5 | MFA-reset lure | 33 passwords vs an average of 11: 3.0× |
| K6 | Repeat clickers | 23 |
| K7 | Fastest reporter | Customer Support, median 4 minutes |
| K8 | No names | 0 of 9 one-pagers contain an employee ID |
| K9 | Approvals | N4 with only the awareness lead: partial; the VP Finance can't approve; Finance's report is blocked until its 5 steps are decided; only the awareness lead releases |
| K10 | Counts of 0 and 1 | Legal, package lure: "No clicks"; Legal: "1 password entry" |

Results by department (all four campaigns):

| Department | People | Clicked | Reported | Passwords | Risk | Click rank | Risk rank |
|---|---|---|---|---|---|---|---|
| Finance | 380 | 6.0% | 24.0% | 7 | 23 | 7 | 1 |
| HR | 160 | 8.0% | 22.0% | 3 | 3 | 5 | 8 |
| Sales | 720 | 14.0% | 31.0% | 17 | 17 | 1 | 2 |
| Marketing | 260 | 11.0% | 18.0% | 6 | 6 | 2 | 6 |
| Engineering | 1,100 | 6.0% | 25.0% | 6 | 12 | 6 | 5 |
| Customer Support | 940 | 10.0% | 15.0% | 15 | 15 | 3 | 3 |
| Legal | 60 | 5.0% | 20.0% | 1 | 1 | 9 | 9 |
| Operations | 520 | 9.0% | 12.0% | 9 | 13 | 4 | 4 |
| Executive | 60 | 5.8% | 10.0% | 2 | 6 | 8 | 7 |

By lure: fake invoice 9.0% clicked, 10 passwords, 22.1% reported · MFA reset 10.7%, 33, 17.0% · shared document 9.6%, 12, 23.0% · package delivery 6.7%, 11, 22.9%.

---

## Visual scheme 1 · Paper & Signal
* Warm paper background (#F4F1EA), white cards, ink #1A1A1A, square edges and hard shadows. Space Grotesk for text, IBM Plex Mono for numbers.
* Signal orange #FF5A1F is spent on one finding: **passwords taken from privileged people**. That means Finance, the password-risk ranking, and password counts.
* Blue #3B6E8F marks reporting. Green marks approvals and better-than-company numbers.

## Files
| Path | Purpose |
|---|---|
| `index.html` | Page structure |
| `css/styles.css` | Paper & Signal scheme, charts, tables, one-pager |
| `js/data.js` | `data/phishing.json`, wrapped for `file://` |
| `js/engine.js` | Totals, rates, rankings, approvals, one-pagers, K1–K10 (pure) |
| `js/app.js` | Views, charts, approvals, release, log |
| `tools/reference_model.py` | The Python model that produced every number |
| `tools/wrap-data.js` | Wraps `data/phishing.json` into `js/data.js` |
| `tools/check-engine.js` | Confirms the JavaScript engine matches the Python model |
