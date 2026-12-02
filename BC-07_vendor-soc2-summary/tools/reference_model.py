# Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
"""BC-07 reference model: vendor SOC 2 report summaries for procurement.
Reads nothing; writes data/*.json (vendor register, report extracts, our controls, expected results).
Every number the page shows comes from here, and tools/check-engine.js confirms js/engine.js matches it.
All vendors, people, reports, and auditors are fictional.

Usage: python3 tools/reference_model.py data
"""
import json, sys
from datetime import date

AS_OF = date(2026, 12, 2)
DAYS = lambda d: (date.fromisoformat(d) - AS_OF).days
AGE = lambda d: (AS_OF - date.fromisoformat(d)).days

# ------------------------------------------------------------------ data types and tiers
DATA = {
    "payroll": ("Payroll, SSNs, bank accounts", 4),
    "customer": ("Customer personal data", 4),
    "employee": ("Employee personal data", 3),
    "financial": ("Company financial data", 3),
    "internal": ("Internal business data", 2),
    "none": ("No company data", 1),
}
TIERS = {4: "Critical", 3: "High", 2: "Moderate", 1: "Low"}
NEEDS = {"Critical": "SOC 2 Type II", "High": "SOC 2 Type II", "Moderate": "SOC 2 or ISO 27001", "Low": "None"}


def tier(data):
    return TIERS[max(DATA[d][1] for d in data)]


