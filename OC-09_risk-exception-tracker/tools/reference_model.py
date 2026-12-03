# Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
"""OC-09 reference model: risk exception tracker with 90-day expiry reminders.
28 open security exceptions as of Dec 2, 2026. Each is approved for 90 days; renewing starts a new 90-day cycle.
Owner reminders go out 30, 14, 7, and 0 days before expiry; after expiry, a weekly escalation goes to the approver.
Reminders to an owner who has left the company bounce. Every person, system, and number is fictional.
Writes data/exceptions.json and data/expected.json."""
import json, math, os
from datetime import date, timedelta

R0 = lambda x: int(math.floor(x + 0.5))
R1 = lambda x: math.floor(x * 10 + 0.5) / 10
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
AS_OF = date(2026, 12, 2)
CYCLE = 90
REMIND = [30, 14, 7, 0]

PEOPLE = {
    "Marcus Lee": {"title": "Infrastructure lead", "active": True},
    "Dale Whitford": {"title": "Facilities and HR systems manager", "active": False, "left": "2026-08-03"},
    "Kenji Mori": {"title": "Application engineering manager", "active": True},
    "Daniel Cho": {"title": "Data platform lead", "active": True},
    "Felix Wagner": {"title": "Endpoint engineering lead", "active": True},
    "Ruth Adler": {"title": "Finance systems manager", "active": True},
    "Owen Price": {"title": "Web lead, Marketing", "active": True},
    "Kira Nolan": {"title": "Retail operations manager", "active": True},
    "Hugo Lam": {"title": "Plant systems engineer", "active": True},
    "Jordan Ellis": {"title": "HR systems partner", "active": True},
    "Ana Silva": {"title": "Video production lead", "active": True},
    "Ivy Chen": {"title": "Support operations lead", "active": True},
    "Leo Grant": {"title": "Developer platform lead", "active": True},
}
APPROVER = "Priya Nair"   # security architect; renewal 3 onward needs the CISO

# id, title, system, category, risk, owner, age_days (since first approval), renewals, compensating control
X = [
    ("Legacy SSH ciphers for the PayCadence payroll transfer", "PAY-SFTP-01", "Encryption", "High", "Marcus Lee", 430, 4, "Source IP allow-list; file-level PGP"),
    ("Windows Server 2012 R2 on HR kiosks", "HR-KIOSK-02", "Patching", "High", "Dale Whitford", 300, 2, "Kiosk VLAN, no internet"),
    ("No MFA on the HVAC vendor's support account", "FAC-BMS-01", "Access", "High", "Dale Whitford", 200, 1, "Account enabled on request only"),
    ("Shared admin account on the lab firewall", "LAB-FW-01", "Access", "Medium", "Dale Whitford", 150, 1, "Password in the vault, rotated monthly"),
    ("30-day log retention on the marketing site", "MKT-WEB-01", "Logging", "Low", "Dale Whitford", 95, 0, ""),
    ("Java 8 on the billing batch server", "BILL-BATCH-03", "Patching", "High", "Kenji Mori", 380, 3, "No inbound internet; host firewall"),
    ("Delayed CVE patch on the VPN gateway", "VPN-GW-02", "Patching", "High", "Marcus Lee", 60, 0, "Vulnerable feature turned off"),
    ("TLS 1.0 for a legacy partner API", "API-PARTNER-01", "Encryption", "Medium", "Kenji Mori", 330, 3, "Partner IP allow-list"),
    ("Local admin rights for finance analysts", "FIN-WS (group)", "Endpoint", "Medium", "Ruth Adler", 120, 1, "EDR in block mode"),
    ("Open SMB from the data warehouse to reporting", "DW-01", "Network", "Medium", "Daniel Cho", 40, 0, "Restricted to two hosts"),
    ("EDR excluded on CAD workstations", "ENG-CAD (group)", "Endpoint", "Medium", "Felix Wagner", 85, 0, "Application allow-listing"),
    ("Unsupported Oracle 11g for the ERP", "ERP-DB-01", "Patching", "High", "Daniel Cho", 500, 5, "Database firewall; quarterly access review"),
    ("Public read on the docs site bucket", "DOCS-CDN-01", "Network", "Low", "Owen Price", 10, 0, "Public content only, checked weekly"),
    ("Service account password never expires", "svc-backup", "Access", "Medium", "Marcus Lee", 250, 2, "Interactive sign-in blocked"),
    ("No disk encryption on store tablets", "RET-TAB (group)", "Encryption", "Medium", "Kira Nolan", 88, 0, "Remote wipe enabled"),
    ("Plant network syslog not forwarded", "OT-SW-04", "Logging", "Medium", "Hugo Lam", 175, 1, "Local logs kept 14 days"),
    ("Delayed Citrix gateway patch", "CTX-01", "Patching", "High", "Marcus Lee", 100, 0, "WAF rule for the known exploit"),
    ("Weak password policy on the legacy HR app", "HR-LEGACY-01", "Access", "Medium", "Jordan Ellis", 200, 2, "Behind SSO for most users"),
    ("Any-any firewall rule for a data center migration", "DC-FW-02", "Network", "High", "Marcus Lee", 140, 1, "Rule logged and reviewed weekly"),
    ("USB storage allowed for the video team", "MKT-VID (group)", "Endpoint", "Low", "Ana Silva", 30, 0, "Encrypted drives issued"),
    ("Printer firmware behind on patches", "PRN (fleet)", "Patching", "Low", "Hugo Lam", 270, 2, "Printer VLAN"),
    ("No WAF on the careers site", "HR-CAREERS", "Network", "Medium", "Jordan Ellis", 70, 0, "Static pages only"),
    ("Device management console exposed to the internet", "MDM-01", "Network", "High", "Felix Wagner", 92, 0, "Admin MFA"),
    ("Shared support mailbox without MFA", "support@", "Access", "Medium", "Ivy Chen", 45, 0, "Conditional access by location"),
    ("Audit logging off on a development database", "DEV-DB-02", "Logging", "Low", "Leo Grant", 190, 1, "No production data"),
    ("Vendor VPN without a device check", "VPN-VENDOR", "Access", "High", "Kenji Mori", 15, 0, "Vendor accounts time-boxed"),
    ("Legacy FTP for bank lockbox files", "FIN-FTP-01", "Encryption", "High", "Ruth Adler", 400, 4, "Dedicated line to the bank"),
    ("Delayed kernel patch on build servers", "BUILD (fleet)", "Patching", "Medium", "Felix Wagner", 50, 0, "No inbound internet"),
]

