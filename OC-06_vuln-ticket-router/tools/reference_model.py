# Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
"""OC-06 reference model: vulnerability ticket router.
Routes this week's 46 fictional scanner findings to the team that can fix them, groups them into one ticket per
team and fix, sets priority and due date, and compares with the scanner's default (route by subnet owner).
Writes data/router.json and data/expected.json. Hosts, CVE numbers, people, and teams are fictional.

Usage: python3 tools/reference_model.py data
"""
import json, sys
from datetime import date, timedelta

AS_OF = date(2026, 12, 2)
TEAMS = [
    dict(id="PLAT", name="Platform", lead="Kenji Mori", queue="PLAT"),
    dict(id="WEB", name="Customer apps", lead="Rachel Stone", queue="WEB"),
    dict(id="PAY", name="Payroll systems", lead="Priya Nair", queue="PAYSYS"),
    dict(id="DATA", name="Data platform", lead="Omar Haddad", queue="DATA"),
    dict(id="NET", name="Network", lead="Owen Park", queue="NET"),
    dict(id="INFRA", name="Infrastructure", lead="Marcus Lee", queue="INFRA"),
    dict(id="EUC", name="End-user computing", lead="Bea Lopez", queue="EUC"),
    dict(id="TRIAGE", name="Vulnerability triage", lead="Nadia Cole", queue="VULN"),
]
PEOPLE = {"Dale Whitford": dict(status="Left the company", since="2026-08-03", manager="Priya Nair"), "Sam Okoye": dict(status="On leave", since="2026-11-10", manager="Marcus Lee")}

# id, host, class, owner, owner team, internet-facing, repo (for app dependencies)
ASSETS = [
    ("A01", "k8s-prod-node-01", "k8s-node", "Kenji Mori", "PLAT", False, None),
    ("A02", "k8s-prod-node-02", "k8s-node", "Kenji Mori", "PLAT", False, None),
    ("A03", "k8s-prod-node-03", "k8s-node", "Kenji Mori", "PLAT", False, None),
    ("A04", "k8s-prod-node-04", "k8s-node", "Kenji Mori", "PLAT", False, None),
    ("A05", "build-ci-03", "server", "Ana Ruiz", "PLAT", True, None),
    ("A06", "crm-api-1", "server", "Jen Alvarez", "WEB", False, "crm-sync"),
    ("A07", "crm-api-2", "server", "Jen Alvarez", "WEB", False, "crm-sync"),
    ("A08", "cust-portal-web", "server", "Tom Becker", "WEB", True, "customer-portal"),
    ("A09", "www-marketing", "server", "Ravi Shah", "WEB", True, "marketing-cms"),
    ("A10", "pay-app-01", "server", "Priya Nair", "PAY", False, "payroll-api"),
    ("A11", "pay-db-01", "server", "Priya Nair", "PAY", False, None),
    ("A12", "PAY-SFTP-01", "server", "Dale Whitford", "PAY", True, None),
    ("A13", "siem-collector-2", "server", "Marcus Lee", "INFRA", False, None),
    ("A14", "vault-bkp-01", "server", "Sam Okoye", "INFRA", False, None),
    ("A15", "etl-worker-01", "server", "Omar Haddad", "DATA", False, None),
    ("A16", "etl-worker-02", "server", "Omar Haddad", "DATA", False, None),
    ("A17", "warehouse-db", "server", "Omar Haddad", "DATA", False, None),
    ("A18", "kv-prod-01", "server", "Kenji Mori", "PLAT", False, None),
    ("A19", "helix-voice-gw", "server", "Owen Park", "NET", False, None),
    ("A20", "vpn-gw-01", "appliance", "Owen Park", "NET", True, None),
    ("A21", "vpn-gw-02", "appliance", "Owen Park", "NET", True, None),
    ("A22", "edge-fw-01", "appliance", "Owen Park", "NET", True, None),
] + [("L%02d" % i, "LT-%04d" % (4100 + i * 37), "laptop", "Assigned user", "EUC", False, None) for i in range(1, 13)]
REPOS = {"crm-sync": "WEB", "customer-portal": "WEB", "marketing-cms": "WEB", "payroll-api": "PAY"}

