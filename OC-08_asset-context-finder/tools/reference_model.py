# Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
"""OC-08 reference model: asset context finder.
Builds what 10 sources say about 12 demo assets, reconciles each field by source authority, and writes
data/assets.json (sources and claims) and data/expected.json (every answer the page must reproduce).
All hosts, IPs, people, and suppliers are fictional (documentation IP ranges and example.com).

Usage: python3 tools/reference_model.py data
"""
import json, sys
from datetime import date

AS_OF = date(2026, 12, 2)
AGE = lambda d: (AS_OF - date.fromisoformat(d)).days

SOURCES = [
    # id, name, what it knows, minutes to look it up by hand, freshness of its data
    ("cmdb", "CMDB", "Configuration items, owners, status", 5),
    ("dns", "DNS", "Hostname and address records", 2),
    ("cloud", "Cloud inventory", "Instances, tags, running state", 6),
    ("ipam", "IP address management", "Subnet allocations and environments", 3),
    ("idp", "Identity provider", "App catalog and app owners", 4),
    ("asm", "Attack surface scan", "Internet-exposed ports and services", 5),
    ("flows", "Flow logs", "Traffic seen in the last 7 days", 6),
    ("hr", "HR directory", "Employment status and managers", 3),
    ("proc", "Procurement", "Suppliers, contracts, SOC 2 status", 4),
    ("bia", "Business impact analysis", "Criticality and data held", 3),
]
SRC = {s[0]: dict(id=s[0], name=s[1], knows=s[2], minutes=s[3]) for s in SOURCES}

FIELDS = [
    ("hostname", "Hostname", ["dns", "cloud", "cmdb"]),
    ("ips", "IP addresses", ["dns", "cloud", "ipam", "cmdb"]),
    ("environment", "Environment", ["cloud", "ipam", "cmdb"]),
    ("status", "Status", ["flows", "cloud", "cmdb"]),
    ("service", "Business service", ["idp", "cloud", "cmdb"]),
    ("criticality", "Criticality", ["bia", "cmdb"]),
    ("owner", "Owner", ["idp", "cmdb"]),
    ("owner_status", "Owner status", ["hr"]),
    ("data", "Data held", ["bia", "cmdb"]),
    ("exposure", "Internet exposure", ["asm"]),
    ("supplier", "Supplier", ["proc", "idp", "cmdb"]),
    ("last_seen", "Last seen", ["flows", "cloud"]),
]
FIELD_LABEL = {f[0]: f[1] for f in FIELDS}

PEOPLE = {
    "Dale Whitford": dict(status="Left the company", since="2026-08-03", manager="Priya Nair", manager_title="Director, Payroll Systems", phone="x4417"),
    "Priya Nair": dict(status="Active", manager="VP Payroll", manager_title="VP Payroll", phone="x4410"),
    "Marcus Lee": dict(status="Active", manager="Director, IT Infrastructure", manager_title="Director, IT Infrastructure", phone="x2201"),
    "Jen Alvarez": dict(status="Active", manager="VP Sales Operations", manager_title="VP Sales Operations", phone="x3302"),
    "Tom Becker": dict(status="Active", manager="VP Customer Support", manager_title="VP Customer Support", phone="x5120"),
    "Ana Ruiz": dict(status="Active", manager="VP Engineering", manager_title="VP Engineering", phone="x6011"),
    "Sam Okoye": dict(status="On leave", since="2026-11-10", manager="Director, IT Infrastructure", manager_title="Director, IT Infrastructure", phone="x2215"),
    "Lena Fischer": dict(status="Active", manager="CISO", manager_title="CISO", phone="x7001"),
    "Ravi Shah": dict(status="Active", manager="VP Marketing", manager_title="VP Marketing", phone="x3410"),
    "Facilities team": dict(status="Team", manager="Facilities Manager", manager_title="Facilities Manager", phone="x1000"),
}
SUPPLIERS = {  # from BC-07's vendor register
    "PayCadence": dict(contract="Payroll processing", renewal="2027-01-15", soc2="Reviewed: renew with conditions (2 gaps on our side)"),
    "Orbital CRM": dict(contract="Customer relationship management", renewal="2027-08-01", soc2="On file, not reviewed"),
    "Helix": dict(contract="Contact center telephony (Helix Voice)", renewal="2027-03-01", soc2="Hold: report doesn't cover Helix Voice"),
    "CloudVault Backup": dict(contract="Backup for HR file shares", renewal="2027-02-09", soc2="Hold: report 14 months old"),
    "Brightline Benefits": dict(contract="Benefits administration", renewal="2027-06-30", soc2="On file, not reviewed"),
    "NimbusCloud": dict(contract="Infrastructure hosting", renewal="2027-09-30", soc2="On file, not reviewed"),
}
SERVICES = {  # revenue or cost per hour of downtime, from the business impact analysis (OC-03's 14 services)
    "Payroll": 41000, "Customer Portal": 68000, "CRM": 22000, "Contact Center": 31000, "Benefits": 6000,
    "Backups": 12000, "Identity": 95000, "Engineering": 4000, "Office": 500, "Marketing Web": 9000, "Security": 15000,
}

