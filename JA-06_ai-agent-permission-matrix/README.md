# JA-06 · Permission Matrix for AI Agents and Service Accounts

**Created by Aby Rao** · part of [Cybersecurity Builder](../README.md), the companion repo to *Stop Running What Others Built: The Rise of the Cybersecurity Builder* (Triangle InfoSeCon 2026).

A permission matrix for 14 AI agents and service accounts across nine systems: who can read, write, and approve. It compares each grant with what the identity declared at intake and what it used in 30 days, then checks five policies. The right-size plan goes through the owner, the CISO for exceptions, and the IAM lead, who applies it.

**For demo purposes only. All data is fictional and does not represent any organization.** Built by Aby Rao.

**Visual scheme:** 4 · Forest Ledger (sage and forest green, rust for grants that break a policy, gold for exceptions · Fraunces + Inter).

![JA-06 matrix: the invoice agent can write and approve payments](thumbnail/ja-06.png)

## How to open

Open `index.html` in any modern browser. It needs no server, no login, and no internet connection; fonts are bundled locally. Nothing is revoked for real.

## What's inside

* **Matrix:** 14 identities × 9 systems with R, W, and A badges. Grants that break a policy are rust. Toggle **Now** and **After right-sizing**. Each identity's panel shows usage, flags, and **Why?**
* **Policy checks:** five rules, each with its count and what breaks it.
* **Right-size:** every identity's plan, the owner's acceptance, exceptions (90 days) and owner assignments for the CISO, and **Apply** for the IAM lead.
* **Everywhere:**
  * a role switcher (IAM lead, Finance automation owner, Platform lead, CISO);
  * a status strip;
  * an activity log;
  * 9 live known-answer checks;
  * presenter mode;
  * reset;
  * tooltips on hover and keyboard focus.

## Demo click path

1. **Matrix:** the invoice agent has R, W, and A on Payments. **41 payments, $118,400, approved in 30 days** for invoices it entered itself, and approve was never in its intake. Toggle **After right-sizing**: agents that can approve go from 2 to 0.
2. **Policy checks:** 3 identities can write and approve on the same system; 11 grants are unused; 12 were never declared.
3. **Right-size:** as the IAM lead, **Apply** the invoice agent's plan: blocked. Switch to **Marisol Vega**, **Accept plan**, then **Ask to keep** approve. As IAM, apply again: blocked while the exception is open. As the **CISO**, reject it. As IAM, **Apply**: 3 grants removed.
4. As **Kenji Mori**, ask to keep svc-deploy's approve; as the CISO, approve it until Mar 2, 2027.
5. As the CISO, assign **Priya Nair** to svc-payroll-sync, whose owner left. Its payroll access keeps working. Then **Reset**.

**Keyboard:** `1`–`3` switch views · `P` presenter mode · `Esc` closes panels.

## Quality check

* `node tools/check-engine.js`: the JavaScript engine matches the Python model on all 57 comparisons (scope, policy counts, every grant's flags, the removal list, per-identity counts, and the exception expiry). All 9 known-answer checks pass.
* The **Checks** panel runs K1–K9 live (see `REQUIREMENTS.md`): 9 of 9 pass.
* Playwright drove 24 states at 1920×1080 and 1366×768:
  * the matrix now and after, and a **Why?** dialog;
  * three identities;
  * the policy checks;
  * the full right-size workflow, with every blocked step;
  * an approved exception and an owner assignment;
  * presenter mode on all three views;
  * checks and the log.

  Results:
  * no overlapping or clipped text;
  * nothing outside its box or the screen;
  * no horizontal scroll;
  * the footer always visible;
  * no console errors;
  * no network requests.
* A grammar scan of 375 distinct lines of visible text and tooltips checked singular and plural ("1 grant", "No grants", "1 decision").

## Files

| Path | Purpose |
|---|---|
| `index.html` | Page structure |
| `css/styles.css` | Forest Ledger scheme, matrix, policy cards, plan |
| `js/data.js` | Matrix data, wrapped from `data/matrix.json` |
| `js/engine.js` | Policy checks, recommendations, workflow rules, K1–K9 (pure) |
| `js/app.js` | Views, matrix, plans, exceptions, owners, log |
| `data/` | Source JSON and expected results |
| `tools/reference_model.py` | The Python model that produced every number |
| `tools/wrap-data.js` | Wraps `data/matrix.json` into `js/data.js` |
| `tools/check-engine.js` | Confirms the JavaScript engine matches the Python model |
| `assets/fonts/` | Fraunces and Inter (SIL Open Font License) |
| `thumbnail/ja-06.png` | The matrix, for promotion |
| `REQUIREMENTS.md` | Build requirements, rules, and known answers |