FAMILIES = [
    dict(id="F1", title="OpenSSL in the base-node container image", cve="CVE-2026-31410", severity="High", kev=False, component="container-image",
         fix="Rebuild on base-node:2026.11 (OpenSSL 3.0.15) and redeploy.",
         guide=["Bump the base image tag to base-node:2026.11 in the shared Dockerfile.", "Rebuild and redeploy every service built on it; the scanner lists them on this ticket.", "Verify: the image scan shows OpenSSL 3.0.15 or later."],
         assets=["A01", "A02", "A03", "A04", "A05", "A06", "A07", "A08"]),
    dict(id="F2", title="Linux kernel privilege escalation", cve="CVE-2026-28877", severity="High", kev=False, component="os",
         fix="Install kernel 6.6.58 and reboot in the next maintenance window.",
         guide=["Install kernel 6.6.58 from the internal mirror.", "Reboot in the next maintenance window; drain clustered nodes first.", "Verify: uname -r shows 6.6.58 or later."],
         assets=["A11", "A13", "A14", "A15", "A16", "A17", "A18", "A12", "A09", "A19"]),
    dict(id="F3", title="fastjson-lite deserialization in application code", cve="CVE-2026-30092", severity="Critical", kev=False, component="app-dependency",
         fix="Upgrade fastjson-lite to 1.4.7 in each repository and release.",
         guide=["Upgrade fastjson-lite to 1.4.7 in the repository's dependency file.", "Run the test suite and release through the normal pipeline.", "Verify: the dependency scan on the release shows 1.4.7."],
         assets=["A10", "A06", "A07", "A08", "A09"]),
    dict(id="F4", title="Weak TLS protocols and ciphers", cve="", severity="Medium", kev=False, component="config",
         fix="Disable TLS 1.0 and 1.1 and CBC cipher suites.",
         guide=["Set the minimum protocol to TLS 1.2 and remove CBC cipher suites.", "Reload the service; no restart needed for most proxies.", "Verify: an external TLS test grades A."],
         assets=["A08", "A09", "A19"]),
    dict(id="F5", title="VPN and firewall firmware remote code execution", cve="CVE-2026-27741", severity="Critical", kev=True, component="firmware",
         fix="Upgrade firmware to 9.4.3; on CISA's Known Exploited Vulnerabilities list.",
         guide=["Upgrade to firmware 9.4.3 on the standby unit, fail over, then upgrade the primary.", "Check the vendor's compromise indicators before and after.", "Verify: the management console shows 9.4.3 on every unit."],
         assets=["A20", "A21", "A22"]),
    dict(id="F6", title="Browser update", cve="CVE-2026-33015", severity="High", kev=False, component="endpoint-app",
         fix="Push browser 131.0.2 through device management.",
         guide=["Approve browser 131.0.2 in device management for the pilot ring, then everyone.", "Force a restart prompt after 24 hours.", "Verify: the device report shows 131.0.2 on every listed laptop."],
         assets=["L%02d" % i for i in range(1, 13)]),
    dict(id="F7", title="PostgreSQL minor version out of support", cve="CVE-2026-29954", severity="Medium", kev=False, component="db",
         fix="Upgrade PostgreSQL to 16.6.",
         guide=["Upgrade the replica to 16.6, fail over, then upgrade the old primary.", "Run the application's smoke tests after failover.", "Verify: SELECT version() shows 16.6."],
         assets=["A11", "A17"]),
    dict(id="F8", title="SSH allows passwords and SHA-1 MACs", cve="", severity="Medium", kev=False, component="config",
         fix="Turn off password authentication and SHA-1 MACs in sshd.",
         guide=["Set PasswordAuthentication no and remove hmac-sha1 from MACs in sshd_config.", "Confirm key-based access works from a second session before closing the first.", "Verify: ssh -Q mac on the server lists no SHA-1 MACs."],
         assets=["A12", "A05"]),
    dict(id="F9", title="Build server plugin remote code execution", cve="CVE-2026-32208", severity="Critical", kev=False, component="server-app",
         fix="Update the pipeline plugin to 3.12.1 and restrict the build console to the VPN.",
         guide=["Update the pipeline plugin to 3.12.1 and restart the build server.", "Restrict TCP 8080 to the VPN range (see OC-08's exposure finding).", "Verify: the plugin manager shows 3.12.1; the console isn't reachable from outside."],
         assets=["A05"]),
]
RULES = [
    dict(id="R1", title="Container image → Platform", text="Platform builds and owns every base image, so image findings go to Platform wherever the container runs."),
    dict(id="R2", title="Application dependency → the team that owns the repository", text="The code has to change, so the ticket goes to the repository owner, not the host owner."),
    dict(id="R3", title="Network appliance → Network", text="Firewalls, VPN gateways, and other appliances are patched by Network."),
    dict(id="R4", title="Laptop → End-user computing", text="Laptops are patched through device management by End-user computing."),
    dict(id="R5", title="Owner has left → Vulnerability triage", text="Nobody owns it. Triage finds the new owner; the old owner's manager is suggested."),
    dict(id="R6", title="Otherwise → the asset owner's team", text="From the CMDB and identity provider owner, checked against HR."),
]
SLA = {"P1": 7, "P2": 30, "P3": 60, "P4": 90}
MEDIAN_DAYS_LOST = 9  # last quarter: median days a misrouted ticket waited before the right team picked it up