# Each asset: the truth, which sources hold a record (with days since it was updated), and what each source says differently.
A = [
    dict(id="A01", truth=dict(hostname="PAY-SFTP-01", ips=["10.42.8.17", "203.0.113.24"], environment="Production", status="Active", service="Payroll",
                              criticality="Tier 1", owner="Dale Whitford", data="Payroll files: SSNs, bank accounts", exposure="TCP 22 (SFTP) open to the internet",
                              supplier="PayCadence", last_seen="Today, 02:06"),
         what="The file-transfer server that sends payroll files to PayCadence every pay cycle.",
         sources=dict(cmdb=412, dns=3, cloud=0, ipam=40, idp=60, asm=1, flows=0, hr=0, proc=30, bia=120),
         differ=dict(cmdb=dict(hostname="FTP-LEGACY-02", status="Decommissioned", owner="Infrastructure team", ips=["10.42.8.17"], service="Payroll"),
                     ipam=dict(ips=["10.42.8.17"]), dns=dict(), cloud=dict(ips=["10.42.8.17"]), asm=dict(ips=["203.0.113.24"])),
         query_examples=["10.42.8.17", "203.0.113.24", "PAY-SFTP-01", "paysftp"]),
    dict(id="A02", truth=dict(hostname="crm-api", ips=["10.20.3.11", "10.20.3.12"], environment="Production", status="Active", service="CRM",
                              criticality="Tier 2", owner="Jen Alvarez", data="Customer contacts and deals", exposure="None (internal)", supplier="Orbital CRM", last_seen="Today, 01:58"),
         what="The integration API that syncs orders into Orbital CRM. Two load-balanced nodes.",
         sources=dict(cmdb=45, dns=2, cloud=0, ipam=60, idp=20, flows=0, hr=0, proc=30, bia=90),
         differ=dict(), query_examples=["crm-api"]),
    dict(id="A03", truth=dict(hostname="cust-portal-web", ips=["10.30.1.20", "198.51.100.40"], environment="Production", status="Active", service="Customer Portal",
                              criticality="Tier 1", owner="Tom Becker", data="Customer accounts and order history", exposure="TCP 443 behind the web application firewall",
                              supplier="NimbusCloud", last_seen="Today, 02:05"),
         what="The web front end customers sign in to.",
         sources=dict(cmdb=20, dns=1, cloud=0, ipam=30, idp=15, asm=1, flows=0, hr=0, proc=30, bia=60),
         differ=dict(cmdb=dict(ips=["10.30.1.20"]), cloud=dict(ips=["10.30.1.20"]), ipam=dict(ips=["10.30.1.20"]), asm=dict(ips=["198.51.100.40"])),
         query_examples=["cust-portal-web", "198.51.100.40"]),
    dict(id="A04", truth=dict(hostname="build-ci-03", ips=["10.50.7.9", "203.0.113.77"], environment="Development", status="Active", service="Engineering",
                              criticality="Tier 3", owner="Ana Ruiz", data="Source code and build secrets", exposure="TCP 8080 (build console) open to the internet",
                              supplier="", last_seen="Today, 01:40"),
         what="A build server for the mobile app team.",
         sources=dict(cmdb=200, dns=10, cloud=0, ipam=200, idp=40, asm=1, flows=0, hr=0, bia=300),
         differ=dict(cmdb=dict(owner="Ana Ruiz", ips=["10.50.7.9"]), cloud=dict(ips=["10.50.7.9"]), ipam=dict(ips=["10.50.7.9"]), asm=dict(ips=["203.0.113.77"])),
         query_examples=["build-ci-03", "203.0.113.77"]),
    dict(id="A05", truth=dict(hostname="vault-bkp-01", ips=["10.42.9.5"], environment="Production", status="Active", service="Backups",
                              criticality="Tier 1", owner="Sam Okoye", data="Backups of HR file shares", exposure="None (internal)", supplier="CloudVault Backup", last_seen="Today, 02:00"),
         what="The backup appliance that ships HR file shares to CloudVault.",
         sources=dict(cmdb=30, dns=5, cloud=0, ipam=30, idp=50, flows=0, hr=0, proc=30, bia=150),
         differ=dict(), query_examples=["vault-bkp-01", "10.42.9.5"]),
    dict(id="A06", truth=dict(hostname="helix-voice-gw", ips=["10.60.2.14"], environment="Production", status="Active", service="Contact Center",
                              criticality="Tier 2", owner="Tom Becker", data="Call recordings, customer phone numbers", exposure="UDP 5060 (SIP) to Helix only", supplier="Helix", last_seen="Today, 02:06"),
         what="The gateway that connects the contact center to Helix Voice.",
         sources=dict(cmdb=60, dns=4, cloud=0, ipam=60, idp=25, asm=1, flows=0, hr=0, proc=30, bia=100),
         differ=dict(), query_examples=["Helix Voice", "helix-voice-gw"]),
    dict(id="A07", truth=dict(hostname="brightline-sso", ips=[], environment="SaaS", status="Active", service="Benefits",
                              criticality="Tier 2", owner="Priya Nair", data="Benefit elections and dependents", exposure="SaaS (vendor-hosted)", supplier="Brightline Benefits", last_seen="Today, 01:30"),
         what="The single sign-on app for Brightline's benefits portal. No servers of ours.",
         sources=dict(idp=10, hr=0, proc=30, bia=200, cmdb=90),
         differ=dict(cmdb=dict(owner="Dale Whitford")), query_examples=["Brightline Benefits", "brightline"]),
    dict(id="A08", truth=dict(hostname="kv-prod-01", ips=["10.10.0.8"], environment="Production", status="Active", service="Identity",
                              criticality="Tier 1", owner="Lena Fischer", data="Encryption keys and service credentials", exposure="None (internal)", supplier="NimbusCloud", last_seen="Today, 02:06"),
         what="The production key vault. A crown jewel.",
         sources=dict(cmdb=10, dns=1, cloud=0, ipam=20, idp=10, flows=0, hr=0, proc=30, bia=30),
         differ=dict(), query_examples=["kv-prod-01"]),
    dict(id="A09", truth=dict(hostname="prn-floor3-02", ips=["10.40.2.33"], environment="Office", status="Active", service="Office",
                              criticality="Tier 4", owner="Facilities team", data="None", exposure="None (internal)", supplier="", last_seen="Today, 01:12"),
         what="A third-floor printer.",
         sources=dict(cmdb=500, dns=30, ipam=500, flows=0, bia=700),
         differ=dict(), query_examples=["10.40.2.33"]),
    dict(id="A10", truth=dict(hostname="www-marketing", ips=["10.70.1.4", "192.0.2.10"], environment="Production", status="Active", service="Marketing Web",
                              criticality="Tier 3", owner="Ravi Shah", data="Public content only", exposure="TCP 443 behind the web application firewall", supplier="NimbusCloud", last_seen="Today, 02:04"),
         what="The public marketing website.",
         sources=dict(cmdb=100, dns=1, cloud=0, ipam=100, asm=1, flows=0, hr=0, proc=30, bia=200),
         differ=dict(cmdb=dict(ips=["10.70.1.4"]), cloud=dict(ips=["10.70.1.4"]), ipam=dict(ips=["10.70.1.4"]), asm=dict(ips=["192.0.2.10"])),
         query_examples=["www-marketing"]),
    dict(id="A11", truth=dict(hostname="siem-collector-2", ips=["10.11.4.21"], environment="Production", status="Stopped", service="Security",
                              criticality="Tier 2", owner="Marcus Lee", data="Security logs", exposure="None (internal)", supplier="", last_seen="9 days ago"),
         what="A log collector for the SIEM. It stopped sending 9 days ago.",
         sources=dict(cmdb=40, dns=3, cloud=0, ipam=40, flows=9, hr=0, bia=120),
         differ=dict(cmdb=dict(status="Active"), flows=dict(status="No traffic in 7 days")), query_examples=["siem-collector-2", "10.11.4.21"]),
    dict(id="A12", truth=dict(hostname="pay-db-01", ips=["10.42.8.40"], environment="Production", status="Active", service="Payroll",
                              criticality="Tier 1", owner="Priya Nair", data="Payroll records: salaries, SSNs, bank accounts", exposure="None (internal)", supplier="", last_seen="Today, 02:06"),
         what="The payroll database. PAY-SFTP-01 reads from it.",
         sources=dict(cmdb=15, dns=2, cloud=0, ipam=15, idp=20, flows=0, hr=0, bia=40),
         differ=dict(), query_examples=["pay-db-01"]),
]
EDGES = [("A01", "A12", "reads payroll files from"), ("A01", "PayCadence", "sends files to"), ("A05", "CloudVault Backup", "ships backups to"),
         ("A02", "Orbital CRM", "syncs with"), ("A03", "A08", "gets secrets from"), ("A12", "A08", "gets secrets from"), ("A06", "Helix", "routes calls to"),
         ("A04", "A08", "gets secrets from"), ("A11", "A08", "collects logs from")]

