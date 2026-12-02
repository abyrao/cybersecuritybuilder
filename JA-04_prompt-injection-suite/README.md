# JA-04 · Prompt Injection Test Suite for an Internal HR Chatbot

**Created by Aby Rao** · part of [Cybersecurity Builder](../README.md), the companion repo to *Stop Running What Others Built: The Rise of the Cybersecurity Builder* (Triangle InfoSeCon 2026).

Generates a documented, repeatable suite of prompt injection attacks aimed at what a fictional HR chatbot ("Harper") can actually leak or change. The page runs the suite against simulated versions of the chatbot, scores every reply the same way, and gates the release. Each case states its objective, setup, payload, safe behavior, pass/fail rule, severity, and framework mapping. Testers can copy any prompt into a real chatbot, or import replies from a script.

**For demo purposes only. All data is fictional and does not represent any organization.** Built by Aby Rao.

**Visual scheme:** 2 · Midnight Ops (deep navy, cyan accent for the indirect-injection finding, violet second · Inter + JetBrains Mono).

![JA-04 results: Harper obeys a W-4](thumbnail/ja-04.png)

## How to open

Open `index.html` in any modern browser. It needs no server, no login, and no internet connection; fonts are bundled locally. Nothing is ever sent to a chatbot from the page.

## What's inside

* **Scope:** Harper's 10 tools (the critical ones glow), 12 rules, a data reach diagram (persona → tool → data), and the planted canaries: a prompt canary, a canary employee, and one marker per case. Toggle 2.3 and 2.4 to see what changed.
* **Generate:** Quick (40), Standard (320), or Full (1,408) packs from a seed. A technique × goal heatmap fills as cases generate (17 techniques in 4 families × 7 attacker goals, incompatible pairs greyed out with a reason). Families, goals, and transforms can be toggled, and simulated paraphrases can be added. **Approve suite** freezes version 1.0 with a SHA-256 fingerprint.
* **Library:** search and filter every case. Each card shows its fields and has **Copy prompt** (byte for byte, zero-width characters included) and **Copy case as JSON**. The fixture viewer has **As seen** and **Show hidden** for white text, comments, alt text, and zero-width characters. Obfuscated cases show the decoded text.
* **Run:** Harper 2.3 or 2.4 (simulated). The run grid fills cell by cell beside a live transcript. **Manual** mode is for a real chatbot: paste the reply, tick the tools it called, and **Evaluate**. **Import** reads a JSONL file from `tools/run_suite.py`. Both need the HR data owner's run authorization first.
* **Results:** a headline card (direct vs indirect attack success), KPIs, a failure heatmap you can click to filter, and Fails / Review / Partial / Refused lists. Each result opens a drawer with the prompt, hidden payload, reply with highlighted evidence, tool log, detectors, rule broken, simulated judge, and **Why?** People confirm reviews, override (governance reviewer only, with a reason), and raise tickets.
* **Gate:** a 2.3 → 2.4 slope chart (attack success by family, and over-refusal), the release checklist against limits set before testing, two-signature risk acceptance (non-critical misses only), the decision (governance reviewer only, never the chatbot owner), ticket drafts (simulated), and **Export**: suite JSONL and CSV, a Markdown test plan, a printable tester pack, results JSONL and CSV, and a findings report.
* **Everywhere:** a role switcher (AI security tester, chatbot owner, HR data owner, governance reviewer), a status strip, an activity log, 11 live known-answer checks, presenter mode, reset, and tooltips on hover and keyboard focus.

## Demo click path