def asset(aid):
    a = next(x for x in ASSETS if x[0] == aid)
    return dict(id=a[0], host=a[1], cls=a[2], owner=a[3], team=a[4], internet=a[5], repo=a[6])


def route(fam, a):
    if fam["component"] == "container-image": return "PLAT", "R1"
    if fam["component"] == "app-dependency" and a["repo"]: return REPOS[a["repo"]], "R2"
    if a["cls"] == "appliance": return "NET", "R3"
    if a["cls"] == "laptop": return "EUC", "R4"
    if PEOPLE.get(a["owner"], {}).get("status") == "Left the company": return "TRIAGE", "R5"
    return a["team"], "R6"


def default_route(a):  # the scanner's built-in rule: owner of the subnet
    return {"appliance": "NET", "laptop": "EUC"}.get(a["cls"], "INFRA")


def priority(fam, assets):
    sev, kev, net = fam["severity"], fam["kev"], any(a["internet"] for a in assets)
    if kev or (sev == "Critical" and net): return "P1"
    if sev == "Critical" or (sev == "High" and net): return "P2"
    if sev == "High" or (sev == "Medium" and net): return "P3"
    return "P4"


def main(out):
    findings, n = [], 0
    for fam in FAMILIES:
        for aid in fam["assets"]:
            n += 1
            a = asset(aid); team, rule = route(fam, a)
            findings.append(dict(id="V-%03d" % n, family=fam["id"], asset=aid, team=team, rule=rule, default=default_route(a)))
    tickets = []
    for fam in FAMILIES:
        teams = []
        for f in findings:
            if f["family"] == fam["id"] and f["team"] not in teams: teams.append(f["team"])
        for t in teams:
            fs = [f for f in findings if f["family"] == fam["id"] and f["team"] == t]
            p = priority(fam, [asset(f["asset"]) for f in fs])
            tickets.append(dict(key="%s-%d" % (next(x["queue"] for x in TEAMS if x["id"] == t), 0), family=fam["id"], team=t, findings=[f["id"] for f in fs],
                                priority=p, due=(AS_OF + timedelta(days=SLA[p])).isoformat()))
    counters = {}
    for tk in tickets:  # ticket numbers per queue, in creation order
        q = tk["key"].split("-")[0]; counters[q] = counters.get(q, 0) + 1; tk["key"] = "%s-%d" % (q, 400 + counters[q])
    mis = [f for f in findings if f["team"] != f["default"]]
    exp = dict(created_by="Aby Rao", findings=len(findings), tickets=len(tickets), queues=len({t["team"] for t in tickets}), misrouted=len(mis),
               days_lost=len(mis) * MEDIAN_DAYS_LOST,
               routes={f["id"]: [f["team"], f["rule"], f["default"]] for f in findings},
               ticket_list=[[t["key"], t["family"], t["team"], len(t["findings"]), t["priority"], t["due"]] for t in tickets],
               per_team={t["id"]: dict(router=sum(1 for f in findings if f["team"] == t["id"]), default=sum(1 for f in findings if f["default"] == t["id"]),
                                       tickets=sum(1 for k in tickets if k["team"] == t["id"])) for t in TEAMS},
               rule_hits={r["id"]: sum(1 for f in findings if f["rule"] == r["id"]) for r in RULES},
               priorities={p: sum(1 for t in tickets if t["priority"] == p) for p in SLA})
    data = dict(created_by="Aby Rao", as_of=AS_OF.isoformat(), teams=TEAMS, people=PEOPLE,
                assets=[asset(a[0]) for a in ASSETS], repos=REPOS, families=FAMILIES, rules=RULES, sla=SLA, median_days_lost=MEDIAN_DAYS_LOST, findings=findings)
    for name, obj in (("router", data), ("expected", exp)):
        with open(f"{out}/{name}.json", "w") as fh:
            json.dump(obj, fh, indent=1); fh.write("\n")
    print({k: exp[k] for k in ("findings", "tickets", "queues", "misrouted", "days_lost", "rule_hits", "priorities")})
    for t in exp["ticket_list"]: print(t)
    print({k: v for k, v in exp["per_team"].items()})


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "data")
