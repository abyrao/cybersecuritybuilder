# BC-06 · HR Access Risk Scorecard

**Build type:** Dashboard (a scorecard by department, with a disable queue and leader release) · **Mindset shift:** Business communication · **Created by:** Aby Rao
**Visual scheme:** 11 · Confetti Grid. Drawn at random from the least-used schemes, leaving out OC-06's Graphite & Lime (the previous build) and BC-09's Paper & Signal (the previous build on this wall).
**Status:** Prototype built (see README.md)

Requirements drafted by Claude on Dec 2, 2026 from the final deck's tile and the master template's ten build questions (`claude/Builder_Prototype_Template.md` in the project). **Aby asked for the next three builds while he was away, so these answers are assumed.** Change any of them and the model and page can be rebuilt from `tools/reference_model.py`.

The final deck's Business communication wall (slide 16), tile 6, reads "HR access risk scorecard: departed users and privileged access by department."

Every number below comes from `tools/reference_model.py`, which writes the files in `data/`. The page reproduces them exactly (see **Known answers**).

---

## The point of this build

Leaver reports usually count accounts, so the department with the most turnover looks worst. A count treats a CRM login and a domain admin the same.

This scorecard weights each departed account by what it can do, adds the habits that cause the problem (late HR entries, slow disables, unreviewed privileged access, and movers who keep old access), and gives each department a grade its leader can act on. It also shows HR where the problem starts.

| | Operator | Builder |
|---|---|---|
| **Measure** | Number of departed accounts still active | Risk points by access, plus three process measures, into one score and grade |
| **Audience** | The IAM team | The CHRO, CISO, and each department leader |
| **Root cause** | "IT is slow" | 41% of terminations are entered after the last day |
| **Fixing it** | A ticket per account | HR confirms, the CISO approves admin and executive accounts, IAM disables |

---

## Build answers *(assumed by Claude on Dec 2, 2026)*

**1. What are we building?**
An HR access risk scorecard: build 6 on the Business communication wall. It grades each department on departed users who still have access and on privileged access hygiene, and turns the result into a disable queue and a page per leader.

**2. What's the problem today?**
* Departed users keep access for days or weeks, and nobody outside IAM sees it.
* Reports count accounts, so high-turnover teams look worst even when their accounts are low risk.
* The cause starts in HR: terminations are entered after the person has gone.

**3. Who uses it, and what do they decide?**
* **CISO** (Dev Mehta): reads the scorecard, approves disabling admin and executive accounts, and releases leader scorecards.
* **HR business partner** (Jordan Ellis): confirms each departure. HR is the source of truth.
* **IAM lead** (Chris Yoon): disables accounts once confirmed.
* **VP Engineering** (Ana Ruiz): a department leader who sees only Engineering, after release.

**4. What fictional data should it use?**
* JA-01's company (also BC-09's): 4,200 employees in 9 departments, with leaders.
* 90 days of HR data: 148 departures, late entries, median days to disable, and movers.
* 36 departed users still active (as OC-05 would find them), with IDs only, access tier, system, and days since leaving.
* 298 privileged access holders, 62 not reviewed in 90 days.

**5. What business context does it add that the identity tools don't know?**
* **Department and leader** for every account.
* **When HR entered the termination**, compared with the last day.
* **What each account can do**, as a weight.

**6. What should the demo reveal?**
Headline:
* **Sales has the most departed users still active (14), all standard CRM accounts. Engineering has 3, and one is a domain admin still active 61 days after the person left.** By score, Engineering is worst (46, F).

Supporting:
* 41.2% of terminations were entered after the last day. Where HR enters them on time (HR, Legal), accounts are disabled the same day; Sales, Customer Support, and Executive take 9 to 14 days.
* 41 of Engineering's 186 privileged holders haven't been reviewed in 90 days.
* 17 people moved departments and kept their old access.

**7. What will I click during the demo?**
1. **Scorecard:** sort by departed accounts (Sales first), then by score (Engineering first). Click **Why?**
2. **Engineering:** the score, built from 100 minus four deductions, and the domain admin at the top of the list.
3. **Root cause:** late HR entries against days to disable.
4. **Actions:** as the IAM lead, try to disable the domain admin: blocked. HR confirms, the CISO approves, then IAM disables.
5. Release scorecards as the CISO, then switch to **VP Engineering**: only Engineering is visible.

**8. What does the AI do, and where must a person approve?**
Rules, not AI:
* Points, scores, grades, and ranking.

Simulated AI (labeled "simulated"):
* Drafts the "what would fix it" suggestions from the numbers.

People approve:
* **Disable:** HR confirms the departure. For admin and executive accounts, the CISO approves. IAM disables (simulated).
* **Release:** only the CISO releases leader scorecards. Leaders see only their own department.

