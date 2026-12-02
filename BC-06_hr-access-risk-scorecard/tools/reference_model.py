# Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
"""BC-06 reference model: HR access risk scorecard by department, as of Dec 2, 2026.
4,200 fictional employees in 9 departments (the company from JA-01 and BC-09). Combines HR departures and transfers
with identity data (OC-05's orphaned account finder) into a score and grade per department.
Writes data/scorecard.json and data/expected.json. Everything is fictional; accounts carry IDs, never names.

Usage: python3 tools/reference_model.py data
"""
import json, math, sys

R0 = lambda x: int(math.floor(x + 0.5))
R1 = lambda x: math.floor(x * 10 + 0.5) / 10

TIERS = [("admin", "Domain or system admin", 10), ("approver", "Payment approver", 8), ("prod", "Production access", 6), ("exec", "Executive", 4), ("standard", "Standard", 1)]
TW = {t[0]: t[2] for t in TIERS}
# id, name, headcount, leader, title, departures (90 days), late entries (terminations entered after the last day),
# median days from departure to disable, privileged holders, privileged unreviewed > 90 days, movers who kept old access
DEPTS = [
    ("FIN", "Finance", 380, "Carla Ortiz", "VP Finance", 9, 2, 2, 31, 4, 1),
    ("HR", "HR", 160, "Dana Brooks", "Chief People Officer", 4, 0, 0, 12, 1, 0),
    ("SAL", "Sales", 720, "Marcus Webb", "VP Sales", 41, 19, 9, 6, 0, 3),
    ("MKT", "Marketing", 260, "Nina Patel", "VP Marketing", 8, 2, 3, 5, 2, 1),
    ("ENG", "Engineering", 1100, "Ana Ruiz", "VP Engineering", 22, 9, 4, 186, 41, 6),
    ("SUP", "Customer Support", 940, "Tom Becker", "VP Customer Support", 47, 23, 11, 18, 3, 4),
    ("LEG", "Legal", 60, "Grace Kim", "General Counsel", 1, 0, 0, 4, 0, 0),
    ("OPS", "Operations", 520, "Luis Romero", "VP Operations", 14, 5, 6, 24, 6, 2),
    ("EXE", "Executive", 60, "Jamie Lin", "Chief of Staff", 2, 1, 14, 12, 5, 0),
]
# departed users whose accounts are still active today: (tier, days since last day, system)
DEPARTED_ACTIVE = {
    "FIN": [("approver", 34, "Payments portal"), ("standard", 12, "Email and SSO")],
    "SAL": [("standard", d, "CRM") for d in (3, 5, 6, 9, 11, 14, 17, 21, 26, 30, 37, 44, 51, 58)],
    "MKT": [("standard", d, "Email and SSO") for d in (4, 15, 29)],
    "ENG": [("admin", 61, "Directory (domain admin)"), ("prod", 19, "Production cloud console"), ("standard", 8, "Code repository")],
    "SUP": [("standard", d, "Support desk") for d in (2, 4, 7, 10, 12, 16, 20, 33, 47)],
    "OPS": [("admin", 27, "Warehouse system admin"), ("standard", 6, "Email and SSO"), ("standard", 13, "Email and SSO"), ("standard", 22, "Email and SSO")],
    "EXE": [("exec", 44, "Email, SSO, and board portal")],
}
WEIGHTS = dict(departed_points=2, unreviewed_pct=0.3, movers=1.5, median_days=1)
GRADES = [("A", 90), ("B", 75), ("C", 60), ("D", 50), ("F", 0)]


def main(out):
    depts, accounts, n = [], [], 0
    for (did, name, hc, leader, title, dep, late, med, priv, unrev, movers) in DEPTS:
        accs = []
        for (tier, days, system) in DEPARTED_ACTIVE.get(did, []):
            n += 1; accs.append(dict(id="U-%05d" % (30100 + n * 23), dept=did, tier=tier, days=days, system=system))
        accounts += accs
        depts.append(dict(id=did, name=name, headcount=hc, leader=leader, leader_title=title, departures=dep, late_entries=late, median_days_to_disable=med,
                          privileged=priv, unreviewed=unrev, movers=movers))
    exp = dict(created_by="Aby Rao", depts={})
    for d in depts:
        accs = [a for a in accounts if a["dept"] == d["id"]]
        pts = sum(TW[a["tier"]] for a in accs)
        unrev_pct = R1(100 * d["unreviewed"] / d["privileged"]) if d["privileged"] else 0.0
        score = 100 - WEIGHTS["departed_points"] * pts - WEIGHTS["unreviewed_pct"] * unrev_pct - WEIGHTS["movers"] * d["movers"] - WEIGHTS["median_days"] * d["median_days_to_disable"]
        score = max(0, min(100, R0(score)))
        grade = next(g for g, cut in GRADES if score >= cut)
        exp["depts"][d["id"]] = dict(departed_active=len(accs), privileged_departed=sum(1 for a in accs if a["tier"] != "standard"), points=pts, unreviewed_pct=unrev_pct,
                                    late_pct=R1(100 * d["late_entries"] / d["departures"]) if d["departures"] else 0.0, score=score, grade=grade,
                                    oldest=max([a["days"] for a in accs], default=0))
    E = exp["depts"]
    exp["company"] = dict(headcount=sum(d["headcount"] for d in depts), departures=sum(d["departures"] for d in depts), departed_active=len(accounts),
                          privileged_departed=sum(1 for a in accounts if a["tier"] != "standard"), late_pct=R1(100 * sum(d["late_entries"] for d in depts) / sum(d["departures"] for d in depts)),
                          privileged=sum(d["privileged"] for d in depts), unreviewed=sum(d["unreviewed"] for d in depts), movers=sum(d["movers"] for d in depts))
    exp["by_count"] = [d["id"] for d in sorted(depts, key=lambda d: (-E[d["id"]]["departed_active"], d["id"]))]
    exp["by_score"] = [d["id"] for d in sorted(depts, key=lambda d: (E[d["id"]]["score"], d["id"]))]
    ontime = [d for d in depts if d["late_entries"] == 0]
    exp["on_time_depts"] = [d["id"] for d in ontime]
    data = dict(created_by="Aby Rao", as_of="2026-12-02", window_days=90, company="JA-01's company (fictional)", tiers=[dict(id=t[0], label=t[1], weight=t[2]) for t in TIERS],
                weights=WEIGHTS, grades=[dict(grade=g, min=c) for g, c in GRADES], depts=depts, accounts=accounts, disable_target_days=1)
    for name, obj in (("scorecard", data), ("expected", exp)):
        with open(f"{out}/{name}.json", "w") as fh:
            json.dump(obj, fh, indent=1); fh.write("\n")
    print(exp["company"]); print("by count", exp["by_count"]); print("by score", exp["by_score"])
    for k, v in E.items(): print(k, v)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "data")
