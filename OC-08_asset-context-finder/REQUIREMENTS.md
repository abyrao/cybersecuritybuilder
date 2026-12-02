# OC-08 · Asset Context Finder

**Build type:** Assistant (one lookup, one answer card, suggested next steps) · **Mindset shift:** Ownership and craft · **Created by:** Aby Rao
**Visual scheme:** 5 · Neon Grid. Drawn at random from the least-used schemes, leaving out JA-10's Terracotta Studio (the previous build) and OC-05's Plum & Gold (the previous build on this wall).
**Status:** Prototype built (see README.md)

Requirements drafted by Claude on Dec 2, 2026 from the final deck's tile and the master template's ten build questions (`claude/Builder_Prototype_Template.md` in the project). **Aby confirmed these answers on Dec 2, 2026.**

The final deck's Ownership and craft wall (slide 17), tile 8, reads "Asset context finder: an IP, hostname, or app name in; business use, exposure, and supplier links out."

Every number below comes from `tools/reference_model.py`, which writes the files in `data/`. The page reproduces them exactly (see **Known answers**).

---

## The point of this build

At 2 a.m. an alert names an IP address. Before anyone can decide anything, someone has to find out what it is. That means 10 consoles, about 40 minutes, and a CMDB that is often wrong.

This finder asks all 10 sources at once, decides which one to trust for each field, shows where they disagree, and says who to call.

| | Operator | Builder |
|---|---|---|
| **Finding it** | Open the CMDB, then DNS, then cloud, then … | One lookup across 10 sources |
| **Trusting it** | Whatever the first console says | A source order per field, with confidence and the disagreements shown |
| **Owner** | The name in the CMDB | The app owner, checked against HR; the manager if they've left |
| **Impact** | "Probably important" | Tier, dollars per hour down, data held, supplier and their SOC 2 review |
| **Fixing the CMDB** | Someday | A correction request the asset manager approves |

---

## Build answers *(confirmed by Aby on Dec 2, 2026)*

**1. What are we building?**
An asset context finder: build 8 on the Ownership and craft wall. Type an IP, hostname, or app name; get one card with what it is, its business use, owner, exposure, data held, and supplier, each with a link back to the source record.

**2. What's the problem today?**
* Asset facts are spread across 10 systems, and the CMDB, the one meant to hold them, is the most out of date.
* Owners leave, and nobody updates the record.
* Analysts spend the first 40 minutes of an incident on lookups, and still call the wrong person.

**3. Who uses it, and what do they decide?**
* **SOC analyst** (Kim Tran): what this asset is, how urgent the alert is, and who to call.
* **Asset manager** (Rosa Diaz): approves corrections to the CMDB.
* **Network lead** (Owen Park): approves changes to internet exposure. The finder only suggests.

An analyst can't approve their own request.

**4. What fictional data should it use?**
* 10 sources: CMDB, DNS, cloud inventory, IP address management, identity provider, attack surface scan, flow logs, HR directory, procurement, and the business impact analysis. Each has a lookup time by hand (2–6 minutes) and a record age per asset.
* 12 demo assets from OC-03's estate, with fictional hostnames and documentation IP ranges (10.x, 192.0.2.x, 198.51.100.x, 203.0.113.x).
* 10 people, with HR status; 6 suppliers from BC-07's vendor register, with contract, renewal date, and SOC 2 review result.
* 11 business services with cost per hour of downtime.
* 9 connections between assets and suppliers.

**5. What business context does it add that the security tools don't know?**
* **Business service and cost per hour down**, from the business impact analysis.
* **Whether the owner still works here**, from HR.
* **Supplier, contract, and SOC 2 review**, from procurement and BC-07.
* **Which source to trust for each field**, and how stale each record is.

**6. What should the demo reveal?**
Headline:
* **The alert IP, 10.42.8.17, is not the decommissioned "FTP-LEGACY-02" the CMDB describes.** DNS, cloud, and flow logs show it's **PAY-SFTP-01**: the internet-exposed payroll file-transfer server that sends files to PayCadence. Its owner, Dale Whitford, **left on 2026-08-03, about 4 months ago**. Sources disagree on 3 of 12 fields (hostname, status, owner). By hand: 41 minutes across 10 consoles. Here: about 20 seconds.

Supporting:
* `crm-api` returns two nodes; `payroll` returns two assets.
* An unknown IP (10.99.1.250) says "not found in any source" instead of guessing.
* `siem-collector-2`: the CMDB says active, but flow logs show no traffic in 7 days.
* The Brightline SSO app's CMDB record still names Dale Whitford as owner.

**7. What will I click during the demo?**
1. **Lookup:** click the alert IP. The card fills in field by field; three rows turn pink.
2. Click **Why?** on owner status, then on criticality.
3. **Sources:** every field against every source; the CMDB column is pink and 412 days old.
4. **Impact:** the Internet edge into PAY-SFTP-01, the payroll database behind it, and PayCadence's SOC 2 review from BC-07.
5. **Actions:** request the CMDB correction as the analyst, then try to approve it: blocked. Switch to **Asset manager** to approve. Request the exposure change; the **Network lead** approves. Mark the drafted note sent.
6. Try `crm-api`, `payroll`, and `10.99.1.250`.

**8. What does the AI do, and where must a person approve?**
Simulated AI (labeled "simulated"):
* Drafts the who-to-call note from the card.

Rules, not AI:
* Which source wins for each field, the confidence, and the conflicts.

People approve:
* **CMDB correction:** the analyst requests; the asset manager approves. The requester can't approve.
* **Exposure change:** the analyst requests; the network lead approves and makes the change.
* **Note:** the analyst reads and sends it.

