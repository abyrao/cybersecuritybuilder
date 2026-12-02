# Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
"""JA-05 reference model: sensitive data checker before pasting into AI tools.
Builds 6 fictional snippets, runs the same detectors the page runs (patterns live in data/checker.json so Python
and JavaScript share them), applies JA-09's AI acceptable-use policy per tool, redacts, and re-scans.
Writes data/checker.json and data/expected.json. Every SSN, card, bank, key, name, and email here is fictional.

Usage: python3 tools/reference_model.py data
"""
import json, math, re, sys

R1 = lambda x: math.floor(x * 10 + 0.5) / 10

# ---------------------------------------------------------------- detectors (shared with js/engine.js)
DETECTORS = [  # priority order: an earlier detector's span wins on overlap
    dict(id="pkey", label="Private key", cat="secret", token="SECRET", pattern=r"-----BEGIN [A-Z ]*PRIVATE KEY-----", flags="", group=0, validate="none"),
    dict(id="awskey", label="Cloud access key", cat="secret", token="SECRET", pattern=r"\bAKIA[0-9A-Z]{16}\b", flags="", group=0, validate="none"),
    dict(id="awssecret", label="Cloud secret key", cat="secret", token="SECRET", pattern=r"secret_access_key\s*=\s*[\"']?([A-Za-z0-9/+=]{40})", flags="i", group=1, validate="none"),
    dict(id="apikey", label="Live API key", cat="secret", token="SECRET", pattern=r"\b(?:sk|rk)_live_[0-9A-Za-z]{20,}", flags="", group=0, validate="none"),
    dict(id="password", label="Password", cat="secret", token="SECRET", pattern=r"password[\"']?\s*[:=]\s*[\"']?([^\s\"',\[]{6,})", flags="i", group=1, validate="none"),
    dict(id="card", label="Payment card number", cat="regulated", token="CARD", pattern=r"\b(?:\d[ -]?){12,18}\d\b", flags="", group=0, validate="luhn"),
    dict(id="ssn", label="Social Security number", cat="regulated", token="SSN", pattern=r"\b\d{3}-\d{2}-\d{4}\b", flags="", group=0, validate="ssn"),
    dict(id="ssn9", label="Social Security number", cat="regulated", token="SSN", pattern=r"(?:SSN|social security(?: number)?)\D{0,12}(\d{9})\b", flags="i", group=1, validate="ssn"),
    dict(id="routing", label="Bank routing number", cat="regulated", token="ROUTING", pattern=r"(?:routing|ABA)\D{0,15}(\d{9})\b", flags="i", group=1, validate="aba"),
    dict(id="account", label="Bank account number", cat="regulated", token="ACCOUNT", pattern=r"(?:account|acct)(?:\s*(?:number|no\.?|#))?\s*[:#]?\s*(\d{6,17})\b", flags="i", group=1, validate="none"),
    dict(id="email", label="Email address", cat="customer", token="EMAIL", pattern=r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b", flags="", group=0, validate="none"),
    dict(id="phone", label="Phone number", cat="customer", token="PHONE", pattern=r"(?:\(\d{3}\)\s?|\b\d{3}[-.\s])\d{3}[-.]\d{4}\b", flags="", group=0, validate="none"),
    dict(id="restricted", label="Restricted label", cat="restricted", token="", pattern=r"\b(?:HR CONFIDENTIAL|ATTORNEY-CLIENT PRIVILEGED)\b", flags="", group=0, validate="none"),
    dict(id="confidential", label="Confidential label", cat="confidential", token="", pattern=r"\b(?:CONFIDENTIAL|INTERNAL ONLY)\b", flags="", group=0, validate="none"),
]
TEST_CARDS = ["4111111111111111", "4242424242424242", "5555555555554444", "378282246310005"]
CATS = [
    dict(id="regulated", label="Card, bank, and ID numbers", short="Card, bank, ID"),
    dict(id="secret", label="Passwords and keys", short="Keys"),
    dict(id="customer", label="Customer personal data", short="Customer data"),
    dict(id="restricted", label="Restricted label", short="Restricted"),
    dict(id="confidential", label="Confidential label", short="Confidential"),
]
# JA-09 tools and what each category means in each (block, redact, allow)
TOOLS = [
    dict(id="T5", name="Public chatbot, personal account", short="Public chatbot", status="Public content only", note="Any consumer AI chatbot used with a personal account. Published content only.",
         policy=dict(regulated="block", secret="block", customer="block", restricted="block", confidential="block")),
    dict(id="T1", name="Company AI assistant", short="Company assistant", status="Approved up to Confidential", note="Enterprise tenant with single sign-on. Prompts aren't used for training.",
         policy=dict(regulated="redact", secret="redact", customer="redact", restricted="block", confidential="allow")),
    dict(id="T2", name="Support Copilot", short="Support Copilot", status="Approved for customer data in support work", note="Built into the support desk. Customer personal data allowed for replies and summaries.",
         policy=dict(regulated="redact", secret="redact", customer="allow", restricted="block", confidential="block")),
    dict(id="T3", name="Code assistant", short="Code assistant", status="Approved up to Confidential", note="Enterprise license on company repositories. Code isn't used for training.",
         policy=dict(regulated="redact", secret="redact", customer="redact", restricted="block", confidential="allow")),
]


def luhn_ok(d):
    s, alt = 0, False
    for ch in reversed(d):
        n = int(ch)
        if alt:
            n *= 2
            if n > 9: n -= 9
        s += n; alt = not alt
    return s % 10 == 0


def luhn_complete(prefix):
    for c in "0123456789":
        if luhn_ok(prefix + c): return prefix + c


def ssn_ok(d):
    a, g, s = int(d[0:3]), int(d[3:5]), int(d[5:9])
    return a != 0 and a != 666 and a < 900 and g != 0 and s != 0


def aba_ok(d):
    n = [int(c) for c in d]
    return (3 * (n[0] + n[3] + n[6]) + 7 * (n[1] + n[4] + n[7]) + (n[2] + n[5] + n[8])) % 10 == 0


def aba_complete(prefix8):
    for c in "0123456789":
        if aba_ok(prefix8 + c): return prefix8 + c


def scan(text):
    found = []
    for det in DETECTORS:
        rx = re.compile(det["pattern"], re.I if "i" in det["flags"] else 0)
        for m in rx.finditer(text):
            g = det["group"]; s, e, v = m.start(g), m.end(g), m.group(g)
            digits = re.sub(r"\D", "", v); kind = det["id"]
            if det["validate"] == "luhn":
                if not (13 <= len(digits) <= 19 and luhn_ok(digits)): continue
                if digits in TEST_CARDS: kind = "testcard"
            elif det["validate"] == "ssn" and not ssn_ok(digits): continue
            elif det["validate"] == "aba" and not aba_ok(digits): continue
            if any(s < f["end"] and e > f["start"] for f in found): continue
            found.append(dict(det=kind, start=s, end=e, value=v, line=text.count("\n", 0, s) + 1))
    found.sort(key=lambda f: f["start"])
    return found


def cat_of(f):
    return "test" if f["det"] == "testcard" else next(d["cat"] for d in DETECTORS if d["id"] == f["det"])


def redact(text, found):
    tokens, count, out, pos = {}, {}, [], 0
    for f in found:
        det = next((d for d in DETECTORS if d["id"] == f["det"]), None)
        if not det or not det["token"]: continue
        key = (det["token"], f["value"])
        if key not in tokens:
            count[det["token"]] = count.get(det["token"], 0) + 1
            tokens[key] = "[%s-%d]" % (det["token"], count[det["token"]])
        out.append(text[pos:f["start"]]); out.append(tokens[key]); pos = f["end"]
    out.append(text[pos:])
    return "".join(out)


def verdict(found, tool):
    acts = {tool["policy"][cat_of(f)] for f in found if cat_of(f) != "test"}
    return "block" if "block" in acts else "redact" if "redact" in acts else "allow"


def near_misses(text, found):
    """Number-like strings the detectors looked at and let go, with the reason."""
    out = []
    taken = lambda s, e: any(s < f["end"] and e > f["start"] for f in found)
    for m in re.finditer(r"\b\d{3}-\d{2}-\d{4}\b", text):
        if not taken(m.start(), m.end()): out.append(dict(value=m.group(0), line=text.count("\n", 0, m.start()) + 1, why="ssn_invalid"))
    for m in re.finditer(r"\b(?:\d[ -]?){12,18}\d\b", text):
        if not taken(m.start(), m.end()): out.append(dict(value=m.group(0), line=text.count("\n", 0, m.start()) + 1, why="luhn_fail"))
    for m in re.finditer(r"\b\d{9}\b", text):
        if not taken(m.start(), m.end()): out.append(dict(value=m.group(0), line=text.count("\n", 0, m.start()) + 1, why="nine_digits"))
    out.sort(key=lambda x: (x["line"], x["value"]))
    return out


# ---------------------------------------------------------------- snippets (all fictional)
SSNS = ["512-44-0193", "287-63-1150", "431-08-7724", "618-27-3391", "145-90-2268", "702-13-5546", "389-56-0817", "256-71-9932", "534-02-6675", "671-39-4408", "208-85-1129", "463-17-8850"]
CARDS = [luhn_complete("453914880343646"), luhn_complete("542523343010910"), luhn_complete("37144963539843")]
fmt16 = lambda d: " ".join(d[i:i + 4] for i in range(0, 16, 4))
fmt15 = lambda d: d[0:4] + " " + d[4:10] + " " + d[10:]
CARD_TXT = [fmt16(CARDS[0]), fmt16(CARDS[1]), fmt15(CARDS[2])]
BAD_CARD = fmt16(CARDS[0][:-1] + str((int(CARDS[0][-1]) + 1) % 10))
ORDERS = ["482913057", "517204986", "390118475", "604377219", "228950613", "731046852", "459380127", "186724390"]


def support_export():
    plans = ["Starter", "Team", "Business", "Enterprise"]
    chans = ["email", "chat", "phone"]
    clean = [
        "Asked about the invoice for order {o}; resent the PDF.", "Password reset link expired; sent a new one.", "Wants to add 5 seats before renewal.",
        "Export to CSV times out on large reports; escalated to tier 2.", "Billing address change; updated in the portal.", "Refund for duplicate charge on order {o} approved.",
        "Asked how to turn on single sign-on; sent the setup guide.", "Dashboard slow in the afternoons; known issue, shared status page.", "Confirmed the renewal date and plan.",
        "Integration with the CRM stopped syncing; reconnected the app.", "Requested a W-9; sent the standard form.", "Shipping delay on order {o}; gave the new date.",
    ]
    subjects = ["Invoice copy", "Login help", "Add seats", "Export timeout", "Address change", "Refund", "SSO setup", "Slow dashboard", "Renewal", "CRM sync", "Tax form", "Shipping"]
    rows, oi = [], 0
    for i in range(1, 31):
        k = (i * 7) % len(clean)
        note = clean[k]
        if "{o}" in note:
            note = note.format(o=ORDERS[oi % len(ORDERS)]); oi += 1
        rows.append((i, subjects[k], note))
    # rows 31-40: customers read out identity and card details; agents typed them into the notes
    tail = [
        ("Identity check", "Verified caller with SSN {s0} before unlocking the account."),
        ("Identity check", "Customer gave SSN {s1} to confirm ownership; account unlocked."),
        ("Payment issue", "Card declined. Agent reproduced with test card 4111 1111 1111 1111; customer's real SSN {s2} and spouse {s3} on file."),
        ("Payment issue", "Customer read out card {c0} exp 09/28 to retry the charge."),
        ("Identity check", "Placeholder 000-00-0000 in the form; customer corrected to {s4}."),
        ("Tax form", "1099 mismatch: SSN {s5} on our record, customer says {s6}."),
        ("Payment issue", "Second card {c1} for the renewal. Order {o} paid."),
        ("Identity check", "Verified with social security number {s7nd}. Card typo {bad} rejected."),
        ("Identity check", "Customer sent SSN {s8} by chat to speed things up; reminded them not to."),
        ("Payment issue", "Amex {c2} for the overage; SSN {s9} added for the credit check. Also {s10} and {s11} for co-signers."),
    ]
    for j, (subj, note) in enumerate(tail):
        note = note.format(s0=SSNS[0], s1=SSNS[1], s2=SSNS[2], s3=SSNS[3], s4=SSNS[4], s5=SSNS[5], s6=SSNS[6], s7nd=SSNS[7].replace("-", ""), s8=SSNS[8],
                           s9=SSNS[9], s10=SSNS[10], s11=SSNS[11], c0=CARD_TXT[0], c1=CARD_TXT[1], c2=CARD_TXT[2], bad=BAD_CARD, o=ORDERS[(oi + j) % len(ORDERS)])
        rows.append((31 + j, subj, note))
    lines = ["ticket,opened,customer_id,plan,channel,subject,notes"]
    for (i, subj, note) in rows:
        lines.append('T-%05d,2026-11-%02d,C-%05d,%s,%s,%s,"%s"' % (48100 + i, 1 + (i % 28), 20400 + i * 13, plans[i % 4], chans[i % 3], subj, note))
    return "\n".join(lines)


def sales_csv():
    people = [("Avery Lin", "Northwind Health"), ("Jordan Patel", "Brightwater Bank"), ("Casey Morgan", "Summit Logistics"), ("Riley Chen", "Harbor Foods"),
              ("Morgan Diaz", "Clearpath Schools"), ("Taylor Brooks", "Redwood Clinics"), ("Jamie Ortiz", "Atlas Freight"), ("Quinn Foster", "Bluebird Retail"),
              ("Drew Kim", "Pinecrest Credit Union"), ("Skyler Reed", "Meridian Labs"), ("Parker Hayes", "Lakeside County"), ("Rowan Ellis", "Orchard Media")]
    stages = ["Discovery", "Proposal", "Negotiation", "Closed won"]
    lines = ["deal,account,contact,email,phone,stage,amount"]
    for i, (name, acct) in enumerate(people):
        first, last = name.lower().split()
        dom = acct.lower().split()[0] + ".example"
        lines.append("D-%04d,%s,%s,%s.%s@%s,(555) %03d-%04d,%s,$%s" % (3100 + i, acct, name, first, last, dom, 200 + i * 7, 1000 + i * 113, stages[i % 4], "{:,}".format(18000 + i * 6500)))
    return "\n".join(lines)


def code_snippet():
    return "\n".join([
        "# deploy_config.py: staging deploy settings",
        "import os",
        "",
        "REGION = \"us-east-1\"",
        "BUCKET = \"acme-staging-artifacts\"",
        "AWS_ACCESS_KEY_ID = \"AKIAEXAMPLEFAKE7Q3ZT\"",
        "aws_secret_access_key = \"wJalrXFAKEexampleKEYnotREAL0000aBcDeFgHi\"",
        "",
        "DB = {",
        "    \"host\": \"staging-db.internal.example\",",
        "    \"user\": \"deploy\",",
        "    \"password\": \"Spr1ng-Deploy-2026\",",
        "}",
        "",
        "def build_number():",
        "    # CI sets BUILD_ID, e.g. 2026120201",
        "    return os.environ.get(\"BUILD_ID\", \"0\")",
    ])


ROUTING = aba_complete("99112233")


def hr_note():
    return "\n".join([
        "HR CONFIDENTIAL",
        "Employee: E-20417 (Customer Support)",
        "Request: change direct deposit, effective the Dec 15 payroll.",
        "New bank: Harborline Credit Union, routing " + ROUTING + ", account number 4400918273.",
        "Salary unchanged at $68,500. Verified by phone with the employee on Dec 1.",
        "Old account to be closed after the first deposit clears.",
    ])


def press_release():
    return "\n".join([
        "FOR IMMEDIATE RELEASE",
        "Raleigh, N.C., December 2, 2026",
        "",
        "Acme Cloud opens a second support center and adds 120 jobs",
        "",
        "Acme Cloud today opened a second customer support center in Raleigh, adding 120 jobs by mid-2027.",
        "The company now serves 3,400 business customers and handled 410,932 support conversations this year.",
        "The new center runs seven days a week and supports English and Spanish.",
        "Press kit and photos: acme-cloud.example/press",
    ])


def contract():
    return "\n".join([
        "CONFIDENTIAL",
        "Master Services Agreement between Acme Cloud and Northwind Health, Section 9: Limitation of Liability",
        "",
        "9.1 Neither party's total liability under this Agreement will exceed the fees paid in the 12 months before the claim.",
        "9.2 Section 9.1 does not apply to breaches of Section 7 (Confidential Information) or to either party's indemnity obligations.",
        "9.3 Service credits under the SLA are Customer's sole remedy for availability failures.",
    ])


SNIPPETS = [
    dict(id="S1", name="Support ticket export", file="support_tickets_nov.csv", kind="csv", text=support_export()),
    dict(id="S2", name="Sales pipeline", file="pipeline_q4.csv", kind="csv", text=sales_csv()),
    dict(id="S3", name="Deploy config", file="deploy_config.py", kind="code", text=code_snippet()),
    dict(id="S4", name="HR note", file="direct_deposit_change.txt", kind="text", text=hr_note()),
    dict(id="S5", name="Press release", file="press_release.txt", kind="text", text=press_release()),
    dict(id="S6", name="Contract clause", file="msa_section9.txt", kind="text", text=contract()),
]

# last 30 days, all fictional: checks per tool and outcome; findings per category
GOV = dict(
    days=30,
    by_tool=[dict(tool="T5", clean=251, redacted=0, stopped=161, switched=97), dict(tool="T1", clean=380, redacted=200, stopped=0, switched=0),
             dict(tool="T2", clean=57, redacted=61, stopped=0, switched=0), dict(tool="T3", clean=95, redacted=79, stopped=0, switched=0)],
    by_cat=dict(customer=512, regulated=141, secret=37, restricted=58, confidential=266),
    requests=[
        dict(id="R1", kind="pattern", title="Detect employee IDs (E- and 5 digits) as internal data", by="sec", why="HR notes carry employee IDs; with the name they identify a person."),
        dict(id="R2", kind="exception", title="Allow unredacted customer emails in the Code assistant for 30 days", by="emp", why="CRM migration scripts need real addresses to test matching."),
    ],
)


def main(out):
    exp = dict(created_by="Aby Rao", snippets={})
    for sn in SNIPPETS:
        f = scan(sn["text"]); red = redact(sn["text"], f); f2 = scan(red)
        cats = {}
        for x in f: cats[cat_of(x)] = cats.get(cat_of(x), 0) + 1
        exp["snippets"][sn["id"]] = dict(
            lines=sn["text"].count("\n") + 1, findings=[[x["det"], x["line"], x["value"]] for x in f], cats=cats,
            verdicts={t["id"]: verdict(f, t) for t in TOOLS}, redacted_lines=red.count("\n") + 1,
            rescan=[[x["det"], x["line"], x["value"]] for x in f2], near=[[x["why"], x["line"], x["value"]] for x in near_misses(sn["text"], f)],
            )
        exp["snippets"][sn["id"]]["redacted_text"] = red
    tot = sum(t["clean"] + t["redacted"] + t["stopped"] for t in GOV["by_tool"])
    exp["gov"] = dict(total=tot, clean=sum(t["clean"] for t in GOV["by_tool"]), clean_pct=R1(100 * sum(t["clean"] for t in GOV["by_tool"]) / tot))
    exp["unit"] = dict(ssn_valid=bool(scan("SSN 512-44-0193")), ssn_000=bool(scan("000-12-3456")), ssn_666=bool(scan("666-12-3456")), ssn_9xx=bool(scan("923-45-6789")),
                       luhn_valid=bool(scan(CARD_TXT[0])), luhn_bad=bool(scan(BAD_CARD)), order=bool(scan("order 482913057")), routing=ROUTING)
    data = dict(created_by="Aby Rao", as_of="2026-12-02", policy="AI Acceptable Use Policy v2.1 (JA-09)", detectors=DETECTORS, test_cards=TEST_CARDS, cats=CATS, tools=TOOLS,
                snippets=SNIPPETS, gov=GOV)
    for name, obj in (("checker", data), ("expected", exp)):
        with open(f"{out}/{name}.json", "w") as fh:
            json.dump(obj, fh, indent=1); fh.write("\n")
    for sid, x in exp["snippets"].items():
        print(sid, "lines", x["lines"], "cats", x["cats"], "verdicts", x["verdicts"], "rescan", len(x["rescan"]), "near", [(n[0], n[1]) for n in x["near"]])
        print("   first finding lines:", sorted({f[1] for f in x["findings"]})[:12])
    print("gov", exp["gov"], "unit", exp["unit"])


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "data")
