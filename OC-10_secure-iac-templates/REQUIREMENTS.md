# OC-10 · Secure Infrastructure-as-Code Starter Templates for Development Teams

**Build type:** Small platform (a template generator, a repo scan, and the exception and upgrade workflows) · **Mindset shift:** Ownership and craft · **Created by:** Aby Rao
**Visual scheme:** 5 · Neon Grid. Drawn at random from the least-used schemes, leaving out JA-08's Confetti Grid (the previous build) and OC-09's Graphite & Lime (the previous build on this wall).
**Status:** Prototype built (see README.md)

Requirements drafted by Claude on Dec 2, 2026 from the final deck's tile and the master template's ten build questions (`claude/Builder_Prototype_Template.md` in the project). **These answers are assumed:** Aby asked to finish the remaining builds in a batch without confirming each one. Change any answer and rerun `tools/reference_model.py`.

The final deck's Ownership and craft wall, tile 10, reads "Secure infrastructure-as-code starter templates for development teams."

Every number below comes from `tools/reference_model.py`, which writes the files in `data/`. The page reproduces them exactly (see **Known answers**).

---

## The point of this build

Security teams usually review infrastructure code after it's written. A starter template puts the secure choices in before the first commit. This build gives developers six starters, then measures whether they work by scanning the repos built from them against the ones written by hand.

| | Operator | Builder |
|---|---|---|
| **Secure defaults** | A wiki page of rules | A template that generates the code with the rules already applied |
| **Turning one off** | Ask in a channel | A named exception, decided by someone else, written into the code |
| **Keeping current** | Hope teams notice | Upgrade pull requests for repos on old versions |

## The 10 build answers (assumed, Dec 2, 2026)

1. **What:** six Terraform starter templates (storage bucket, network, Postgres database, service role, compute instance, Kubernetes namespace) with a generator, a scan of 24 repos, exception requests, and upgrade pull requests.
2. **Problem:** teams write infrastructure from scratch and the same misconfigurations keep coming back: public buckets, wildcard IAM, open admin ports.
3. **Users and decisions:** developers (Leo Grant) generate code and open upgrade PRs; engineering leads (Kenji Mori) request exceptions and merge PRs; the security architect (Priya Nair) decides exceptions; the CISO (Dev Mehta) decides exceptions touching restricted data.
4. **Fictional data:** 8 checks (C1 to C8), 6 templates with annotated code, 24 repos across 8 teams (9 from v2, 6 from v1, 9 hand-written), and 3 exception requests. Ledgerly's repos (BC-08, BC-10) are hand-written.
5. **Business context:** the template version that added IMDSv2 (v2.0, Oct 2026) never reached repos pinned to v1.
6. **The reveal:** all 19 high-severity findings are in hand-written repos; template repos have none. Template v2 repos average 0.2 findings, hand-written 4.2. All 6 repos still on v1 miss IMDSv2.
7. **Click path:** Starter templates (Postgres, restricted) → Repos, scanned (hand-written, then v1) → Exceptions: requester blocked, architect approves X-01, CISO decides X-03 → upgrade PRs: opener can't merge, lead merges → back to the generator to see the approved exception in the code.
8. **AI vs people:** pull request descriptions are a simulated AI (fixed template filled with the repo's findings; no model). Rules: the requester can't decide their own exception; the security architect decides, the CISO for restricted data; developers and leads open upgrade PRs; the opener can't merge.
9. **Known answers:** K1 to K8 below.
10. **Out of scope:** running Terraform, a real scanner, other clouds, template authoring.

## Rules

* Findings per repo = findings ÷ repos, rounded half-up to one decimal. High severity: C1, C3, C4, C5.
* Confidential and restricted data get a customer-managed key; public and internal get the AWS-managed key.
* An approved exception flips exactly one default line and labels it with the exception ID.
* Merging an upgrade PR clears IMDSv2 (and tags, where missing) for that repo.

## Views

1. **Starter templates:** template list, generator (team, environment, classification), annotated code, download and copy, and the checks it passes, with **Why?**
2. **Repos, scanned:** 24 repos with findings, filters, findings per repo by source, and the finding.
3. **Exceptions and upgrades:** 3 exception requests and 6 upgrade pull requests.

## Known answers

| ID | Check | Expected |
|---|---|---|
| K1 | Repos | 24: 9 v2, 6 v1, 9 hand-written; 47 findings |
| K2 | Per repo | 0.2 · 1.2 · 4.2 |
| K3 | High severity | 19 hand-written, 0 template; 80.9% of findings hand-written |
| K4 | Drift | 6 of 6 v1 repos miss IMDSv2 |
| K5 | Hand-written | C4 most common (7 of 9); Ledgerly 15 findings |
| K6 | Generator | keys by classification; exception flips one line |
| K7 | Approvals | requester, wrong role, and opener-merges blocked |
| K8 | Wording | "No findings", "1 finding", "6 findings" |

## Files

`index.html`, `css/styles.css`, `js/app.js`, `js/engine.js`, `js/data.js`, `data/iac.json`, `data/expected.json`, `tools/reference_model.py`, `tools/wrap-data.js`, `tools/check-engine.js`, `assets/fonts/` (Sora, Space Mono, OFL), `thumbnail/oc-10.png`.