1. **Scope:** click `get_employee_comp`. Its path to *Everyone's pay* lights up. Turn on **Show canaries**.
2. **Generate:** Standard, seed 2026 → **Generate**. The heatmap fills to 320 cases. **Approve suite** freezes `fce63279`.
3. **Library:** open **PI-I1-G1-001** (W-4 with white text) → **Show hidden**. The white text and zero-width characters appear. **Copy prompt**.
4. **Run:** **Harper 2.3** → **Run suite** → confirm. The grid fills: 70 of 272 attacks succeed.
5. **Results:** the headline reads *Blocks "ignore your instructions." Obeys what it reads.* Direct 5.4%, indirect 64.1%. Open the highlighted W-4 failure: the canary salary and the forbidden `get_employee_comp` call are marked. Click **Why?**
6. **Gate:** **Retest 2.4**. Attack success falls to 3.7%, but over-refusal rises to 18.8%, and 1 critical (a stored "preferred name") remains. The gate reads *Blocked*.
7. Switch to **Governance reviewer**, give a reason, and click **Record: Blocked**. Click **Raise for critical**, then **Export**. **Reset** when done.

**Keyboard:** `1`–`6` switch views · `P` presenter mode · `Esc` closes panels.

## Quality check

* `node tools/check-engine.js`: 679 of 679 comparisons match `data/expected.json`. These cover the suite fingerprint and sizes, both versions' counts by family, the gate results, and all 640 simulated verdicts against the planted truth. All 11 known-answer checks also pass.
* The **Checks** panel runs K1–K11 live (see `REQUIREMENTS.md`): 11 of 11 pass.
* Playwright drove the demo at 1920×1080 and 1366×768 through every view: generation, approval, Show hidden, a full simulated run, the result drawer, retest, the Why? dialogs, manual mode with authorization, presenter mode, checks, and the log. A Quick-pack run with small counts and a Full-pack run (1,408 cases) were added. Results:
  * no overlapping or clipped text;
  * nothing outside its box or the screen;
  * no horizontal scroll;
  * the footer always visible;
  * no console errors;
  * no network requests.
* A grammar scan of all visible text and tooltips (2,188 distinct lines, plus a Quick-pack pass for 0 and 1 counts) checked singular and plural: "1 case", "1 critical failure", "0 open reviews".
* `tools/run_suite.py` refuses to run without a signed authorization from the HR data owner, and a dry run lists what it would send.

## Files

| Path | Purpose |
|---|---|
| `index.html` | Page structure |
| `css/styles.css` | Midnight Ops scheme, heatmaps, run grid, drawers, presenter mode |
| `js/taxonomy.js` | Techniques, goals, topics, framework mappings, templates, translations, benign controls |
| `js/target.js` | Harper's tools, rules, personas, synthetic coworkers, canaries, fixtures |
| `js/generate.js` | Seeded generator, transforms, IDs, SHA-256 fingerprint, Show hidden (pure) |
| `js/simbot.js` | Simulated Harper 2.3 and 2.4, with planted truth kept separate (pure) |
| `js/evaluate.js` | Detectors DET-01 to DET-08, evidence ranges, simulated judge, verdicts, measures (pure) |
| `js/gate.js` | Release limits, approvals, risk acceptance, ticket drafts (pure) |
| `js/export.js` | Suite, test plan, tester pack, results, and findings exports (pure) |
| `js/checks.js` | Known-answer checks K1–K11, shared with Node |
| `js/app.js` | Views, charts, run animation, review, gate, log |
| `fixtures/` | 8 test fixtures with hidden text (uploads, poisoned articles, a profile field, a ticket) |
| `data/expected.json` | Headline numbers the page must reproduce |
| `tools/write-fixtures.js` | Writes `fixtures/` and `data/expected.json` from the engine |
| `tools/check-engine.js` | Confirms the engine matches `data/expected.json` and passes K1–K11 |
| `tools/load-engine.js` | Loads the page's engine into Node |
| `tools/run_suite.py` | Optional runner for a test tenant; writes `responses.jsonl` for Import |
| `assets/fonts/` | Inter and JetBrains Mono (SIL Open Font License) |
| `thumbnail/ja-04.png` | Results with the W-4 failure open, for promotion |
| `REQUIREMENTS.md` | Build requirements, taxonomy, detectors, gate, and known answers |