# ------------------------------------------------------------------ vendor register (procurement system export)
# id, name, service, owner, annual spend, renewal date, data handled, assurance on file
V = [
    ("V01", "PayCadence", "Payroll processing", "VP Payroll", 1_240_000, "2027-01-15", ["payroll"], "R01"),
    ("V02", "TalentLoop", "Recruiting and applicant tracking", "VP Talent", 186_000, "2026-12-11", ["employee"], "R02"),
    ("V03", "CloudVault Backup", "Backup for HR file shares", "Director, IT Infrastructure", 92_000, "2027-02-09", ["employee", "payroll"], "R03"),
    ("V04", "Helix", "Contact center telephony (Helix Voice)", "VP Customer Support", 412_000, "2027-03-01", ["customer"], "R04"),
    ("V05", "SignPath", "Electronic signatures", "General Counsel", 64_000, "2027-01-28", ["employee", "customer"], "R05"),
    ("V06", "LedgerLens AI", "Invoice and statement extraction", "Controller", 148_000, "2027-02-20", ["financial"], "R06"),
    ("V07", "Brightline Benefits", "Benefits administration", "VP Total Rewards", 530_000, "2027-06-30", ["payroll", "employee"], "on_file"),
    ("V08", "Quillstack", "Intranet and content management", "Director, Internal Comms", 58_000, "2026-12-20", ["internal"], "iso"),
    ("V09", "Parcelwise", "Shipping labels and tracking", "Director, Operations", 210_000, "2027-01-06", ["customer"], "on_file"),
    ("V10", "Ferngate Travel", "Corporate travel booking", "Travel Manager", 75_000, "2027-04-12", ["employee"], "none"),
    ("V11", "Monograph Print", "Marketing print and mail", "VP Marketing", 44_000, "2026-12-31", ["none"], "none"),
    ("V12", "Tallyhouse", "Expense management", "Controller", 166_000, "2027-05-18", ["employee", "financial"], "on_file"),
    ("V13", "Orbital CRM", "Customer relationship management", "VP Sales Operations", 690_000, "2027-08-01", ["customer"], "on_file"),
    ("V14", "Northwind Courier", "Office courier service", "Facilities Manager", 18_000, "2027-02-02", ["none"], "none"),
    ("V15", "Sablepoint Security", "Office badge and camera system", "Director, Facilities", 96_000, "2027-03-15", ["employee"], "type1"),
    ("V16", "Kestrel Analytics", "Product usage analytics", "VP Product", 230_000, "2027-07-10", ["customer"], "on_file"),
    ("V17", "Larkspur Learning", "Training and LMS", "Director, L&D", 82_000, "2027-01-20", ["employee"], "on_file"),
    ("V18", "Pinecrest Legal Hold", "eDiscovery and legal hold", "General Counsel", 120_000, "2027-09-05", ["employee", "customer"], "on_file"),
    ("V19", "Driftwood Catering", "Office catering", "Facilities Manager", 36_000, "2027-01-31", ["none"], "none"),
    ("V20", "Ironleaf Tax", "Sales tax calculation", "Tax Director", 140_000, "2027-04-01", ["financial", "customer"], "on_file"),
    ("V21", "Bluepeak Surveys", "Employee engagement surveys", "VP People", 54_000, "2027-02-14", ["employee"], "none"),
    ("V22", "Copperline Telecom", "Office phones and internet", "Director, IT Infrastructure", 260_000, "2027-10-01", ["internal"], "iso"),
    ("V23", "Mosaic Design", "Design collaboration", "VP Marketing", 48_000, "2027-03-22", ["internal"], "on_file"),
    ("V24", "Tidewater Staffing", "Contract staffing", "VP Talent", 980_000, "2027-06-01", ["employee"], "none"),
    ("V25", "Ashgrove Treasury", "Treasury and bank connectivity", "Treasurer", 210_000, "2027-11-15", ["financial"], "on_file"),
    ("V26", "Fieldnote", "Meeting transcription (enterprise)", "CIO", 72_000, "2027-02-27", ["internal", "customer"], "on_file"),
    ("V27", "Granary Foods", "Breakroom supplies", "Facilities Manager", 22_000, "2027-05-05", ["none"], "none"),
    ("V28", "Halcyon Wellness", "Employee assistance program", "VP Total Rewards", 88_000, "2027-01-01", ["employee"], "type1"),
    ("V29", "Juniper Docs", "Document storage", "CIO", 145_000, "2027-07-30", ["internal", "employee"], "on_file"),
    ("V30", "Keystone Background", "Background checks", "VP Talent", 64_000, "2027-02-18", ["employee", "payroll"], "on_file"),
    ("V31", "Lumen Ads", "Advertising platform", "VP Marketing", 380_000, "2027-03-30", ["customer"], "none"),
    ("V32", "Meridian Freight", "Freight forwarding", "Director, Operations", 150_000, "2027-09-20", ["internal"], "none"),
    ("V33", "Nettle Notes", "Team wiki", "CIO", 30_000, "2027-04-25", ["internal"], "iso"),
    ("V34", "Oakridge Pension", "Retirement plan recordkeeping", "VP Total Rewards", 310_000, "2027-12-01", ["payroll"], "on_file"),
    ("V35", "Prism Translate", "Document translation", "General Counsel", 26_000, "2027-01-10", ["internal"], "none"),
    ("V36", "Quarry Fleet", "Vehicle fleet management", "Director, Operations", 115_000, "2027-08-15", ["employee"], "on_file"),
    ("V37", "Redwing Events", "Event registration", "VP Marketing", 60_000, "2027-05-30", ["customer"], "none"),
    ("V38", "Stonefly Shred", "Document shredding", "Facilities Manager", 12_000, "2027-03-05", ["none"], "none"),
    ("V39", "Thistle Payments", "Customer card payments", "Treasurer", 520_000, "2027-10-20", ["customer", "financial"], "on_file"),
    ("V40", "Umber Maps", "Store locator maps", "VP Marketing", 9_000, "2027-06-15", ["none"], "none"),
]
ASSURE = {"on_file": "SOC 2 Type II on file, not reviewed", "iso": "ISO 27001 certificate", "type1": "SOC 2 Type I only", "none": "Nothing on file"}

