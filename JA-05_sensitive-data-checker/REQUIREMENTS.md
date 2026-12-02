# JA-05 · Sensitive Data Checker Before Pasting into AI Tools

**Build type:** Assistant (paste, pick a tool, get a verdict and a redacted copy) · **Mindset shift:** Judgment and accountability · **Created by:** Aby Rao
**Visual scheme:** 8 · Ocean Depth. Drawn at random from the least-used schemes, leaving out BC-09's Paper & Signal (the previous build) and JA-10's Terracotta Studio (the previous build on this wall).
**Status:** Prototype built (see README.md)

Requirements drafted by Claude on Dec 2, 2026 from the final deck's tile and the master template's ten build questions (`claude/Builder_Prototype_Template.md` in the project). **Aby confirmed these answers on Dec 2, 2026.**

The final deck's Judgment and accountability wall (slide 18), tile 5, reads "Sensitive data checker before pasting into AI tools." It is also the slide 20 spotlight: "Before someone pastes a customer file into an AI tool, this checker flags the Social Security numbers."

Every answer below comes from `tools/reference_model.py`, which writes the files in `data/`. The detector patterns live in `data/checker.json`, so the Python model and the page run the same rules (see **Known answers**).

---

## The point of this build

People skim the first screen of a file before they paste it. The sensitive part is usually further down.

This checker reads all of it, in the browser, before it goes anywhere. It applies the company's AI policy (JA-09) to the tool the person picked and gives a verdict. When the tool allows it, the checker makes a redacted copy that is still useful.

| | Operator | Builder |
|---|---|---|
| **Before pasting** | Skim the first rows | Every line checked, with a verdict for the tool you picked |
| **Detection** | Keyword lists that flag every 9-digit number | Validity rules: SSN area rules, the Luhn check for cards, the routing checksum, and context words |
| **When it's not allowed** | "Don't do that" | Redact and paste, or the approved tool to use instead |
| **Privacy** | Text sent to a scanning service | Nothing leaves the browser; the log keeps counts only |

---

## Build answers *(confirmed by Aby on Dec 2, 2026)*

**1. What are we building?**
A sensitive data checker: build 5 on the Judgment and accountability wall. Paste text or pick a file, pick the AI tool, see what's flagged and the verdict for that tool, then redact with one click.

**2. What's the problem today?**
* People paste customer exports, code, and HR notes into AI tools to save time.
* The sensitive data is rarely in the first rows anyone reads.
* Most detectors either miss it or flag every order number, so people stop trusting them.

**3. Who uses it, and what do they decide?**
* **Support agent** (Sam Rivera): whether, where, and what to paste.
* **Security analyst** (Leo Park): proposes detector changes.
* **AI governance lead** (Morgan Hale): approves pattern changes and exceptions.

Nobody can approve their own request.

**4. What fictional data should it use?**
* 6 snippets:
  * a 40-row support ticket export;
  * a 12-row sales pipeline CSV;
  * a deploy config with keys;
  * an HR direct-deposit note;
  * a press release;
  * a contract clause.
* JA-09's tools and policy: Public chatbot (personal account), Company AI assistant, Support Copilot, and Code assistant.
* 30 days of fictional check counts by tool and by kind of finding, and 2 open requests.

**5. What business context does it add that a generic scanner doesn't know?**
* **Which tool it's going to**, and what JA-09 allows in that tool.
* **Validity rules**, so order numbers and placeholders aren't flagged.
* **Test card numbers**, labeled instead of blocked.
* **Document labels** (Confidential, HR Confidential), which redaction can't fix.

**6. What should the demo reveal?**
Headline:
* **The first 30 rows of the support export are clean. From row 31, a notes column holds 12 Social Security numbers and 3 card numbers** that agents typed in while verifying callers. The public chatbot: Not for this tool. The Company AI assistant: Allowed after redaction. The redacted copy keeps all 41 lines, and the 9-digit order numbers are left alone.

Supporting:
* 8 order numbers, a 000-00-0000 placeholder, and a card typo are looked at and not flagged, with the reason.
* The test card 4111 1111 1111 1111 is labeled, not blocked.
* The HR note is Not for this tool everywhere: its label makes the whole document Restricted.
* The press release is clean everywhere.

**7. What will I click during the demo?**
1. **Check:** Public chatbot is picked. Click **Support ticket export**. The first screen looks clean; the verdict says Not for this tool.
2. Click **First finding** (row 31), then a highlighted SSN for **Why?**
3. Click **Switch to Company assistant**: Allowed after redaction. Click **Redact**; the copy is re-checked: Ready to paste.
4. **Findings:** every finding, masked, and what was looked at and let go.
5. **Policy:** what can go where.
6. **Governance:** 30 days of counts. Try approving R2 as the agent who raised it: blocked. Switch to **AI governance lead** to decide.

**8. What does the AI do, and where must a person approve?**
Rules, not AI:
* Detectors and the policy decide every verdict.

Simulated AI (labeled "simulated"):
* Explains a finding or a verdict in plain words.

People approve:
* **Pattern changes and exceptions:** the AI governance lead. Nobody approves their own request.
* **Pasting:** the person does it. The checker never pastes or sends anything.

**9. How will I know it's right?**
See **Known answers**: K1–K11, run live in the Checks panel and by `tools/check-engine.js`.

**10. What should it not do?**
* Send or store the text. The log records counts, never content.
* Block on a pattern match alone: SSNs, cards, and routing numbers must pass their validity rules.
* Decide policy. It applies JA-09's.

---

