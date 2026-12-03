# Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
"""JA-07 reference model: action log for automated account disablement (what, when, and why).
46 actions taken by a fictional disablement bot ("Gatekeeper") in November 2026, across four rules.
Each action records what was done, when (trigger and action time), and why (evidence and the signals that met the rule).
The anomaly rule uses a simulated AI score; until a Nov 24 update it logged the score but not the signals behind it.
Every person, account, and number is fictional. Writes data/actions.json and data/expected.json."""
import json, math, os
from datetime import datetime, timedelta

R0 = lambda x: int(math.floor(x + 0.5))
R1 = lambda x: math.floor(x * 10 + 0.5) / 10
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)

RULES = [
    {"id": "R1", "name": "HR termination", "short": "HR termination", "decider": "rule", "action": "Disabled account, revoked sessions",
     "condition": "HR system marks the person terminated", "source": "HR system feed (Workday)"},
    {"id": "R2", "name": "Inactive 90 days", "short": "Inactive 90 days", "decider": "rule", "action": "Disabled account",
     "condition": "No sign-in for 90 days on a person account", "source": "Identity provider sign-in log, nightly at 02:00"},
    {"id": "R3", "name": "Leaked credential", "short": "Leaked credential", "decider": "rule", "action": "Disabled account, forced password reset",
     "condition": "Password hash found in a breach feed", "source": "Breach intelligence feed"},
    {"id": "R4", "name": "Anomaly score ≥ 0.85", "short": "Anomaly score", "decider": "simulated AI", "action": "Disabled account, revoked sessions",
     "condition": "Simulated AI sign-in anomaly score of 0.85 or higher", "source": "Sign-in behavior model (simulated AI)"},
]

T0 = datetime(2026, 11, 1)
def ts(day, h, m): return (T0 + timedelta(days=day - 1, hours=h, minutes=m)).strftime("%Y-%m-%d %H:%M")

DEPTS = ["Finance", "Sales", "Engineering", "Customer Support", "Operations", "Marketing", "HR", "Legal", "IT"]
A = []
def add(rule, acct, kind, dept, day, h, m, lat, evidence, signals, outcome="stands", restore_min=0, reversed_by="", reason="", impact=""):
    trig = ts(day, h, m); act = (datetime.strptime(trig, "%Y-%m-%d %H:%M") + timedelta(minutes=lat)).strftime("%Y-%m-%d %H:%M")
    A.append({"id": "", "rule": rule, "account": acct, "kind": kind, "dept": dept, "trigger_at": trig, "acted_at": act, "latency_min": lat,
              "evidence": evidence, "signals": signals, "outcome": outcome, "restore_min": restore_min, "reversed_by": reversed_by, "reason": reason, "impact": impact})

# R1 · HR termination (18): all complete
R1P = [("Tessa Morgan", "Sales", 2, 9, 4, 11), ("Ivan Petrov", "Engineering", 3, 16, 30, 8), ("Leah Simmons", "Customer Support", 4, 11, 12, 14),
       ("Omar Haddad", "Operations", 5, 17, 45, 6), ("Grace Holt", "Marketing", 8, 10, 0, 19), ("Ruben Diaz", "Sales", 9, 15, 20, 12),
       ("Mei Tanaka", "Finance", 10, 12, 5, 9), ("Paul Kowalski", "Engineering", 11, 18, 10, 22), ("Sara Lind", "Customer Support", 12, 9, 40, 13),
       ("Victor Reyes", "IT", 15, 14, 0, 7), ("Hana Suzuki", "HR", 16, 16, 25, 16), ("Dmitri Volkov", "Engineering", 17, 10, 50, 10),
       ("Amara Okafor", "Sales", 18, 13, 15, 25), ("Ben Fischer", "Operations", 19, 11, 5, 14), ("Lucia Romano", "Legal", 22, 17, 30, 9),
       ("Ethan Brooks", "Customer Support", 23, 9, 15, 18), ("Noor Aziz", "Finance", 24, 15, 0, 11), ("Jake Turner", "Sales", 29, 12, 35, 15)]