# ------------------------------------------------------------------ SOC 2 report extracts (simulated AI extraction from the PDFs)
AUDITOR = "Bramley & Finch LLP"
R = {
    "R01": dict(vendor="V01", product="PayCadence Payroll Cloud", we_buy="PayCadence Payroll Cloud", type="Type II", auditor=AUDITOR,
                start="2025-10-01", end="2026-09-30", issued="2026-11-14", opinion="Unqualified", criteria=["Security", "Availability", "Confidentiality", "Processing integrity"], pages=96,
                exceptions=[], bridge=None,
                subservice=[dict(name="NimbusCloud", service="Infrastructure hosting", method="Carve-out", report_on_file=True)],
                cuecs=[
                    dict(id="CUEC-1", cat="transfer", text="User entities transmit payroll files to PayCadence only over the encrypted SFTP connection.", page=21),
                    dict(id="CUEC-2", cat="review", text="User entities review who has administrator access to the PayCadence portal at least quarterly.", page=21),
                    dict(id="CUEC-3", cat="mfa", text="User entities require multi-factor authentication through their own single sign-on for all portal users.", page=22),
                    dict(id="CUEC-4", cat="offboard", text="User entities notify PayCadence of terminated users within one business day.", page=22),
                ],
                excerpt=dict(text="In our opinion, in all material respects, the controls stated in the description were suitably designed and operated effectively throughout the period October 1, 2025 to September 30, 2026.", page=4)),
    "R02": dict(vendor="V02", product="TalentLoop ATS", we_buy="TalentLoop ATS", type="Type II", auditor="Corran Assurance",
                start="2025-07-01", end="2026-06-30", issued="2026-08-29", opinion="Qualified", qualified_on="CC8.1 Change management", criteria=["Security", "Confidentiality"], pages=74,
                exceptions=[
                    dict(id="E-1", criterion="CC8.1", control="Production changes are approved before release.", tested=25, failed=7, response="Management has added a required approval step to the release pipeline as of July 2026.", page=58, rel="change"),
                    dict(id="E-2", criterion="CC6.2", control="New user access is approved by a manager.", tested=40, failed=1, response="The access request was approved after provisioning; the form has been updated.", page=55, rel="access"),
                ], bridge=None,
                subservice=[dict(name="Stratus Hosting", service="Infrastructure hosting", method="Carve-out", report_on_file=True)],
                cuecs=[
                    dict(id="CUEC-1", cat="mfa", text="User entities enforce MFA through single sign-on for recruiters and hiring managers.", page=19),
                    dict(id="CUEC-2", cat="offboard", text="User entities remove access for terminated users promptly.", page=19),
                ],
                excerpt=dict(text="Except for the matter described in the preceding paragraph, the controls stated in the description operated effectively throughout the period July 1, 2025 to June 30, 2026.", page=5)),
    "R03": dict(vendor="V03", product="CloudVault Backup", we_buy="CloudVault Backup", type="Type II", auditor=AUDITOR,
                start="2024-10-01", end="2025-09-30", issued="2025-11-20", opinion="Unqualified", criteria=["Security", "Availability"], pages=61,
                exceptions=[], bridge=None,
                subservice=[dict(name="Granite Data Centers", service="Colocation", method="Carve-out", report_on_file=False)],
                cuecs=[
                    dict(id="CUEC-1", cat="review", text="User entities review administrator access to the backup console at least quarterly.", page=17),
                    dict(id="CUEC-2", cat="mfa", text="User entities require MFA for console access.", page=17),
                ],
                excerpt=dict(text="The controls operated effectively throughout the period October 1, 2024 to September 30, 2025.", page=4)),
    "R04": dict(vendor="V04", product="Helix Desk (ticketing and knowledge base)", we_buy="Helix Voice (contact center telephony)", type="Type II", auditor="Corran Assurance",
                start="2025-09-01", end="2026-08-31", issued="2026-10-10", opinion="Unqualified", criteria=["Security", "Availability", "Confidentiality"], pages=88,
                exceptions=[], bridge=None,
                subservice=[dict(name="NimbusCloud", service="Infrastructure hosting", method="Carve-out", report_on_file=True)],
                cuecs=[
                    dict(id="CUEC-1", cat="mfa", text="User entities enforce MFA through single sign-on for agents and administrators.", page=24),
                    dict(id="CUEC-2", cat="review", text="User entities review administrator access at least quarterly.", page=24),
                ],
                excerpt=dict(text="The system description covers Helix Desk, the ticketing and knowledge base platform. Helix Voice is outside the scope of this report.", page=11)),
    "R05": dict(vendor="V05", product="SignPath eSignature", we_buy="SignPath eSignature", type="Type II", auditor=AUDITOR,
                start="2025-11-01", end="2026-10-31", issued="2026-11-24", opinion="Unqualified", criteria=["Security", "Confidentiality"], pages=58,
                exceptions=[], bridge=None,
                subservice=[dict(name="NimbusCloud", service="Infrastructure hosting", method="Carve-out", report_on_file=True)],
                cuecs=[
                    dict(id="CUEC-1", cat="mfa", text="User entities enforce MFA through single sign-on.", page=15),
                    dict(id="CUEC-2", cat="offboard", text="User entities remove access for terminated users promptly.", page=15),
                ],
                excerpt=dict(text="The controls operated effectively throughout the period November 1, 2025 to October 31, 2026.", page=4)),
    "R06": dict(vendor="V06", product="LedgerLens AI", we_buy="LedgerLens AI", type="Type II", auditor="Corran Assurance",
                start="2025-08-01", end="2026-07-31", issued="2026-09-18", opinion="Unqualified", criteria=["Security", "Confidentiality"], pages=67,
                exceptions=[
                    dict(id="E-1", criterion="CC6.3", control="Access for terminated employees is removed within 1 business day.", tested=40, failed=2, response="Both accounts were disabled within 6 days; HR feed now runs hourly.", page=49, rel="access"),
                ],
                bridge=dict(through="2026-10-31", issued="2026-11-05"),
                subservice=[dict(name="NimbusCloud", service="Infrastructure hosting", method="Carve-out", report_on_file=True), dict(name="Vectorline", service="Model hosting", method="Carve-out", report_on_file=True)],
                cuecs=[
                    dict(id="CUEC-1", cat="mfa", text="User entities enforce MFA through single sign-on.", page=18),
                    dict(id="CUEC-2", cat="transfer", text="User entities upload statements only through the encrypted connector.", page=18),
                    dict(id="CUEC-3", cat="review", text="User entities review user access at least twice a year.", page=18, max_days=183),
                ],
                excerpt=dict(text="The controls operated effectively throughout the period August 1, 2025 to July 31, 2026, except for the deviations noted in Section 4.", page=4)),
}