## Rules
* **Detectors** run in priority order; a span already claimed isn't claimed again:
  1. private keys, cloud keys, live API keys, passwords;
  2. card numbers (13–19 digits, Luhn check; published test numbers are labeled);
  3. SSNs (3-2-4 format, or 9 digits right after "SSN" or "social security"); the area can't be 000, 666, or 900–999, the group can't be 00, and the serial can't be 0000;
  4. bank routing numbers (9 digits after "routing" or "ABA", with the checksum);
  5. bank account numbers (after "account number");
  6. emails and phone numbers;
  7. Restricted labels (HR CONFIDENTIAL, ATTORNEY-CLIENT PRIVILEGED), then Confidential labels (CONFIDENTIAL, INTERNAL ONLY).
* **Policy (from JA-09):**

| | Public chatbot | Company assistant | Support Copilot | Code assistant |
|---|---|---|---|---|
| Card, bank, ID numbers | Not allowed | Redact first | Redact first | Redact first |
| Passwords and keys | Not allowed | Redact first | Redact first | Redact first |
| Customer personal data | Not allowed | Redact first | Allowed | Redact first |
| Restricted label | Not allowed | Not allowed | Not allowed | Not allowed |
| Confidential label | Not allowed | Allowed | Not allowed | Allowed |

* **Verdict:** any "not allowed" means Not for this tool. Otherwise, any "redact first" means Allowed after redaction. Otherwise, Allowed. In the public chatbot redaction isn't offered: redacting doesn't make internal data public.
* **Redaction:** each value becomes a token such as [SSN-1]; repeated values get the same token. Labels and test cards stay.

---

## Views
| View | Question | Main visual | Interactions |
|---|---|---|---|
| **Check** | Is this safe to paste? | Tool picker; samples; the text with highlights, row numbers, and a finding map; verdict; counts by kind | Pick a tool; pick a sample or paste your own; **First finding**; **Redact**; **Copy**; **Switch**; **Request exception**; **Why?** |
| **Findings** | What exactly did it flag? | Each finding (masked) with the action in this tool; numbers looked at and let go | **Why?** |
| **Policy** | What can go where? | Kind × tool grid from JA-09 | — |
| **Governance** | How is it going, and what needs a decision? | 30-day checks by tool and findings by kind; requests | **Approve**, **Reject** |

Global elements:
* Status strip, role switcher, activity log (counts only), Checks panel, presenter mode (`P`), reset, and tooltips on hover and keyboard focus.
* The required footer.

---

## Known answers
| ID | Case | Expected |
|---|---|---|
| K1 | Support export | 12 SSNs, 3 cards, 1 labeled test card; the first is at row 31, and rows 1–30 are clean |
| K2 | Order numbers | 8 nine-digit order numbers, none flagged |
| K3 | SSN rules | 512-44-0193 flagged; 000-12-3456, 666-12-3456, and 923-45-6789 not |
| K4 | Card rules | A Luhn-valid card is flagged; one digit off is not; 4111 1111 1111 1111 is labeled test |
| K5 | Deploy config | 3 secrets; public chatbot: Not for this tool; Code assistant: Allowed after redaction |
| K6 | Press release | No findings; Allowed in all 4 tools |
| K7 | Redacted copy | 41 lines kept; a re-scan finds only the test card; order numbers kept |
| K8 | HR note and contract | The routing number passes the checksum; the HR note is Not for this tool everywhere; the contract is Allowed in the Company assistant and Not for this tool in the public chatbot |
| K9 | Approvals | The agent can't decide their own exception, the analyst can't decide it, and the governance lead can |
| K10 | 30-day totals | 1,284 checks; 783 clean (61.0%) |
| K11 | Counts | "No findings", "1 finding", "15 findings" |

Verdicts per snippet:

| Snippet | Findings | Public chatbot | Company assistant | Support Copilot | Code assistant |
|---|---|---|---|---|---|
| Support ticket export | 12 SSNs, 3 cards, 1 test card | Not for this tool | After redaction | After redaction | After redaction |
| Sales pipeline | 12 emails, 12 phones | Not for this tool | After redaction | Allowed | After redaction |
| Deploy config | 3 secrets | Not for this tool | After redaction | After redaction | After redaction |
| HR note | Restricted label, routing, account | Not for this tool | Not for this tool | Not for this tool | Not for this tool |
| Press release | none | Allowed | Allowed | Allowed | Allowed |
| Contract clause | Confidential label | Not for this tool | Allowed | Not for this tool | Allowed |

---

## Visual scheme 8 · Ocean Depth
* Deep navy (#071A2B), cards #0E2A42, text #E3F1FB. Plus Jakarta Sans for text, IBM Plex Mono for the pasted text and numbers.
* Amber #FFB547 is spent on card, bank, and ID numbers and on "Not for this tool".
* Teal #4FD1C5 marks allowed, redacted, and "stays in your browser". Blue marks customer data and "redact first"; rose marks keys and restricted labels; lime marks confidential labels.

## Files
| Path | Purpose |
|---|---|
| `index.html` | Page structure |
| `css/styles.css` | Ocean Depth scheme, text view, verdict, policy grid, charts |
| `js/data.js` | `data/checker.json` (detectors, policy, snippets), wrapped for `file://` |
| `js/engine.js` | Detectors, validity rules, verdicts, redaction, near misses, K1–K11 (pure, no network) |
| `js/app.js` | Views, highlighting, redaction, requests, explanations (simulated AI), log |
| `tools/reference_model.py` | The Python model that produced every answer |
| `tools/wrap-data.js` | Wraps `data/checker.json` into `js/data.js` |
| `tools/check-engine.js` | Confirms the JavaScript engine matches the Python model |
