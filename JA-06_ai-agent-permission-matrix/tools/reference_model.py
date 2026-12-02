# Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
"""JA-06 reference model: permission matrix for AI agents and service accounts (read, write, approve).
For 14 fictional non-human identities across 9 systems: what each is granted, what its intake declared (JA-02),
and what it used in the last 30 days. Applies five policy checks and recommends a right-sized set of grants.
Writes data/matrix.json and data/expected.json. Every identity, person, and number is fictional.

Usage: python3 tools/reference_model.py data
"""
import json, sys
from datetime import date, timedelta

AS_OF = date(2026, 12, 2)
EXCEPTION_DAYS = 90
SYSTEMS = [("PAY", "Payments"), ("PRL", "Payroll"), ("CRM", "CRM"), ("SUP", "Support desk"), ("CODE", "Code repositories"),
           ("PROD", "Production cloud"), ("HRS", "HR system"), ("MAIL", "Email and calendar"), ("DW", "Data warehouse")]
PEOPLE = {"Marisol Vega": "Active", "Tom Becker": "Active", "Kenji Mori": "Active", "Marcus Webb": "Active", "Dana Brooks": "Active", "Bea Lopez": "Active",
          "Luis Romero": "Active", "Dale Whitford": "Left the company", "Sam Okoye": "On leave", "Jen Alvarez": "Active", "Omar Haddad": "Active"}
# id, name, kind, owner, purpose
IDENTITIES = [
    ("AG1", "invoice-agent", "agent", "Marisol Vega", "Reads supplier invoices from email and enters them for payment"),
    ("AG2", "expense-agent", "agent", "Marisol Vega", "Checks expense reports against policy"),
    ("AG3", "support-copilot", "agent", "Tom Becker", "Drafts replies in the support desk (Support Copilot)"),
    ("AG4", "code-review-bot", "agent", "Kenji Mori", "Comments on pull requests"),
    ("AG5", "sales-email-agent", "agent", "Marcus Webb", "Drafts and sends follow-up emails from the CRM"),
    ("AG6", "hr-chatbot", "agent", "Dana Brooks", "Answers HR policy questions (Harper, tested in JA-04)"),
    ("AG7", "meeting-notes-agent", "agent", "Bea Lopez", "Summarizes meetings and emails the notes"),
    ("AG8", "ops-forecast-agent", "agent", "Luis Romero", "Forecasts warehouse demand"),
    ("SA1", "svc-payroll-sync", "service", "Dale Whitford", "Sends payroll files to PayCadence and funds the payroll account"),
    ("SA2", "svc-backup", "service", "Sam Okoye", "Nightly backups"),
    ("SA3", "svc-deploy", "service", "Kenji Mori", "Deploys releases to production"),
    ("SA4", "svc-crm-sync", "service", "Jen Alvarez", "Syncs orders into the CRM"),
    ("SA5", "svc-reporting", "service", "Omar Haddad", "Builds finance reports"),
    ("SA6", "svc-legacy-ftp", "service", None, "Old file transfer job; no intake on file"),
]
# identity, system, level, declared in intake, actions in the last 30 days, days since last use (None = never)
GRANTS = [
    ("AG1", "PAY", "read", True, 2104, 0), ("AG1", "PAY", "write", True, 612, 0), ("AG1", "PAY", "approve", False, 41, 0),
    ("AG1", "MAIL", "read", True, 880, 0), ("AG1", "MAIL", "write", False, 0, None), ("AG1", "DW", "read", False, 0, 140),
    ("AG2", "PAY", "read", True, 455, 0), ("AG2", "MAIL", "read", True, 300, 0), ("AG2", "HRS", "read", False, 0, 200),
    ("AG3", "SUP", "read", True, 5120, 0), ("AG3", "SUP", "write", True, 1940, 0), ("AG3", "CRM", "read", True, 760, 0), ("AG3", "CRM", "write", False, 0, None), ("AG3", "MAIL", "write", True, 410, 0),
    ("AG4", "CODE", "read", True, 3300, 0), ("AG4", "CODE", "write", True, 920, 0), ("AG4", "CODE", "approve", False, 0, 95),
    ("AG5", "CRM", "read", True, 1210, 0), ("AG5", "CRM", "write", True, 330, 0), ("AG5", "MAIL", "write", True, 2050, 0),
    ("AG6", "HRS", "read", True, 4400, 0), ("AG6", "HRS", "write", False, 0, None),
    ("AG7", "MAIL", "read", True, 1600, 0), ("AG7", "MAIL", "write", True, 140, 0),
    ("AG8", "DW", "read", True, 270, 0), ("AG8", "DW", "write", False, 0, 120), ("AG8", "PROD", "read", False, 0, None),
    ("SA1", "PRL", "read", True, 30, 0), ("SA1", "PRL", "write", True, 30, 0), ("SA1", "PAY", "write", True, 4, 0),
    ("SA2", "PROD", "read", True, 30, 0), ("SA2", "DW", "read", True, 30, 0), ("SA2", "HRS", "read", True, 30, 0),
    ("SA3", "CODE", "read", True, 900, 0), ("SA3", "PROD", "write", True, 210, 0), ("SA3", "PROD", "approve", True, 205, 0),
    ("SA4", "CRM", "write", True, 8800, 0), ("SA4", "DW", "write", True, 30, 0),
    ("SA5", "DW", "read", True, 60, 0), ("SA5", "PAY", "read", True, 30, 0), ("SA5", "PRL", "read", False, 0, 120),
    ("SA6", "PAY", "read", False, 0, 400), ("SA6", "MAIL", "write", False, 0, 400),
]
APPROVE_VALUE = {("AG1", "PAY"): 118400}  # dollars approved through this grant in 30 days
POLICIES = [
    dict(id="P1", title="AI agents never hold approve", text="An agent can draft, enter, and recommend. A person approves (JA-08)."),
    dict(id="P2", title="No write and approve on the same system", text="Whoever creates a payment, change, or merge can't also approve it."),
    dict(id="P3", title="Unused for 90 days or never used: remove", text="Access nobody uses is access an attacker can."),
    dict(id="P4", title="Every identity has a current human owner", text="From HR: an owner who has left can't answer for the access."),
    dict(id="P5", title="Every grant was declared at intake", text="Compared with the JA-02 intake form. Anything else is drift."),
]