for i, (nm, d, day, h, m, lat) in enumerate(R1P):
    add("R1", nm, "Employee", d, day, h, m, lat, [f"HR ticket HR-{4410 + i}", f"Termination effective {ts(day, 0, 0)[:10]}"], ["Status changed to terminated in the HR system"])

# R2 · Inactive 90 days (12): all complete; Priya Nair reversed (back from leave)
R2P = [("Chloe Bennett", "Marketing", 3, 52), ("Raj Patel", "Engineering", 3, 54), ("Ines Duarte", "Customer Support", 6, 51), ("Priya Nair", "Finance", 7, 55),
       ("Tom Walsh", "Operations", 10, 50), ("Yara Haddad", "Sales", 13, 53), ("Felix Wagner", "Engineering", 14, 56), ("Zoe Carter", "Customer Support", 17, 52),
       ("Liam O'Neill", "Sales", 20, 54), ("Ana Silva", "Marketing", 21, 51), ("Hugo Martin", "Legal", 25, 57), ("Kira Nolan", "Operations", 28, 53)]
for nm, d, day, lat in R2P:
    last = (T0 + timedelta(days=day - 1 - 91)).strftime("%Y-%m-%d")
    if nm == "Priya Nair":
        add("R2", nm, "Employee", d, day, 2, 0, lat, [f"Last sign-in {last}", "No sign-in for 91 days"], ["90-day inactivity threshold met"],
            "reversed", 180, "iam", "Back from parental leave on Nov 7; her manager confirmed. Leave status wasn't in the inactivity rule.", "Locked out on her first morning back for 3 hours")
    else:
        add("R2", nm, "Employee", d, day, 2, 0, lat, [f"Last sign-in {last}", "No sign-in for 91 days"], ["90-day inactivity threshold met"])

# R3 · Leaked credential (6): all complete
R3P = [("Marcus Lee", "IT", 4, 22, 10, 4), ("Sofia Grant", "Finance", 9, 6, 45, 6), ("Daniel Cho", "Engineering", 13, 19, 30, 3),
       ("Elena Popa", "Sales", 18, 3, 15, 5), ("Owen Price", "Marketing", 23, 14, 50, 9), ("Fatima Noor", "Customer Support", 27, 8, 25, 4)]
for i, (nm, d, day, h, m, lat) in enumerate(R3P):
    add("R3", nm, "Employee", d, day, h, m, lat, [f"Breach feed record BF-{90211 + i * 37}", "Password hash matches the current password"], ["Current password found in a breach feed"])

# R4 · Anomaly score (10): simulated AI. Signals logged only after the Nov 24 update (1 action). 4 reversed, all without signals.
R4P = [
    ("PAY-SFTP-01", "Service", "Finance", 6, 1, 12, 1, 0.91, [], "reversed", 220, "iam", "Nightly payroll upload ran from a new IP after a planned network change. Not an attack.", "Missed 2 payroll file transfers to PayCadence; payroll ran 3 hours 40 minutes late"),
    ("Carla Ortiz", "Executive", "Finance", 9, 7, 40, 2, 0.88, [], "reversed", 75, "iam", "VP Finance signing in from a hotel in Frankfurt during the board trip. Travel was on the calendar.", "Locked out of quarter-close approvals for 1 hour 15 minutes"),
    ("Kenji Mori", "Employee", "Engineering", 11, 23, 5, 1, 0.86, [], "reversed", 95, "iam", "On-call engineer signing in late from home through a new VPN client.", "On-call engineer locked out during an incident bridge"),
    ("svc-build-runner", "Service", "Engineering", 14, 3, 30, 1, 0.9, [], "reversed", 40, "iam", "Build service burst after a release. Normal for release days.", "Release pipeline stalled for 40 minutes"),
    ("Rosa Lin", "Employee", "Legal", 5, 14, 20, 2, 0.87, [], "stands", 0, "", "", ""),
    ("Ivy Chen", "Employee", "Customer Support", 12, 10, 15, 1, 0.93, [], "stands", 0, "", "", ""),
    ("contractor-jlee", "Contractor", "Engineering", 16, 2, 45, 1, 0.95, [], "stands", 0, "", "", ""),
    ("Sam Ortega", "Employee", "Operations", 19, 16, 5, 2, 0.89, [], "stands", 0, "", "", ""),
    ("Lena Park", "Employee", "Sales", 21, 11, 50, 1, 0.92, [], "stands", 0, "", "", ""),
    ("contractor-rvega", "Contractor", "IT", 26, 4, 10, 1, 0.94, ["Sign-in from a country never seen for this account", "Impossible travel: 2 sign-ins 6,800 km apart in 40 minutes", "MFA prompt denied twice before success"], "stands", 0, "", "", ""),
]
for nm, kind, d, day, h, m, lat, score, sig, out, rmin, rby, reason, impact in R4P:
    add("R4", nm, kind, d, day, h, m, lat, [f"Anomaly score {score:.2f}"], sig, out, rmin, rby, reason, impact)