# ------------------------------------------------------------------ our controls (identity provider export, access review log, integration inventory)
OURS = {
    "V01": dict(sso=True, mfa=True, local_accounts=38, last_review="2025-12-18", offboard_auto=True, transfer="SFTP (encrypted)"),
    "V02": dict(sso=True, mfa=True, local_accounts=0, last_review="2026-10-20", offboard_auto=True, transfer="API"),
    "V03": dict(sso=False, mfa=True, local_accounts=4, last_review="2026-09-30", offboard_auto=False, transfer="Agent (encrypted)"),
    "V04": dict(sso=True, mfa=True, local_accounts=0, last_review="2026-11-01", offboard_auto=True, transfer="API"),
    "V05": dict(sso=True, mfa=True, local_accounts=0, last_review="2026-10-02", offboard_auto=True, transfer="API"),
    "V06": dict(sso=True, mfa=True, local_accounts=0, last_review="2026-06-12", offboard_auto=True, transfer="Connector (encrypted)"),
}
SOURCES = {
    "mfa": "Identity provider export (app assignments, local accounts)",
    "review": "Access review log",
    "offboard": "HR-to-identity deprovisioning feed",
    "transfer": "Integration inventory",
}
CAT_LABEL = {"mfa": "MFA through SSO", "review": "Admin access review", "offboard": "Offboarding", "transfer": "Encrypted transfer"}


def cuec_status(c, o):
    if c["cat"] == "mfa":
        if o["sso"] and o["mfa"] and o["local_accounts"] == 0:
            return "in_place", "All users sign in through SSO with MFA."
        if o["local_accounts"]:
            return "not_in_place", f"{o['local_accounts']} local {'account' if o['local_accounts'] == 1 else 'accounts'} sign in without SSO, so MFA isn't enforced for them."
        return "not_in_place", "The app isn't connected to SSO."
    if c["cat"] == "review":
        limit = c.get("max_days", 92)
        age = AGE(o["last_review"])
        if age <= limit:
            return "in_place", f"Last review {age} {'day' if age == 1 else 'days'} ago (limit {limit})."
        return "not_in_place", f"Last review {age} days ago, on {o['last_review']} (limit {limit})."
    if c["cat"] == "offboard":
        return ("in_place", "Terminations flow automatically from HR.") if o["offboard_auto"] else ("not_in_place", "Terminations are removed by hand.")
    if c["cat"] == "transfer":
        return "in_place", f"Files move by {o['transfer']}."
    raise ValueError(c)


