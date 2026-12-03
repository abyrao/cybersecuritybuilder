# Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
"""BC-10 reference model: security due diligence one-pager for an acquisition.
Target: Tallyfin (fictional expense-management SaaS). 12 diligence areas, each with what the target claimed in its
questionnaire and what the evidence showed. Readiness scores: claimed (yes 1, partial 0.5, no 0) and evidenced
(verified 1, partial 0.5, none 0). Remediation cost and months per gap; escrow = remediation + 25% contingency.
Calibrated against Ledgerly, acquired Jun 2026, which tested at 53.0% readiness after close (BC-08).
Every company, person, and number is fictional. Writes data/diligence.json and data/expected.json."""
import json, math, os
R1 = lambda x: math.floor(x * 10 + 0.5) / 10
R0 = lambda x: int(math.floor(x + 0.5))
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
CW = {"yes": 1, "partial": 0.5, "no": 0}; EW = {"verified": 1, "partial": 0.5, "none": 0}

TARGET = {"name": "Tallyfin", "what": "Expense management SaaS", "employees": 210, "arr_m": 24.0, "customers": 900, "price_m": 96.0, "close": "2027-02-15", "products": ["Tallyfin Expenses", "Tallyfin Cards"]}
# id, area, claim, evidence, severity, cost $K, months, what they said, what we found
A = [
    ("IAM", "Identity and access", "yes", "partial", "High", 180, 4, "SSO and MFA for everyone", "MFA for staff, but 14 admin and service accounts sign in with passwords only; separate identity provider"),
    ("VUL", "Vulnerability management", "yes", "verified", "", 0, 0, "Weekly scans, 30-day patch target", "Scan reports for 6 months; 94% of criticals fixed within 30 days"),
    ("LOG", "Logging and monitoring", "yes", "none", "High", 220, 5, "Centralized logging with alerting", "No SIEM; application logs kept 7 days; no alerting evidence provided"),
    ("INC", "Incident response", "yes", "partial", "Medium", 40, 2, "Documented and tested plan", "Plan exists; no tabletop or test on record"),
    ("BCK", "Backup and recovery", "yes", "verified", "", 0, 0, "Daily backups, quarterly restore tests", "Restore test reports for 3 quarters"),
    ("ENC", "Encryption", "yes", "verified", "", 0, 0, "Encrypted at rest and in transit", "Cloud configuration export confirms it"),
    ("VEN", "Vendor management", "partial", "none", "Medium", 60, 3, "Key vendors reviewed", "No vendor inventory; 3 processors of card data not assessed"),
    ("SDL", "Secure development", "yes", "verified", "", 0, 0, "Code review and dependency scanning", "Pipeline configuration and 6 months of scan results"),
    ("TEAM", "Security team and ownership", "partial", "partial", "Medium", 150, 3, "Security handled by engineering", "One engineer, part time; no security leader"),
    ("RPT", "Compliance reports", "yes", "partial", "High", 120, 9, "SOC 2 Type II", "SOC 2 Type I only, covering Tallyfin Expenses and not Tallyfin Cards; Type II needs a 6-month observation period"),
    ("PRIV", "Customer data and privacy", "yes", "verified", "", 0, 0, "DPAs with all customers", "DPA template and signed sample of 20"),
    ("BRCH", "Breach history", "yes", "partial", "High", 30, 1, "No security incidents", "A 2024 credential-stuffing incident affected 1,100 customer accounts; a customer notice is public, but it wasn't in the questionnaire"),
]
LEDGERLY = {"claimed_yes": 11, "claimed_partial": 1, "verified": 4, "evidence_partial": 3, "evidence_none": 5, "tested_after_close": 53.0, "arr_m": 17.0, "diligence": "Apr 2026"}

areas = [dict(zip(["id", "area", "claim", "evidence", "severity", "cost_k", "months", "claimed", "found"], a)) for a in A]
claimed = R1(100 * sum(CW[a["claim"]] for a in areas) / len(areas))
evidenced = R1(100 * sum(EW[a["evidence"]] for a in areas) / len(areas))
gaps = [a for a in areas if a["claim"] == "yes" and a["evidence"] != "verified"]
cost = sum(a["cost_k"] for a in areas)
summary = {
    "areas": len(areas), "claimed_pct": claimed, "evidenced_pct": evidenced, "gap_pts": R1(claimed - evidenced),
    "verified": sum(a["evidence"] == "verified" for a in areas), "evidence_partial": sum(a["evidence"] == "partial" for a in areas), "evidence_none": sum(a["evidence"] == "none" for a in areas),
    "claimed_not_evidenced": len(gaps), "high": sum(a["severity"] == "High" for a in areas),
    "remediation_k": cost, "remediation_m": R1(cost / 1000), "months": max(a["months"] for a in areas),
    "escrow_m": R1(cost * 1.25 / 1000), "escrow_pct_price": R1(100 * cost * 1.25 / 1000 / TARGET["price_m"]),
    "ledg_claimed_pct": R1(100 * (LEDGERLY["claimed_yes"] + 0.5 * LEDGERLY["claimed_partial"]) / 12),
    "ledg_evidenced_pct": R1(100 * (LEDGERLY["verified"] + 0.5 * LEDGERLY["evidence_partial"]) / 12),
    "ledg_tested": LEDGERLY["tested_after_close"],
}
summary["ledg_claim_error"] = R1(summary["ledg_claimed_pct"] - summary["ledg_tested"])
summary["ledg_evidence_error"] = R1(summary["ledg_tested"] - summary["ledg_evidenced_pct"])
top = sorted([a for a in areas if a["severity"]], key=lambda a: ({"High": 0, "Medium": 1}[a["severity"]], -a["months"], -a["cost_k"]))[:5]
summary["top_ids"] = [a["id"] for a in top]
D = {"created_by": "Aby Rao", "as_of": "2026-12-02", "target": TARGET, "areas": areas, "ledgerly": LEDGERLY, "claim_weight": CW, "evidence_weight": EW, "escrow_contingency": 0.25}
os.makedirs(os.path.join(ROOT, "data"), exist_ok=True)
json.dump(D, open(os.path.join(ROOT, "data", "diligence.json"), "w"), indent=1, ensure_ascii=False)
json.dump({"summary": summary}, open(os.path.join(ROOT, "data", "expected.json"), "w"), indent=1, ensure_ascii=False)
print(json.dumps(summary, indent=1))
