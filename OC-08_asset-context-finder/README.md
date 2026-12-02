# OC-08 · Asset Context Finder

**Created by Aby Rao** · part of [Cybersecurity Builder](../README.md), the companion repo to *Stop Running What Others Built: The Rise of the Cybersecurity Builder* (Triangle InfoSeCon 2026).

Type an IP address, hostname, or app name and get one card: what it is, its business use, owner, exposure, data held, and supplier. The finder asks 10 fictional sources at once, picks the most trustworthy value for each field, shows where the sources disagree, and says who to call. It suggests CMDB corrections and exposure changes; people approve them.

**For demo purposes only. All data is fictional and does not represent any organization.** Built by Aby Rao.

**Visual scheme:** 5 · Neon Grid (near-black grid, hot pink for what needs attention, lime for the value the card uses · Sora + Space Mono).

![OC-08 lookup: the alert IP is PAY-SFTP-01, not the CMDB's decommissioned FTP-LEGACY-02](thumbnail/oc-08.png)

## How to open

Open `index.html` in any modern browser. It needs no server, no login, and no internet connection; fonts are bundled locally. Nothing is scanned, blocked, or changed.

## What's inside

* **Lookup:** a SIEM alert, a search box, and 8 demo lookups. The card fills in field by field: 12 fields, each with its source, a confidence dot, and **Why?** Conflicting rows turn pink and show what the other source says. Beside it: which of the 10 sources hold a record (with age and record ID) and who to call.
* **Sources:** every field against every source. Lime is the value the card uses, pink disagrees, amber marks records older than 180 days. Click a source to open its record.
* **Impact:** a connection map (the internet, other assets, suppliers), the business service and its cost per hour down, and the supplier's contract and SOC 2 review from BC-07.
* **Actions:** a CMDB correction (asset manager approves), an exposure change (network lead approves), and a who-to-call note drafted by a simulated AI.
* **Everywhere:**
  * a role switcher (SOC analyst, asset manager, network lead);
  * a status strip;
  * an activity log;
  * 11 live known-answer checks;
  * presenter mode;
  * reset;
  * tooltips on hover and keyboard focus.

## Demo click path

1. **Lookup:** click the alert IP, **10.42.8.17**. The CMDB calls it FTP-LEGACY-02, decommissioned. DNS, cloud, and flow logs say it's **PAY-SFTP-01**, the payroll file-transfer server, open to the internet. Three rows turn pink.
2. Click **Why?** on **Owner status**: Dale Whitford left on 2026-08-03, about 4 months ago. Call Priya Nair. Then **Why?** on **Criticality**: payroll costs $41,000 per hour down.
3. **Sources:** the CMDB column is 412 days old and pink in three rows.
4. **Impact:** the dashed Internet edge (TCP 22), the payroll database behind it, and PayCadence, whose SOC 2 review needs two fixes on our side.
5. **Actions:** **Request correction**, then **Approve** as the analyst: blocked. Switch to **Asset manager** and approve. Back as the analyst, **Request change** for the exposure; the **Network lead** approves. **Mark sent** for the note.
6. Try `crm-api` (two nodes), `payroll` (two matches), and `10.99.1.250` (not found). Then **Reset**.

**Keyboard:** `1`–`4` switch views · `/` search · `P` presenter mode · `Esc` closes panels.

## Quality check

* `node tools/check-engine.js`: the JavaScript engine matches the Python model on all 357 comparisons (every field, confidence, conflict, source list, and call list for 12 assets, plus 9 lookups). All 11 known-answer checks pass.
* The **Checks** panel runs K1–K11 live (see `REQUIREMENTS.md`): 11 of 11 pass.
* Playwright drove 27 states at 1920×1080 and 1366×768:
  * the empty start, the alert lookup, **Why?** dialogs, and a source record;
  * all four views for PAY-SFTP-01, then for six other assets;
  * blocked and approved requests, and the sent note;
  * two matches and not found;
  * presenter mode on all four views;
  * checks and the log.

  Results:
  * no overlapping or clipped text;
  * nothing outside its box or the screen;
  * no horizontal scroll;
  * the footer always visible;
  * no console errors;
  * no network requests.
* A grammar scan of 671 distinct lines of visible text and tooltips checked singular and plural ("1 conflict", "No conflicts", "1 match").

## Files

| Path | Purpose |
|---|---|
| `index.html` | Page structure |
| `css/styles.css` | Neon Grid scheme, card, grid, map, actions |
| `js/data.js` | Asset data, wrapped from `data/assets.json` |
| `js/engine.js` | Claims, reconciliation, lookup, approvals, K1–K11 (pure) |
| `js/app.js` | Views, map, approvals, drafted note (simulated AI), log |
| `data/` | Source JSON and expected results |
| `tools/reference_model.py` | The Python model that produced every answer |
| `tools/wrap-data.js` | Wraps `data/assets.json` into `js/data.js` |
| `tools/check-engine.js` | Confirms the JavaScript engine matches the Python model |
| `assets/fonts/` | Sora and Space Mono (SIL Open Font License) |
| `thumbnail/oc-08.png` | Lookup view for the alert IP, for promotion |
| `REQUIREMENTS.md` | Build requirements, source order, rules, and known answers |