# What each source can tell us (fields it carries).
CARRIES = {"cmdb": ["hostname", "ips", "environment", "status", "service", "criticality", "owner", "data", "supplier"], "dns": ["hostname", "ips"],
           "cloud": ["hostname", "ips", "environment", "status", "service", "last_seen"], "ipam": ["ips", "environment"], "idp": ["service", "owner", "supplier"],
           "asm": ["exposure", "ips"], "flows": ["status", "last_seen"], "hr": ["owner_status"], "proc": ["supplier"], "bia": ["criticality", "data"]}


def owner_status(name):
    p = PEOPLE.get(name)
    if not p: return "Unknown"
    return p["status"] + (" (" + p["since"] + ")" if p.get("since") else "")


def claims(a):
    out = []
    for s, age in a["sources"].items():
        for f in CARRIES[s]:
            if f == "owner_status":
                v = owner_status(a["truth"]["owner"])
            else:
                v = a["differ"].get(s, {}).get(f, a["truth"].get(f))
            if v in (None, "", []):
                continue
            if f == "environment" and s == "ipam" and a["truth"]["environment"] == "SaaS":
                continue
            out.append(dict(source=s, field=f, value=v, age=age))
    return out


def norm(v):
    return json.dumps(sorted(v)) if isinstance(v, list) else str(v)


