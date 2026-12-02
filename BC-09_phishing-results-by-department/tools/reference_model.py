# Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
"""BC-09 reference model: phishing simulation results by department, Q4 2026.
4,200 fictional employees in 9 departments (JA-01's company), 4 simulated phishing campaigns.
Writes data/phishing.json (inputs the page reads) and data/expected.json (every number the page must reproduce).

Usage: python3 tools/reference_model.py data
"""
import json, math, sys

R1 = lambda x: math.floor(x * 10 + 0.5) / 10      # half-up, matches JavaScript
pct = lambda n, d: R1(100 * n / d) if d else 0.0

CAMPAIGNS = [
    dict(id="C1", name="Fake invoice", lure="An overdue invoice from a known supplier, with a link to 'view and pay'", date="2026-10-07"),
    dict(id="C2", name="MFA reset", lure="IT says your multi-factor sign-in expires today: 'reset now'", date="2026-10-28"),
    dict(id="C3", name="Shared document", lure="A colleague shared 'Q4 bonus plan.xlsx' with you", date="2026-11-12"),
    dict(id="C4", name="Package delivery", lure="A courier couldn't deliver your package: 'reschedule'", date="2026-11-25"),
]
# id, name, headcount, clicks (all 4 campaigns), open rate, report rate, median minutes to report, training done %, leader, leader title
DEPTS = [
    ("FIN", "Finance", 380, 91, .38, .24, 14, 96, "Carla Ortiz", "VP Finance"),
    ("HR", "HR", 160, 51, .41, .22, 18, 98, "Dana Brooks", "Chief People Officer"),
    ("SAL", "Sales", 720, 403, .52, .31, 9, 71, "Marcus Webb", "VP Sales"),
    ("MKT", "Marketing", 260, 114, .47, .18, 22, 84, "Nina Patel", "VP Marketing"),
    ("ENG", "Engineering", 1100, 264, .36, .25, 11, 88, "Ana Ruiz", "VP Engineering"),
    ("SUP", "Customer Support", 940, 376, .49, .15, 4, 79, "Tom Becker", "VP Customer Support"),
    ("LEG", "Legal", 60, 12, .33, .20, 26, 100, "Grace Kim", "General Counsel"),
    ("OPS", "Operations", 520, 187, .44, .12, 31, 62, "Luis Romero", "VP Operations"),
    ("EXE", "Executive", 60, 14, .40, .10, 47, 55, "Jamie Lin", "Chief of Staff"),
]
CLICK_W = {"FIN": [.40, .25, .20, .15], "LEG": [.25, .42, .33, 0.0]}
CLICK_W_DEFAULT = [.24, .30, .27, .19]
OPEN_W = [.25, .25, .26, .24]
REPORT_W = [.26, .20, .27, .27]
# credential entries per department and campaign (rows add to each department's total; columns to each campaign's)
CREDS = {"FIN": [3, 3, 1, 0], "HR": [0, 2, 1, 0], "SAL": [2, 9, 3, 3], "MKT": [1, 3, 1, 1], "ENG": [0, 4, 1, 1],
         "SUP": [2, 7, 3, 3], "LEG": [0, 1, 0, 0], "OPS": [2, 3, 2, 2], "EXE": [0, 1, 0, 1]}
# credential entries by access tier
TIERS = [("approver", "Payment approver", 5), ("admin", "IT admin", 4), ("executive", "Executive", 3), ("standard", "Standard", 1)]
CRED_TIERS = {"FIN": dict(approver=4, standard=3), "OPS": dict(approver=1, standard=8), "ENG": dict(admin=2, standard=4), "EXE": dict(executive=2)}
TIER_HEADCOUNT = {"FIN": dict(approver=22), "OPS": dict(approver=6), "ENG": dict(admin=40), "EXE": dict(executive=12)}
REPEAT = {"SAL": 8, "SUP": 6, "OPS": 3, "MKT": 2, "ENG": 2, "FIN": 1, "HR": 1, "LEG": 0, "EXE": 0}  # clicked in 3 or 4 of 4 campaigns
COMPANY_MEDIAN_REPORT_MIN = 12