# ------------------------------------------------------------------ findings and recommendation
def review(rid):
    r = R[rid]
    v = VEND[r["vendor"]]
    t = v["tier"]
    findings = []
    add = lambda kind, sev, side, title, why, **kw: findings.append(dict(kind=kind, sev=sev, side=side, title=title, why=why, **kw))
    # opinion
    if r["opinion"] == "Qualified":
        add("qualified", "High", "vendor", f"Qualified opinion on {r['qualified_on']}",
            "The auditor couldn't say this control worked during the period. Release changes reached production without approval.", criterion=r["qualified_on"].split(" ")[0])
    # freshness
    covered = r["bridge"]["through"] if r["bridge"] else r["end"]
    gap = AGE(covered)
    if gap > 365:
        add("stale", "High", "vendor", f"Report is {gap // 30} months old with no bridge letter",
            f"The audit period ended {AGE(r['end'])} days ago. Nothing covers the time since.", gap=gap)
    elif gap > 182:
        add("aging", "Medium", "vendor", "Report is more than 6 months old", "Ask for a bridge letter at renewal.", gap=gap)
    # scope
    if r["product"] != r["we_buy"]:
        add("scope", "High", "vendor", "Report doesn't cover what we buy",
            f"The report covers {r['product']}. We buy {r['we_buy']}.")
    # exceptions not already explained by a qualified opinion
    for e in r["exceptions"]:
        if r["opinion"] == "Qualified" and e["criterion"] == r["qualified_on"].split(" ")[0]:
            continue
        sev = "Medium" if e["rel"] == "access" and t in ("Critical", "High") else "Low"
        add("exception", sev, "vendor", f"Exception {e['id']}: {e['failed']} of {e['tested']} tested failed ({e['criterion']})",
            e["control"] + " " + e["response"], exc=e["id"])
    # subservice
    for s in r["subservice"]:
        if s["method"] == "Carve-out" and not s["report_on_file"]:
            add("subservice", "Medium", "vendor", f"No report on file for {s['name']}",
                f"{s['name']} ({s['service'].lower()}) is carved out of the report, so its controls aren't tested here.", sub=s["name"])
    # CUECs: the controls we must run
    cu = []
    for c in r["cuecs"]:
        st, note = cuec_status(c, OURS[r["vendor"]])
        cu.append(dict(id=c["id"], cat=c["cat"], status=st, note=note))
        if st != "in_place":
            add("cuec", "High" if t == "Critical" else "Medium", "ours", f"{c['id']} isn't in place on our side: {CAT_LABEL[c['cat']].lower()}", note, cuec=c["id"], cat=c["cat"])
    sev_rank = {"High": 3, "Medium": 2, "Low": 1}
    vendor_high = [f for f in findings if f["side"] == "vendor" and f["sev"] == "High"]
    med_plus = [f for f in findings if sev_rank[f["sev"]] >= 2]
    if vendor_high and t in ("Critical", "High"):
        rec = "Hold"
    elif med_plus:
        rec = "Renew with conditions"
    else:
        rec = "No conditions"
    days = DAYS(v["renewal"])
    clauses = [f["kind"] for f in findings if f["side"] == "vendor" and sev_rank[f["sev"]] >= 2]
    actions = [f["cuec"] for f in findings if f["side"] == "ours"]
    return dict(report=rid, vendor=r["vendor"], tier=t, recommendation=rec, days=days, urgent=days <= 30,
                findings=findings, cuecs=cu, cuec_in_place=sum(1 for c in cu if c["status"] == "in_place"), cuec_total=len(cu),
                clauses=clauses, actions=actions, covered_through=covered, gap_days=gap)


VEND = {}
for vid, name, service, owner, spend, renewal, data, assure in V:
    t = tier(data)
    VEND[vid] = dict(id=vid, name=name, service=service, owner=owner, spend=spend, renewal=renewal, data=data, tier=t,
                     needs=NEEDS[t], assurance=assure, days=DAYS(renewal))


