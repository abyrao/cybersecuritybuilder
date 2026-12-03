# OC-07 · Policy-to-NIST CSF 2.0 Control Mapper

**Created by Aby Rao** · part of [Cybersecurity Builder](../README.md), the companion repo to *Stop Running What Others Built: The Rise of the Cybersecurity Builder* (Triangle InfoSeCon 2026).

Maps a company's policies, one statement at a time, to the 22 categories of NIST CSF 2.0. A simulated AI suggests the categories; a person reviews the weak ones. It shows which categories are fully covered, partially covered, or not covered at all, along with stale policies and statements that map to nothing. Drafted language for each gap goes to the policy owner, and the CISO publishes the coverage report.

**For demo purposes only. All data is fictional and does not represent any organization.** Built by Aby Rao. The CSF 2.0 function and category names are NIST's.

**Visual scheme:** 3 · Glacier (cool white, blue for full coverage, amber for partial, red for gaps · Manrope + IBM Plex Mono).

![OC-07 coverage: Recover has no policy coverage at all](thumbnail/oc-07.png)

## How to open

Open `index.html` in any modern browser. It needs no server, no login, and no internet connection; fonts are bundled locally.

## What's inside

* **Coverage:** the 22 categories in their 6 functions, colored full, partial, or none. Click a category to see the statements behind it, with **Why?**
* **Policies:** 9 policies with owner, review age, and stale flags. Each statement shows "must" or "should" and its suggested categories; weak ones get accept and reject buttons. The owner signs off the mapping.
* **Gaps:** drafted language for each uncovered category (simulated), proposed by the GRC analyst and approved by the policy owner, plus the coverage report the CISO publishes.
* **Everywhere:**
  * a role switcher (GRC analyst, Infrastructure lead, CISO);
  * a status strip;
  * an activity log;
  * 10 live known-answer checks;
  * presenter mode;
  * reset;
  * tooltips on hover and keyboard focus.

## Demo click path

1. **Coverage:** **Recover is empty: 0 of 2.** Click RC.RP, then **Why?** The Backup and Recovery Policy, unreviewed for 49 months, covers backups, not recovery.
2. **Policies:** Backup and Recovery. As **Marcus Lee**, **Sign off mapping**: blocked, because a weak suggestion is unreviewed. As the **GRC analyst**, accept RC.RP; then Marcus signs off.
3. Look at the Asset Management Policy: fax machines map to nothing. The AI Acceptable Use Policy maps to 7 categories; Access Control maps to 1.
4. **Gaps:** as the GRC analyst, **Propose** the drafted language. As Marcus, **Approve** both Recover statements. RC.RP goes from none to full.
5. As the **CISO**, **Publish report**: blocked until every weak suggestion is reviewed. Then **Reset**.

**Keyboard:** `1`–`3` switch views · `P` presenter mode · `Esc` closes panels.

## Quality check

* `node tools/check-engine.js`: the JavaScript engine matches the Python model on all 38 comparisons (every category's coverage, counts before and after accepting all weak suggestions, the suggestion list, orphans, staleness, coverage by function, and categories per policy). All 10 known-answer checks pass.
* The **Checks** panel runs K1–K10 live (see `REQUIREMENTS.md`): 10 of 10 pass.
* Playwright drove 22 states at 1920×1080 and 1366×768:
  * coverage and a **Why?** dialog;
  * four policies, including blocked and successful reviews and sign-off;
  * proposals and approvals;
  * a blocked and a successful publish;
  * presenter mode on all three views;
  * checks and the log.

  Results:
  * no overlapping or clipped text;
  * nothing outside its box or the screen;
  * no horizontal scroll;
  * the footer always visible;
  * no console errors;
  * no network requests.
* A grammar scan of 426 distinct lines of visible text and tooltips checked singular and plural ("1 category", "No categories", "1 statement").

## Files

| Path | Purpose |
|---|---|
| `index.html` | Page structure |
| `css/styles.css` | Glacier scheme, category grid, statements, gaps |
| `js/data.js` | Policy and framework data, wrapped from `data/mapper.json` |
| `js/engine.js` | Coverage, staleness, orphans, approvals, K1–K10 (pure) |
| `js/app.js` | Views, reviews, sign-off, drafted language, report, log |
| `data/` | Source JSON and expected results |
| `tools/reference_model.py` | The Python model that produced every number |
| `tools/wrap-data.js` | Wraps `data/mapper.json` into `js/data.js` |
| `tools/check-engine.js` | Confirms the JavaScript engine matches the Python model |
| `assets/fonts/` | Manrope and IBM Plex Mono (SIL Open Font License) |
| `thumbnail/oc-07.png` | The coverage view, for promotion |
| `REQUIREMENTS.md` | Build requirements, coverage rules, and known answers |