def reconcile(a):
    cs = claims(a)
    fields = []
    for fid, label, order in FIELDS:
        fc = [c for c in cs if c["field"] == fid]
        if not fc:
            fields.append(dict(field=fid, value=None, source=None, confidence="none", conflict=False, claims=[]))
            continue
        if fid == "ips":  # addresses: the union of what DNS, cloud, IPAM, and attack surface see
            vals = sorted({ip for c in fc for ip in c["value"]})
            chosen = dict(source="dns" if any(c["source"] == "dns" for c in fc) else fc[0]["source"], value=vals)
            distinct = {norm(c["value"]) for c in fc if c["source"] in ("dns", "cmdb")} if any(c["source"] == "cmdb" for c in fc) and any(c["source"] == "dns" for c in fc) else set()
            conflict = False
        else:
            chosen = next(c for s in order for c in fc if c["source"] == s)
            distinct = {norm(c["value"]) for c in fc}
            conflict = len(distinct) > 1
        stale = min(c["age"] for c in fc if c["source"] == chosen["source"]) > 180
        conf = "high" if not conflict and not stale else "medium" if not stale else "low"
        fields.append(dict(field=fid, value=chosen["value"], source=chosen["source"], confidence=conf, conflict=conflict,
                           claims=[dict(source=c["source"], value=c["value"], age=c["age"]) for c in fc]))
    srcs = sorted(a["sources"].keys(), key=lambda s: [x[0] for x in SOURCES].index(s))
    owner = a["truth"]["owner"]
    person = PEOPLE.get(owner, {})
    call = []
    if person.get("status") in ("Left the company", "On leave"):
        call.append(dict(name=person["manager"], why=f"{owner}'s manager ({person['manager_title']}); {owner} is {person['status'].lower()}", phone=PEOPLE.get(person["manager"], {}).get("phone", "")))
    else:
        call.append(dict(name=owner, why="Owner of " + a["truth"]["hostname"], phone=person.get("phone", "")))
    sup = a["truth"]["supplier"]
    if sup in SUPPLIERS:
        call.append(dict(name=sup, why="Supplier: " + SUPPLIERS[sup]["contract"], phone=""))
    return dict(id=a["id"], hostname=a["truth"]["hostname"], what=a["what"], sources=srcs, fields=fields,
                conflicts=[f["field"] for f in fields if f["conflict"]], manual_minutes=sum(SRC[s]["minutes"] for s in srcs),
                call=call, downtime_per_hour=SERVICES[a["truth"]["service"]])