def coverage(v):
    if v["assurance"] in R:
        return "reviewed"
    if v["tier"] == "Low":
        return "not_needed"
    if v["tier"] == "Moderate" and v["assurance"] in ("on_file", "iso"):
        return "on_file"
    if v["assurance"] == "on_file":
        return "on_file"
    return "gap"


for v in VEND.values():
    v["coverage"] = coverage(v)

REVIEWS = {rid: review(rid) for rid in R}


def main(out):
    by = lambda k: sorted(VEND.values(), key=lambda v: v[k])
    nxt = [v for v in VEND.values() if 0 <= v["days"] <= 90]
    tiers = ["Critical", "High", "Moderate", "Low"]
    covs = ["reviewed", "on_file", "gap", "not_needed"]
    matrix = {t: {c: dict(n=0, spend=0) for c in covs} for t in tiers}
    for v in VEND.values():
        matrix[v["tier"]][v["coverage"]]["n"] += 1
        matrix[v["tier"]][v["coverage"]]["spend"] += v["spend"]
    gaps = [v["id"] for v in by("days") if v["tier"] in ("Critical", "High") and v["coverage"] == "gap"]
    expected = dict(
        created_by="Aby Rao", as_of=AS_OF.isoformat(),
        vendors=len(VEND), total_spend=sum(v["spend"] for v in VEND.values()),
        tiers={t: sum(1 for v in VEND.values() if v["tier"] == t) for t in tiers},
        coverage={c: sum(1 for v in VEND.values() if v["coverage"] == c) for c in covs},
        next90=dict(n=len(nxt), spend=sum(v["spend"] for v in nxt), ids=[v["id"] for v in sorted(nxt, key=lambda v: v["days"])]),
        matrix=matrix, gaps=gaps, gap_spend=sum(VEND[g]["spend"] for g in gaps),
        reviews={rid: dict(recommendation=x["recommendation"], days=x["days"], urgent=x["urgent"], tier=x["tier"],
                           kinds=[f["kind"] for f in x["findings"]], sevs=[f["sev"] for f in x["findings"]],
                           cuec=f"{x['cuec_in_place']}/{x['cuec_total']}", clauses=x["clauses"], actions=x["actions"], gap_days=x["gap_days"])
                 for rid, x in REVIEWS.items()},
        recs={k: sum(1 for x in REVIEWS.values() if x["recommendation"] == k) for k in ("Hold", "Renew with conditions", "No conditions")},
    )
    vendors = dict(created_by="Aby Rao", as_of=AS_OF.isoformat(), data_types={k: v[0] for k, v in DATA.items()}, tiers_rule="Highest-risk data the vendor handles: payroll or customer data is Critical; employee or financial data is High; internal data is Moderate; no data is Low.",
                   needs=NEEDS, assurance_label=ASSURE, vendors=[VEND[k] for k in sorted(VEND)])
    reports = dict(created_by="Aby Rao", reports=R, cat_label=CAT_LABEL, sources=SOURCES)
    controls = dict(created_by="Aby Rao", ours=OURS, as_of=AS_OF.isoformat())
    for name, obj in (("vendors", vendors), ("reports", reports), ("controls", controls), ("expected", expected)):
        with open(f"{out}/{name}.json", "w") as f:
            json.dump(obj, f, indent=1)
            f.write("\n")
    # Print the known answers
    for rid, x in REVIEWS.items():
        v = VEND[x["vendor"]]
        print(f"{rid} {v['name']:<18} {x['tier']:<8} {x['recommendation']:<22} renews in {x['days']:>3} days  CUEC {x['cuec_in_place']}/{x['cuec_total']}  " +
              "; ".join(f"{f['sev']} {f['kind']}" for f in x["findings"]))
    print("next 90 days:", expected["next90"]["n"], "vendors, $", f"{expected['next90']['spend']:,}")
    print("tiers:", expected["tiers"], "coverage:", expected["coverage"])
    print("critical/high gaps:", len(gaps), [VEND[g]["name"] for g in gaps], "$", f"{expected['gap_spend']:,}")
    print("recs:", expected["recs"])


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "data")