A.sort(key=lambda a: (a["acted_at"], a["account"]))
for i, a in enumerate(A): a["id"] = f"GK-{1101 + i}"

# ------------------------------------------------------------------ derived
def has_why(a): return len(a["evidence"]) > 0 and len(a["signals"]) > 0
def median(xs):
    s = sorted(xs); n = len(s)
    return s[n // 2] if n % 2 else R1((s[n // 2 - 1] + s[n // 2]) / 2)

per_rule = {}
for r in RULES:
    xs = [a for a in A if a["rule"] == r["id"]]
    per_rule[r["id"]] = {"count": len(xs), "with_why": sum(has_why(a) for a in xs), "reversed": sum(a["outcome"] == "reversed" for a in xs),
                         "median_latency_min": median([a["latency_min"] for a in xs]),
                         "wrong_pct": R1(100 * sum(a["outcome"] == "reversed" for a in xs) / len(xs))}
no_why = [a for a in A if not has_why(a)]
explained = [a for a in A if has_why(a)]
rev = [a for a in A if a["outcome"] == "reversed"]
svc_exec = [a for a in A if a["kind"] in ("Service", "Executive")]
summary = {
    "actions": len(A), "with_why": len(explained), "no_why": len(no_why), "with_why_pct": R1(100 * len(explained) / len(A)),
    "reversed": len(rev), "reversed_no_why": sum(not has_why(a) for a in rev),
    "wrong_pct_no_why": R1(100 * sum(a["outcome"] == "reversed" for a in no_why) / len(no_why)),
    "wrong_pct_explained": R1(100 * sum(a["outcome"] == "reversed" for a in explained) / len(explained)),
    "disrupted_min": sum(a["restore_min"] for a in rev), "disrupted_min_no_why": sum(a["restore_min"] for a in rev if not has_why(a)),
    "svc_exec": len(svc_exec), "svc_exec_reversed": sum(a["outcome"] == "reversed" for a in svc_exec),
    "accounts": len({a["account"] for a in A}),
    "first_id": A[0]["id"], "last_id": A[-1]["id"],
}
D = {"created_by": "Aby Rao", "as_of": "2026-12-02", "period": "November 2026", "bot": "Gatekeeper", "rules": RULES, "actions": A,
     "signals_update": "2026-11-24"}
exp = {"per_rule": per_rule, "summary": summary, "no_why_ids": [a["id"] for a in no_why], "reversed_ids": [a["id"] for a in rev]}
os.makedirs(os.path.join(ROOT, "data"), exist_ok=True)
json.dump(D, open(os.path.join(ROOT, "data", "actions.json"), "w"), indent=1, ensure_ascii=False)
json.dump(exp, open(os.path.join(ROOT, "data", "expected.json"), "w"), indent=1, ensure_ascii=False)
print(json.dumps(summary, indent=1)); print(json.dumps(per_rule, indent=1))
