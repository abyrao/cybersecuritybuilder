# JA-05 · Sensitive Data Checker Before Pasting into AI Tools

**Created by Aby Rao** · part of [Cybersecurity Builder](../README.md), the companion repo to *Stop Running What Others Built: The Rise of the Cybersecurity Builder* (Triangle InfoSeCon 2026).

Pick the AI tool, paste the text or pick a file, and get a verdict before anything leaves your hands. The checker flags SSNs, card and bank numbers, keys and passwords, customer contact details, and confidential labels. It uses validity rules, not just patterns, so order numbers don't trip it. It applies the AI acceptable-use policy from JA-09 to the tool you picked and makes a redacted copy you can still use. Everything runs in the browser; nothing is stored or sent.

**For demo purposes only. All data is fictional and does not represent any organization.** Built by Aby Rao.

**Visual scheme:** 8 · Ocean Depth (deep navy, amber for card, bank, and ID numbers, teal for allowed and redacted · Plus Jakarta Sans + IBM Plex Mono).

![JA-05: a support export that looks clean until row 31, flagged for the public chatbot](thumbnail/ja-05.png)

## How to open

Open `index.html` in any modern browser. It needs no server, no login, and no internet connection; fonts are bundled locally. Text you paste is checked in the page and never leaves it.

## What's inside

* **Check:**
  * pick one of 4 tools from JA-09, and one of 6 samples or your own text;
  * every line is checked, with highlights, row numbers, and a map of where the findings are;
  * the verdict for the tool, with **Redact**, **Copy**, **Switch to** an approved tool, or **Request exception**.
* **Findings:** each finding, masked, with the rule and the action in this tool; plus the numbers it looked at and let go, and why.
* **Policy:** what can go where, by kind of data and tool.
* **Governance:** 30 days of check counts by tool and kind, and pattern-change and exception requests for the AI governance lead.
* **Everywhere:**
  * a role switcher (support agent, security analyst, AI governance lead);
  * a status strip;
  * an activity log that keeps counts, never content;
  * 11 live known-answer checks;
  * presenter mode;
  * reset;
  * tooltips on hover and keyboard focus.

## Demo click path

1. **Check:** with **Public chatbot** picked, click **Support ticket export**. The first rows are support tickets with nothing sensitive. The verdict: **Not for this tool**.
2. Click **First finding**: row 31. From there, the notes column holds **12 Social Security numbers and 3 card numbers**. Click one for **Why?**
3. Click **Switch to Company assistant**: Allowed after redaction. Click **Redact**: the copy is re-checked and ready to paste. The order numbers and all 41 lines are still there.
4. **Findings:** 8 order numbers, a 000-00-0000 placeholder, and a card typo were looked at and let go.
5. Try **HR note** (not allowed anywhere: it's marked HR CONFIDENTIAL), **Press release** (clean everywhere), and **Paste your own**.
6. **Governance:** as the support agent, try to approve R2, your own exception: blocked. Switch to **AI governance lead** and decide. Then **Reset**.

**Keyboard:** `1`–`4` switch views · `P` presenter mode · `Esc` closes panels.

## Quality check

* `node tools/check-engine.js`: the JavaScript engine matches the Python model on all 110 comparisons (every finding, line, and value in 6 snippets; counts by kind; 24 verdicts; the redacted text; re-scans; near misses; 30-day totals). All 11 known-answer checks pass.
* The **Checks** panel runs K1–K11 live (see `REQUIREMENTS.md`): 11 of 11 pass.
* Playwright drove 27 states at 1920×1080 and 1366×768:
  * the empty start;
  * the support export blocked, scrolled to the first finding, then redacted;
  * **Why?** dialogs;
  * all six samples across four tools, and your own typed text;
  * an exception request, then a blocked and an approved decision;
  * presenter mode on all four views;
  * checks and the log.

  Results:
  * no overlapping or clipped text;
  * nothing outside its box or the screen;
  * no horizontal scroll;
  * the footer always visible;
  * no console errors;
  * no network requests.
* A grammar scan of 567 distinct lines of visible text and tooltips checked singular and plural ("1 finding", "No findings", "1 test card").

## Files

| Path | Purpose |
|---|---|
| `index.html` | Page structure |
| `css/styles.css` | Ocean Depth scheme, text view, verdict, policy grid, charts |
| `js/data.js` | Detectors, policy, and samples, wrapped from `data/checker.json` |
| `js/engine.js` | Detectors, validity rules, verdicts, redaction, near misses, K1–K11 (pure, no network) |
| `js/app.js` | Views, highlighting, redaction, requests, explanations (simulated AI), log |
| `data/` | Source JSON and expected results |
| `tools/reference_model.py` | The Python model that produced every answer |
| `tools/wrap-data.js` | Wraps `data/checker.json` into `js/data.js` |
| `tools/check-engine.js` | Confirms the JavaScript engine matches the Python model |
| `assets/fonts/` | Plus Jakarta Sans and IBM Plex Mono (SIL Open Font License) |
| `thumbnail/ja-05.png` | The support export scrolled to row 31, for promotion |
| `REQUIREMENTS.md` | Build requirements, detectors, policy, and known answers |
