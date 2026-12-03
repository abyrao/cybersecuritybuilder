# Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
"""OC-07 reference model: policy-to-NIST CSF 2.0 control mapper.
Maps 9 fictional company policies (statement by statement) to the 22 categories of NIST CSF 2.0, scores coverage
per category, flags stale policies and statements that map to nothing. The category IDs and names are NIST's;
every policy, statement, owner, and date is fictional. Mapping suggestions stand in for a simulated AI.
Writes data/mapper.json and data/expected.json.

Usage: python3 tools/reference_model.py data
"""
import json, sys
from datetime import date

AS_OF = date(2026, 12, 2)
STALE_MONTHS = 24
FUNCTIONS = [("GV", "Govern"), ("ID", "Identify"), ("PR", "Protect"), ("DE", "Detect"), ("RS", "Respond"), ("RC", "Recover")]
CATEGORIES = [
    ("GV.OC", "Organizational Context"), ("GV.RM", "Risk Management Strategy"), ("GV.RR", "Roles, Responsibilities, and Authorities"), ("GV.PO", "Policy"),
    ("GV.OV", "Oversight"), ("GV.SC", "Cybersecurity Supply Chain Risk Management"),
    ("ID.AM", "Asset Management"), ("ID.RA", "Risk Assessment"), ("ID.IM", "Improvement"),
    ("PR.AA", "Identity Management, Authentication, and Access Control"), ("PR.AT", "Awareness and Training"), ("PR.DS", "Data Security"),
    ("PR.PS", "Platform Security"), ("PR.IR", "Technology Infrastructure Resilience"),
    ("DE.CM", "Continuous Monitoring"), ("DE.AE", "Adverse Event Analysis"),
    ("RS.MA", "Incident Management"), ("RS.AN", "Incident Analysis"), ("RS.CO", "Incident Response Reporting and Communication"), ("RS.MI", "Incident Mitigation"),
    ("RC.RP", "Incident Recovery Plan Execution"), ("RC.CO", "Incident Recovery Communication"),
]
POLICIES = [
    ("POL-01", "Information Security Policy", "Dev Mehta", "2026-03-15"),
    ("POL-02", "Access Control Policy", "Chris Yoon", "2023-05-02"),
    ("POL-03", "Asset Management Policy", "Marcus Lee", "2025-09-10"),
    ("POL-04", "Incident Response Policy", "Nadia Cole", "2024-02-20"),
    ("POL-05", "Vendor Risk Policy", "Elena Park", "2025-11-04"),
    ("POL-06", "Data Classification and Handling Policy", "Grace Kim", "2025-06-18"),
    ("POL-07", "Change Management Policy", "Kenji Mori", "2026-01-12"),
    ("POL-08", "Backup and Recovery Policy", "Marcus Lee", "2022-10-03"),
    ("POL-09", "AI Acceptable Use Policy v2.1", "Morgan Hale", "2026-09-01"),
]
H, M, L = "high", "medium", "low"
# policy, statement, suggested mappings [(category, confidence)] from the simulated AI
STATEMENTS = [
    ("POL-01", "The CISO must report security risk to the board audit committee every quarter.", [("GV.OV", H), ("GV.RR", M)]),
    ("POL-01", "Security risks must be recorded in the risk register with an owner and a treatment.", [("ID.RA", H), ("GV.RM", M)]),
    ("POL-01", "Risk appetite must be approved by the executive team each year.", [("GV.RM", H)]),
    ("POL-01", "Every policy must have a named owner and be reviewed at least every two years.", [("GV.PO", H)]),
    ("POL-01", "Roles with security duties must be written into job descriptions.", [("GV.RR", H)]),
    ("POL-01", "Security priorities should reflect the company's mission and legal obligations.", [("GV.OC", M)]),
    ("POL-02", "Access must be granted on least privilege and approved by the system owner.", [("PR.AA", H)]),
    ("POL-02", "Multi-factor authentication must be used for remote and privileged access.", [("PR.AA", H)]),
    ("POL-02", "Access must be removed within one business day of termination.", [("PR.AA", H)]),
    ("POL-02", "Privileged access must be reviewed every quarter.", [("PR.AA", H), ("GV.OV", L)]),
    ("POL-02", "Shared accounts should not be used.", [("PR.AA", M)]),
    ("POL-02", "Passwords must be changed every 60 days.", [("PR.AA", M)]),
    ("POL-03", "All hardware and software assets must be recorded in the CMDB with an owner.", [("ID.AM", H)]),
    ("POL-03", "Assets must be classified by business criticality.", [("ID.AM", H), ("ID.RA", M)]),
    ("POL-03", "Data flows for systems holding Restricted data must be documented.", [("ID.AM", H), ("PR.DS", L)]),
    ("POL-03", "Unsupported software must be removed or isolated.", [("PR.PS", H)]),
    ("POL-03", "Fax machines must be kept in locked rooms.", []),
    ("POL-04", "Security incidents must be reported to the security operations center within one hour.", [("RS.MA", H), ("RS.CO", M)]),
    ("POL-04", "The incident commander must classify severity and lead the response.", [("RS.MA", H), ("RS.AN", M)]),
    ("POL-04", "Incidents must be contained before systems are restored.", [("RS.MI", H)]),
    ("POL-04", "Evidence should be preserved for investigation.", [("RS.AN", M)]),
    ("POL-04", "Regulators and customers must be notified as the law requires.", [("RS.CO", H)]),
    ("POL-04", "Security alerts must be monitored around the clock.", [("DE.CM", H)]),
    ("POL-05", "New suppliers that handle company data must complete security due diligence before contract.", [("GV.SC", H)]),
    ("POL-05", "Supplier SOC 2 reports should be reviewed each year.", [("GV.SC", M)]),
    ("POL-05", "Contracts should include breach notification terms.", [("GV.SC", L), ("RS.CO", L)]),
    ("POL-05", "Supplier invoices must be approved by two people.", []),
    ("POL-06", "Data must be classified as Public, Internal, Confidential, or Restricted.", [("PR.DS", H), ("ID.AM", M)]),
    ("POL-06", "Restricted data must be encrypted at rest and in transit.", [("PR.DS", H)]),
    ("POL-06", "Restricted data must not be emailed outside the company unencrypted.", [("PR.DS", H)]),
    ("POL-06", "Records must be kept for the retention period and then destroyed.", [("PR.DS", M)]),
    ("POL-06", "Printed confidential documents should be shredded.", [("PR.DS", L)]),
    ("POL-07", "Production changes must be approved before deployment.", [("PR.PS", H)]),
    ("POL-07", "Emergency changes must be reviewed within two business days.", [("PR.PS", H), ("GV.OV", L)]),
    ("POL-07", "Systems must be built from hardened, approved configurations.", [("PR.PS", H)]),
    ("POL-07", "Security patches must be applied within the vulnerability SLA.", [("PR.PS", H), ("ID.RA", M)]),
    ("POL-07", "System logs must be kept for one year.", [("PR.PS", M), ("DE.CM", M)]),
    ("POL-08", "Backups of critical systems must run daily.", [("PR.DS", H)]),
    ("POL-08", "Backups must be stored offsite.", [("PR.DS", H), ("PR.IR", M)]),
    ("POL-08", "Backup tapes must be rotated weekly.", [("PR.DS", M)]),
    ("POL-08", "Restores should be attempted when data is lost.", [("RC.RP", L)]),
    ("POL-08", "Critical systems must have redundant power and network.", [("PR.IR", H)]),
    ("POL-09", "Only AI tools on the approved list may be used for company work.", [("PR.PS", M), ("GV.PO", M)]),
    ("POL-09", "Restricted data must never be pasted into any AI tool.", [("PR.DS", H)]),
    ("POL-09", "AI-generated output must be reviewed by a person before it's sent to a customer.", [("GV.RR", M)]),
    ("POL-09", "Employees must complete AI acceptable-use training each year.", [("PR.AT", H)]),
    ("POL-09", "New AI vendors must go through the AI vendor intake.", [("GV.SC", H)]),
    ("POL-09", "Suspected misuse of AI tools must be reported to security.", [("RS.MA", M)]),
    ("POL-09", "Staff must report suspected AI-enabled phishing or deepfakes.", [("DE.AE", L)]),
]