STEPS = [
    dict(id="N1", title="All staff: IT never sends MFA reset links", detail="A 60-second note in Monday's digest, with a screenshot of the MFA-reset lure and the report button.", depts="all", hr=False, owner="Awareness lead"),
    dict(id="N2", title="Payment approvers: 30-minute session before the year-end payment run", detail="Invoice and MFA lures, for the 22 approvers in Finance and 6 in Operations. Live, with the actual lures from this quarter.", depts=["FIN", "OPS"], hr=False, owner="Awareness lead"),
    dict(id="N3", title="Bank-detail changes need a call-back to a number on file", detail="A process control, not training: no supplier bank change is paid until someone calls a number already on file.", depts=["FIN"], hr=False, owner="VP Finance"),
    dict(id="N4", title="1:1 coaching for the 23 repeat clickers", detail="Their managers lead it with HR. A conversation, not a penalty: what made the lures convincing, and how to report.", depts=["SAL", "SUP", "OPS", "MKT", "ENG", "FIN", "HR"], hr=True, owner="HR business partner"),
    dict(id="N5", title="Confirm a password reset for every credential entry", detail="IT confirms each of the 66 entries led to a reset and a sign-in review. Counts only go to leaders.", depts="creds", hr=False, owner="IT service desk"),
    dict(id="N6", title="Operations: a report button on the shared floor terminals", detail="Operations reports least (12%) and slowest (31 minutes). Most of the team reads email on shared terminals without the button.", depts=["OPS"], hr=False, owner="Awareness lead"),
    dict(id="N7", title="Sales: keep the weekly 'caught one' shout-out", detail="Sales clicks most but reports most (31%). Keep what works and add the MFA lure to Monday's sales call.", depts=["SAL"], hr=False, owner="VP Sales"),
]


def allocate(total, weights):
    """Largest-remainder split of an integer total by weights (ties to the earlier campaign)."""
    raw = [total * w / sum(weights) for w in weights]
    base = [math.floor(x) for x in raw]
    order = sorted(range(len(weights)), key=lambda i: (-(raw[i] - base[i]), i))
    for i in order[: total - sum(base)]:
        base[i] += 1
    return base


