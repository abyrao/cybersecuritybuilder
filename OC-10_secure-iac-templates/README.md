# OC-10 · Secure Infrastructure-as-Code Starter Templates for Development Teams

**Created by Aby Rao** · part of [Cybersecurity Builder](../README.md), the companion repo to *Stop Running What Others Built: The Rise of the Cybersecurity Builder* (Triangle InfoSeCon 2026).

Six Terraform starter templates with the secure choices already made, a generator that fills them in for a team, and a scan of 24 fictional repos that shows whether the templates actually help. Exceptions to a default and upgrades to old template versions each go through a second person.

**For demo purposes only. All data is fictional and does not represent any organization.** Built by Aby Rao.

**Visual scheme:** 5 · Neon Grid (dark; cyan for template defaults, lime for passes, pink for high-severity findings, amber for drift · Sora + Space Mono).

![OC-10: repos scanned by where their code came from](thumbnail/oc-10.png)

## How to open

Open `index.html` in any modern browser. It needs no server, no login, and no internet connection; fonts are bundled locally.

## What's inside

* **Starter templates:** pick a template, team, environment, and data classification; read the generated code with each secure default labeled by the check it passes; download or copy it.
* **Repos, scanned:** 24 repos with findings against 8 checks, filters by source, findings per repo, and the finding.
* **Exceptions and upgrades:** 3 requests to switch a default off, and upgrade pull requests (simulated AI descriptions) for the 6 repos on v1.
* **Everywhere:** a role switcher, a status strip, an activity log, 8 live known-answer checks, presenter mode (P), and reset.

## The reveal

**All 19 high-severity findings are in hand-written repos**; repos built from the template have none. Template v2 repos average **0.2** findings, hand-written ones **4.2**, led by wildcard IAM. And templates drift: **all 6 repos still on v1** miss the IMDSv2 default added in October.

## Demo click path

1. **Starter templates:** Postgres database, restricted. Note the customer-managed key line.
2. **Repos, scanned:** filter **Hand-written**, then **v1**. Read the finding.
3. **Exceptions and upgrades** as Kenji Mori: approving X-01 is blocked (he asked). As the security architect: approve X-01; X-03 needs the CISO.
4. As Leo Grant: **Open PR** for core-auth; **Merge** is blocked. As Kenji Mori: **Merge**.
5. Back to **Starter templates**, storage bucket, public: the approved exception shows in the code.

## Quality check

* `node tools/check-engine.js`: 41 of 41 comparisons match the Python reference model; 8 of 8 known-answer checks pass.
* Browser QA at 1920×1080 and 1366×768 across 26 steps (every view and template, blocked and approved actions, presenter mode, Checks, log): 0 problems, no console errors, no network requests.
* Grammar scan: 393 lines; the only flags are aligned spacing inside the Terraform code.

## Files

`index.html` · `css/styles.css` · `js/app.js` · `js/engine.js` · `js/data.js` · `data/` · `tools/` · `assets/fonts/` · `thumbnail/oc-10.png` · `REQUIREMENTS.md`