def status(days_left):
    if days_left < 0: return "expired"
    if days_left <= 14: return "due"
    if days_left <= 30: return "soon"
    return "ok"

EX = []
for i, (title, system, cat, risk, owner, age, ren, comp) in enumerate(X):
    opened = AS_OF - timedelta(days=age)
    expiry = opened + timedelta(days=CYCLE * (ren + 1))
    cycle_start = expiry - timedelta(days=CYCLE)
    days_left = (expiry - AS_OF).days
    rem = []
    for d in REMIND:
        dt = expiry - timedelta(days=d)
        if cycle_start <= dt <= AS_OF:
            rem.append({"date": dt.isoformat(), "kind": "owner", "label": f"{d} days before expiry" if d else "Expiry day", "to": owner,
                        "delivered": PEOPLE[owner]["active"]})
    k = 1
    while expiry + timedelta(days=7 * k) <= AS_OF:
        rem.append({"date": (expiry + timedelta(days=7 * k)).isoformat(), "kind": "escalation", "label": f"Escalation, week {k} after expiry", "to": APPROVER, "delivered": True}); k += 1
    EX.append({"id": f"EX-{301 + i}", "title": title, "system": system, "category": cat, "risk": risk, "owner": owner, "approver": APPROVER,
               "opened": opened.isoformat(), "renewals": ren, "expiry": expiry.isoformat(), "days_left": days_left, "age_days": age,
               "status": status(days_left), "compensating": comp, "reminders": rem})

# ------------------------------------------------------------------ derived
cnt = lambda f: sum(1 for e in EX if f(e))
expired = [e for e in EX if e["status"] == "expired"]
perm = [e for e in EX if e["renewals"] >= 3]
left = [e for e in EX if not PEOPLE[e["owner"]]["active"]]
allrem = [r for e in EX for r in e["reminders"]]
summary = {
    "open": len(EX), "expired": len(expired), "due": cnt(lambda e: e["status"] == "due"), "soon": cnt(lambda e: e["status"] == "soon"), "ok": cnt(lambda e: e["status"] == "ok"),
    "expired_high": cnt(lambda e: e["status"] == "expired" and e["risk"] == "High"),
    "renewed_3plus": len(perm), "renewed_3plus_avg_age_days": R0(sum(e["age_days"] for e in perm) / len(perm)),
    "renewed_3plus_avg_age_months": R1(sum(e["age_days"] for e in perm) / len(perm) / 30.4),
    "oldest_id": max(EX, key=lambda e: e["age_days"])["id"], "oldest_age_days": max(e["age_days"] for e in EX),
    "median_age_days": sorted(e["age_days"] for e in EX)[len(EX) // 2 - 1: len(EX) // 2 + 1],
    "owner_left": len(left), "owner_left_name": "Dale Whitford",
    "reminders_sent": len(allrem), "reminders_bounced": sum(1 for r in allrem if not r["delivered"]),
    "escalations": sum(1 for r in allrem if r["kind"] == "escalation"),
    "reminders_on_expired": sum(len(e["reminders"]) for e in expired),
    "high": cnt(lambda e: e["risk"] == "High"),
}
summary["median_age_days"] = R1(sum(summary["median_age_days"]) / 2)
by_cat = {}
for e in EX:
    c = by_cat.setdefault(e["category"], {"count": 0, "expired": 0, "renewed_3plus": 0})
    c["count"] += 1; c["expired"] += e["status"] == "expired"; c["renewed_3plus"] += e["renewals"] >= 3
D = {"created_by": "Aby Rao", "as_of": AS_OF.isoformat(), "cycle_days": CYCLE, "remind_days": REMIND, "approver": APPROVER, "people": PEOPLE, "exceptions": EX}
exp = {"summary": summary, "by_category": by_cat, "status": {e["id"]: [e["expiry"], e["days_left"], e["status"], len(e["reminders"])] for e in EX}}
os.makedirs(os.path.join(ROOT, "data"), exist_ok=True)
json.dump(D, open(os.path.join(ROOT, "data", "exceptions.json"), "w"), indent=1, ensure_ascii=False)
json.dump(exp, open(os.path.join(ROOT, "data", "expected.json"), "w"), indent=1, ensure_ascii=False)
print(json.dumps(summary, indent=1)); print(json.dumps(by_cat))