def main(out):
    depts = []
    for (did, name, hc, clicks, op, rp, med, train, leader, title) in DEPTS:
        sends = hc * 4
        reported = int(math.floor(sends * rp + 0.5))
        opened = int(math.floor(sends * op + 0.5))
        cells = []
        cl = allocate(clicks, CLICK_W.get(did, CLICK_W_DEFAULT)); opn = allocate(opened, OPEN_W); rep = allocate(reported, REPORT_W)
        for i, c in enumerate(CAMPAIGNS):
            assert CREDS[did][i] <= cl[i] <= opn[i] <= hc, (did, c["id"])
            cells.append(dict(campaign=c["id"], sent=hc, opened=opn[i], clicked=cl[i], creds=CREDS[did][i], reported=rep[i]))
        tiers = CRED_TIERS.get(did, dict(standard=sum(CREDS[did])))
        assert sum(tiers.values()) == sum(CREDS[did])
        depts.append(dict(id=did, name=name, headcount=hc, median_report_min=med, training_pct=train, leader=leader, leader_title=title,
                          cells=cells, cred_tiers=tiers, tier_headcount=TIER_HEADCOUNT.get(did, {}), repeat=REPEAT[did]))
    # anonymous repeat-clicker records (IDs only, never names): department, campaigns clicked
    repeaters, n = [], 0
    for d in depts:
        for k in range(d["repeat"]):
            n += 1
            camps = ["C1", "C2", "C3", "C4"] if (n % 5 == 0) else [["C1", "C2", "C3"], ["C2", "C3", "C4"], ["C1", "C2", "C4"], ["C1", "C3", "C4"]][n % 4]
            repeaters.append(dict(id="E-%05d" % (10400 + n * 37), dept=d["id"], campaigns=camps, creds=1 if n % 3 == 0 else 0))
    data = dict(created_by="Aby Rao", company="JA-01's company (fictional)", quarter="Q4 2026", as_of="2026-12-02", campaigns=CAMPAIGNS, depts=depts,
                tiers=[dict(id=t[0], label=t[1], weight=t[2]) for t in TIERS], repeaters=repeaters, steps=STEPS,
                company_median_report_min=COMPANY_MEDIAN_REPORT_MIN)

    # ---- expected results
    tw = {t[0]: t[2] for t in TIERS}
    sent = sum(d["headcount"] * 4 for d in depts)
    tot = lambda k: sum(c[k] for d in depts for c in d["cells"])
    company = dict(sent=sent, opened=tot("opened"), clicked=tot("clicked"), creds=tot("creds"), reported=tot("reported"),
                   click_pct=pct(tot("clicked"), sent), report_pct=pct(tot("reported"), sent), open_pct=pct(tot("opened"), sent), repeat=len(repeaters))
    per = []
    for d in depts:
        s = d["headcount"] * 4
        c = {k: sum(x[k] for x in d["cells"]) for k in ("opened", "clicked", "creds", "reported")}
        risk = sum(tw[t] * v for t, v in d["cred_tiers"].items())
        per.append(dict(id=d["id"], sent=s, **c, click_pct=pct(c["clicked"], s), report_pct=pct(c["reported"], s), click_rate=c["clicked"] / s,
                        risk=risk, privileged_creds=sum(v for t, v in d["cred_tiers"].items() if t != "standard")))
    by_click = [p["id"] for p in sorted(per, key=lambda p: (-p["click_rate"], p["id"]))]
    by_risk = [p["id"] for p in sorted(per, key=lambda p: (-p["risk"], -p["creds"], p["id"]))]
    for p in per:
        p["click_rank"] = by_click.index(p["id"]) + 1; p["risk_rank"] = by_risk.index(p["id"]) + 1; del p["click_rate"]
    camps = []
    for i, c in enumerate(CAMPAIGNS):
        k = lambda key: sum(d["cells"][i][key] for d in depts)
        camps.append(dict(id=c["id"], sent=k("sent"), clicked=k("clicked"), creds=k("creds"), reported=k("reported"),
                          click_pct=pct(k("clicked"), k("sent")), report_pct=pct(k("reported"), k("sent"))))
    mfa = camps[1]["creds"]; others = [x["creds"] for j, x in enumerate(camps) if j != 1]
    expected = dict(created_by="Aby Rao", company=company, depts=per, campaigns=camps, by_click=by_click, by_risk=by_risk,
                    mfa_multiple=R1(mfa / (sum(others) / len(others))), fastest_reporter=min(depts, key=lambda d: d["median_report_min"])["id"],
                    most_reports=max(per, key=lambda p: p["reported"] / p["sent"])["id"], most_clicks=by_click[0])
    for name, obj in (("phishing", data), ("expected", expected)):
        with open(f"{out}/{name}.json", "w") as f:
            json.dump(obj, f, indent=1); f.write("\n")
    print("company", company)
    for p in per:
        print(p["id"], "click", p["click_pct"], "rank", p["click_rank"], "| report", p["report_pct"], "| creds", p["creds"], "risk", p["risk"], "rank", p["risk_rank"])
    print("campaigns", [(c["id"], c["click_pct"], c["creds"], c["report_pct"]) for c in camps])
    print("mfa x", expected["mfa_multiple"], "fastest", expected["fastest_reporter"], "most reports", expected["most_reports"])


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "data")