**9. How will I know it's right?**
See **Known answers**: K1–K9, run live in the Checks panel and by `tools/check-engine.js`.

**10. What should it not do?**
* Name people. Accounts carry IDs only.
* Disable anything for real, or before HR confirms the departure.
* Show one leader another department's results.

---

## Rules
* **Risk points:** each departed account still active counts by access: domain or system admin 10, payment approver 8, production access 6, executive 4, standard 1.
* **Score:** 100 − 2 × risk points − 0.3 × unreviewed privileged % − 1.5 × movers − 1 × median days to disable, rounded half-up and held between 0 and 100.
* **Grade:** A 90+, B 75+, C 60+, D 50+, F below 50.
* **Late HR entry:** a termination entered after the person's last day. Target for disabling: 1 day.

---

## Views
| View | Question | Main visual | Interactions |
|---|---|---|---|
| **Scorecard** | Who still has access after they leave? | Heatmap of 9 departments by grade and seven measures; the count-vs-risk callout | Sort by score or by departed accounts; open a department; **Why?** |
| **Department** | How did this department score? | Grade and deductions; three comparisons; departed accounts still active | Pick a department; **Why?** |
| **Root cause** | Why does access linger? | Late HR entries vs days to disable (bubble = departures); suggested fixes | Open a department |
| **Actions** | What do we close first? | Disable queue, highest risk first, with each approval step; leader release | **Confirm departure**, **CISO approve**, **Disable**, **Release** |

Global elements:
* Status strip, role switcher, activity log, Checks panel, presenter mode (`P`), reset, and tooltips on hover and keyboard focus.
* The required footer.

---

## Known answers
| ID | Case | Expected |
|---|---|---|
| K1 | Totals | 148 departures; 36 still active; 5 privileged |
| K2 | Count vs risk | Sales 14 accounts, 14 points; Engineering 3 accounts, 17 points, lowest score |
| K3 | The dangerous one | Engineering: domain admin, still active after 61 days |
| K4 | Engineering's score | 100 − 2×17 − 0.3×22.0 − 1.5×6 − 1×4 = 46.4 → 46, F |
| K5 | Root cause | 41.2% late; HR and Legal: 0 late, 0 days to disable |
| K6 | Grade bands | 46 F · 58 D · 60 C · 75 B · 98 A |
| K7 | Disable steps | IAM blocked before HR; IAM can't confirm; HR confirms; IAM blocked without the CISO for an admin; the CISO approves; IAM disables |
| K8 | Leader view | The VP Engineering sees Engineering only after release, and never Sales |
| K9 | Counts | "No departed accounts", "1 departed account", "14 departed accounts" |

Results:

| Department | Departed, active | Risk points | Unreviewed | Movers | Late HR | Days to disable | Score | Grade |
|---|---|---|---|---|---|---|---|---|
| Engineering | 3 | 17 | 22.0% | 6 | 40.9% | 4 | 46 | F |
| Operations | 4 | 13 | 25.0% | 2 | 35.7% | 6 | 58 | D |
| Sales | 14 | 14 | 0.0% | 3 | 46.3% | 9 | 59 | D |
| Customer Support | 9 | 9 | 16.7% | 4 | 48.9% | 11 | 60 | C |
| Executive | 1 | 4 | 41.7% | 0 | 50.0% | 14 | 65 | C |
| Finance | 2 | 9 | 12.9% | 1 | 22.2% | 2 | 75 | B |
| Marketing | 3 | 3 | 40.0% | 1 | 25.0% | 3 | 78 | B |
| HR | 0 | 0 | 8.3% | 0 | 0.0% | 0 | 98 | A |
| Legal | 0 | 0 | 0.0% | 0 | 0.0% | 0 | 100 | A |

---

## Visual scheme 11 · Confetti Grid
* Warm cream background with a dot grid (#FFFAF0), white cards, ink #1F1A3D. Bricolage Grotesque for text, Red Hat Mono for IDs and numbers.
* Pink #E5487D is spent on privileged departed accounts and the risk callout.
* Indigo marks structure and actions; grades run green (A), teal (B), sun (C), amber (D), red (F).

## Files
| Path | Purpose |
|---|---|
| `index.html` | Page structure |
| `css/styles.css` | Confetti Grid scheme, heatmap, score breakdown, queue |
| `js/data.js` | `data/scorecard.json`, wrapped for `file://` |
| `js/engine.js` | Points, scores, grades, ranking, approvals, K1–K9 (pure) |
| `js/app.js` | Views, heatmap, scatter, disable queue, release, log |
| `tools/reference_model.py` | The Python model that produced every number |
| `tools/wrap-data.js` | Wraps `data/scorecard.json` into `js/data.js` |
| `tools/check-engine.js` | Confirms the JavaScript engine matches the Python model |