def months_between(a, b):
    return (b.year - a.year) * 12 + b.month - a.month - (1 if b.day < a.day else 0)


def modal(text):
    return "must" if " must " in " " + text + " " else "should"


def coverage(stmts, decisions):
    """decisions: {statement_id|category: 'accepted'|'rejected'}. high and medium count unless rejected; low counts only if accepted."""
    cov = {}
    for cid, _ in CATEGORIES:
        hits = []
        for s in stmts:
            for (c, conf) in s["maps"]:
                if c != cid: continue
                d = decisions.get(s["id"] + "|" + c)
                if d == "rejected": continue
                if conf == L and d != "accepted": continue
                hits.append(s)
        level = "full" if len(hits) >= 2 and any(s["modal"] == "must" for s in hits) else "partial" if hits else "none"
        cov[cid] = dict(level=level, statements=[s["id"] for s in hits], policies=sorted({s["policy"] for s in hits}))
    return cov


def main(out):
    stmts = []
    for n, (pid, text, maps) in enumerate(STATEMENTS, 1):
        stmts.append(dict(id="S%02d" % n, policy=pid, text=text, modal=modal(text), maps=[[c, conf] for c, conf in maps]))
    pols = [dict(id=p[0], name=p[1], owner=p[2], reviewed=p[3], months=months_between(date.fromisoformat(p[3]), AS_OF)) for p in POLICIES]
    base = coverage(stmts, {})
    lows = [s["id"] + "|" + c for s in stmts for (c, conf) in s["maps"] if conf == L]
    all_acc = coverage(stmts, {k: "accepted" for k in lows})
    count = lambda cov, lvl: sum(1 for v in cov.values() if v["level"] == lvl)
    by_fn = {f: dict(full=sum(1 for c, _ in CATEGORIES if c.startswith(f) and base[c]["level"] == "full"), total=sum(1 for c, _ in CATEGORIES if c.startswith(f))) for f, _ in FUNCTIONS}
    exp = dict(created_by="Aby Rao", statements=len(stmts), policies=len(pols), categories=len(CATEGORIES),
               base={k: v["level"] for k, v in base.items()}, base_counts=dict(full=count(base, "full"), partial=count(base, "partial"), none=count(base, "none")),
               all_low_accepted_counts=dict(full=count(all_acc, "full"), partial=count(all_acc, "partial"), none=count(all_acc, "none")),
               low_suggestions=lows, orphans=[s["id"] for s in stmts if not s["maps"]],
               stale=[p["id"] for p in pols if p["months"] >= STALE_MONTHS], months={p["id"]: p["months"] for p in pols}, by_function=by_fn,
               per_policy={p["id"]: sorted({c for s in stmts if s["policy"] == p["id"] for (c, conf) in s["maps"] if conf != L}) for p in pols})
    data = dict(created_by="Aby Rao", as_of=AS_OF.isoformat(), stale_months=STALE_MONTHS, framework="NIST Cybersecurity Framework 2.0 (categories)",
                functions=[dict(id=f, name=n) for f, n in FUNCTIONS], categories=[dict(id=c, name=n) for c, n in CATEGORIES], policies=pols, statements=stmts)
    for name, obj in (("mapper", data), ("expected", exp)):
        with open(f"{out}/{name}.json", "w") as fh:
            json.dump(obj, fh, indent=1); fh.write("\n")
    print("base", exp["base_counts"], "all low accepted", exp["all_low_accepted_counts"])
    print("none:", [k for k, v in base.items() if v["level"] == "none"]); print("partial:", [k for k, v in base.items() if v["level"] == "partial"])
    print("lows", lows, "orphans", exp["orphans"], "stale", exp["stale"], exp["months"])
    print("by fn", by_fn)
    print({k: len(v) for k, v in exp["per_policy"].items()})


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "data")