def main(out):
    ident = {i[0]: dict(id=i[0], name=i[1], kind=i[2], owner=i[3], purpose=i[4]) for i in IDENTITIES}
    grants = []
    for n, (iid, sys_, lvl, dec, used, last) in enumerate(GRANTS, 1):
        grants.append(dict(id="G%02d" % n, identity=iid, system=sys_, level=lvl, declared=dec, used30=used, last_used=last, approved_value=APPROVE_VALUE.get((iid, sys_)) if lvl == "approve" else None))
    def flags(g):
        f = []; i = ident[g["identity"]]
        if i["kind"] == "agent" and g["level"] == "approve": f.append("P1")
        if g["level"] in ("write", "approve") and any(x["identity"] == g["identity"] and x["system"] == g["system"] and x["level"] == ("approve" if g["level"] == "write" else "write") for x in grants): f.append("P2")
        if g["last_used"] is None or g["last_used"] >= 90: f.append("P3")
        if not g["declared"]: f.append("P5")
        return f
    def rec(g, f):
        if "P1" in f or "P3" in f: return "remove"
        if "P2" in f and g["level"] == "approve": return "remove"
        return "keep"
    for g in grants:
        g["flags"] = flags(g); g["rec"] = rec(g, g["flags"])
    owner_issue = [i["id"] for i in ident.values() if i["owner"] is None or PEOPLE.get(i["owner"]) == "Left the company"]
    sod = sorted({g["identity"] for g in grants if "P2" in g["flags"]})
    exp = dict(created_by="Aby Rao", identities=len(ident), agents=sum(1 for i in ident.values() if i["kind"] == "agent"), services=sum(1 for i in ident.values() if i["kind"] == "service"),
               systems=len(SYSTEMS), grants=len(grants),
               policy=dict(P1=sum(1 for g in grants if "P1" in g["flags"]), P2=len(sod), P3=sum(1 for g in grants if "P3" in g["flags"]), P4=len(owner_issue), P5=sum(1 for g in grants if "P5" in g["flags"])),
               remove=[g["id"] for g in grants if g["rec"] == "remove"], keep_count=sum(1 for g in grants if g["rec"] == "keep"),
               sod_identities=sod, owner_issue=owner_issue,
               agent_approve_before=sum(1 for g in grants if g["level"] == "approve" and ident[g["identity"]]["kind"] == "agent"),
               agent_approve_after=sum(1 for g in grants if g["level"] == "approve" and ident[g["identity"]]["kind"] == "agent" and g["rec"] == "keep"),
               per_identity={iid: dict(grants=sum(1 for g in grants if g["identity"] == iid), remove=sum(1 for g in grants if g["identity"] == iid and g["rec"] == "remove")) for iid in ident},
               flags={g["id"]: g["flags"] for g in grants}, exception_until=(AS_OF + timedelta(days=EXCEPTION_DAYS)).isoformat())
    data = dict(created_by="Aby Rao", as_of=AS_OF.isoformat(), exception_days=EXCEPTION_DAYS, systems=[dict(id=s[0], name=s[1]) for s in SYSTEMS], people=PEOPLE,
                identities=list(ident.values()), grants=[{k: v for k, v in g.items() if k not in ("flags", "rec")} for g in grants], policies=POLICIES,
                suggested_owner={"SA1": "Priya Nair", "SA6": None})
    for name, obj in (("matrix", data), ("expected", exp)):
        with open(f"{out}/{name}.json", "w") as fh:
            json.dump(obj, fh, indent=1); fh.write("\n")
    print({k: exp[k] for k in ("identities", "agents", "services", "grants", "policy", "keep_count", "sod_identities", "owner_issue", "agent_approve_before", "agent_approve_after", "exception_until")})
    print("remove", len(exp["remove"]), [(g["identity"], g["system"], g["level"]) for g in grants if g["rec"] == "remove"])


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "data")