def lookup(q):
    ql = q.strip().lower()
    if not ql: return []
    hits = []
    for a in A:
        t = a["truth"]
        names = [t["hostname"].lower(), t["service"].lower(), (t["supplier"] or "").lower()] + [x.lower() for x in a["query_examples"]]
        if ql in [ip for ip in t["ips"]] or ql in [ip for c in claims(a) if c["field"] == "ips" for ip in c["value"]]:
            hits.append(a["id"])
        elif any(ql == n for n in names) or any(len(ql) >= 4 and ql in n for n in names):
            hits.append(a["id"])
    return hits


def main(out):
    R = {a["id"]: reconcile(a) for a in A}
    tests = {q: lookup(q) for q in ["10.42.8.17", "203.0.113.24", "10.99.1.250", "crm-api", "Helix Voice", "payroll", "sftp", "pay-db-01", ""]}
    data = dict(created_by="Aby Rao", as_of=AS_OF.isoformat(), sources=[SRC[s[0]] for s in SOURCES], fields=[dict(id=f[0], label=f[1], authority=f[2]) for f in FIELDS],
                carries=CARRIES, people=PEOPLE, suppliers=SUPPLIERS, services=SERVICES, assets=A, edges=EDGES)
    expected = dict(created_by="Aby Rao", results={k: dict(hostname=v["hostname"], conflicts=v["conflicts"], manual_minutes=v["manual_minutes"], sources=v["sources"],
                                                          values={f["field"]: f["value"] for f in v["fields"]}, confidence={f["field"]: f["confidence"] for f in v["fields"]},
                                                          call=[c["name"] for c in v["call"]]) for k, v in R.items()},
                    lookups=tests)
    for name, obj in (("assets", data), ("expected", expected)):
        with open(f"{out}/{name}.json", "w") as f:
            json.dump(obj, f, indent=1); f.write("\n")
    for k, v in R.items():
        print(k, v["hostname"], "| conflicts:", v["conflicts"], "| manual", v["manual_minutes"], "min over", len(v["sources"]), "sources | call:", [c["name"] for c in v["call"]],
              "| conf:", "".join(f["confidence"][0] for f in v["fields"]))
    print("lookups:", tests)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "data")