**9. How will I know it's right?**
See **Known answers**: K1–K11, run live in the Checks panel and by `tools/check-engine.js`.

**10. What should it not do?**
* Scan anything, or touch a firewall.
* Replace the CMDB. It reads from it and suggests corrections.
* Guess when no source has a record.

---

## Rules
* **Source order per field:**

| Field | Order (first with a value wins) |
|---|---|
| Hostname | DNS → cloud → CMDB |
| IP addresses | Combined from every source |
| Environment | Cloud → IPAM → CMDB |
| Status | Flow logs → cloud → CMDB |
| Business service | IdP → cloud → CMDB |
| Criticality | BIA → CMDB |
| Owner | IdP → CMDB |
| Owner status | HR |
| Data held | BIA → CMDB |
| Internet exposure | Attack surface scan |
| Supplier | Procurement → IdP → CMDB |
| Last seen | Flow logs → cloud |

* **Conflict:** two or more sources hold different values for a field. IP lists never conflict: an asset can have an internal and a public address.
* **Confidence:** high when the sources agree and the record used is under 180 days old; medium when they disagree; low when the record used is older than 180 days.
* **Who to call:** the owner. If HR shows they left or are on leave, their manager. Plus the supplier, if there is one.
* **Time by hand:** the sum of the lookup minutes for every source that holds a record.

---

## Views
| View | Question | Main visual | Interactions |
|---|---|---|---|
| **Lookup** | What is this thing? | Alert, search, demo lookups; the 12-field card with source, confidence, and **Why?** per field; sources checked; who to call | Search; pick a match; **Why?**; open a source record; **Copy** |
| **Sources** | Where do the sources disagree? | Field × source grid: used, agrees, disagrees, stale | Open a source record |
| **Impact** | What breaks if we touch it? | Connection map (Internet, assets, suppliers); business impact; supplier and SOC 2 review | Click a connected asset to look it up |
| **Actions** | What do we do about it? | CMDB correction diff; exposure change; drafted note | Request, approve, reject; mark the note sent |

Global elements:
* Status strip, role switcher, activity log, Checks panel, presenter mode (`P`), reset, and tooltips on hover and keyboard focus. `/` jumps to search.
* The required footer.

---

## Known answers
| ID | Case | Expected |
|---|---|---|
| K1 | Alert IP 10.42.8.17 | PAY-SFTP-01; the CMDB says FTP-LEGACY-02 |
| K2 | Departed owner | Dale Whitford, left 2026-08-03 (about 4 months); call Priya Nair |
| K3 | Conflicts on PAY-SFTP-01 | 3 of 12: hostname, status, owner |
| K4 | Time by hand | 41 minutes, 10 sources |
| K5 | Unknown IP 10.99.1.250 | Not found in any source |
| K6 | `crm-api` | 10.20.3.11 and 10.20.3.12 |
| K7 | `payroll` | PAY-SFTP-01 and pay-db-01 |
| K8 | Approvals | The analyst can't approve their own request; the network lead can't approve a CMDB correction; the asset manager can; the network lead approves exposure changes |
| K9 | Counts | "No conflicts", "1 conflict", "3 conflicts" |
| K10 | Stale record | The printer's criticality comes from a 700-day-old analysis: low confidence |
| K11 | Quiet collector | siem-collector-2: flow logs show no traffic in 7 days; the CMDB says active |

Results per asset:

| Asset | Conflicts | Sources | By hand | Call |
|---|---|---|---|---|
| PAY-SFTP-01 | hostname, status, owner | 10 | 41 min | Priya Nair, PayCadence |
| crm-api | none | 9 | 36 min | Jen Alvarez, Orbital CRM |
| cust-portal-web | none | 10 | 41 min | Tom Becker, NimbusCloud |
| build-ci-03 | none | 9 | 37 min | Ana Ruiz |
| vault-bkp-01 | none | 9 | 36 min | Director, IT Infrastructure (Sam Okoye is on leave), CloudVault Backup |
| helix-voice-gw | none | 10 | 41 min | Tom Becker, Helix |
| brightline-sso | owner | 5 | 19 min | Priya Nair, Brightline Benefits |
| kv-prod-01 | none | 9 | 36 min | Lena Fischer, NimbusCloud |
| prn-floor3-02 | none | 5 | 19 min | Facilities team |
| www-marketing | none | 9 | 37 min | Ravi Shah, NimbusCloud |
| siem-collector-2 | status | 7 | 28 min | Marcus Lee |
| pay-db-01 | none | 8 | 32 min | Priya Nair |

---

## Visual scheme 5 · Neon Grid
* Near-black background (#0A0A0F) with a faint grid, cards #16161F, text #F5F5F7. Sora for text, Space Mono for hostnames, IPs, and numbers.
* Hot pink #FF2E88 is spent on what needs attention: conflicts, a departed owner, internet exposure, the stale CMDB.
* Lime #C6FF3D marks the value the card uses. Cyan marks suppliers and links; amber marks stale records.

## Files
| Path | Purpose |
|---|---|
| `index.html` | Page structure |
| `css/styles.css` | Neon Grid scheme, card, grid, map, actions |
| `js/data.js` | `data/assets.json`, wrapped for `file://` |
| `js/engine.js` | Claims, reconciliation, lookup, approvals, K1–K11 (pure) |
| `js/app.js` | Views, map, approvals, drafted note (simulated AI), log |
| `tools/reference_model.py` | The Python model that produced every answer |
| `tools/wrap-data.js` | Wraps `data/assets.json` into `js/data.js` |
| `tools/check-engine.js` | Confirms the JavaScript engine matches the Python model |
