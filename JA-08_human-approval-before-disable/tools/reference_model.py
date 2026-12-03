# Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
"""JA-08 reference model: human approval before disabling executive or service accounts.
Policy (approved by the CISO in JA-07): the bot may still disable ordinary accounts on its own, but for any account on
the protected list (executives and business-critical service accounts) it contains and holds: it revokes sessions and
steps up MFA (people) or blocks the flagged source IP (services), then pages an approver.
Approvers: a service account's owner (IAM lead if it has none); an executive's account, the CISO (the CEO if it's the CISO's).
Nobody decides on their own account. Leaked credentials get 15 minutes, anomalies 60, before escalation.
Part 1 replays November's 46 actions from JA-07 under this policy. Part 2 is today's queue of held requests.
Every person, account, and number is fictional. Writes data/approval.json and data/expected.json."""
import json, math, os
R1 = lambda x: math.floor(x * 10 + 0.5) / 10
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
JA07 = json.load(open(os.path.join(ROOT, "..", "JA-07_disablement-action-log", "data", "actions.json")))

EXECS = ["Morgan Hale", "Dev Mehta", "Carla Ortiz", "Dana Brooks", "Marcus Webb", "Nina Patel", "Grace Kim", "Tom Becker", "Luis Romero",
         "Jamie Lin", "Ana Ruiz", "Elise Navarro", "Paul Okoye", "Rina Sato", "Victor Hale", "Joan Mercer", "Sam Whitaker", "Lena Ford"]
TITLES = {"Morgan Hale": "CEO", "Dev Mehta": "CISO", "Carla Ortiz": "VP Finance", "Nina Patel": "VP Corp Development", "Grace Kim": "General Counsel", "Marcus Webb": "VP Sales"}
# critical service accounts: name, system, owner (None = no owner of record)
SVC = [("PAY-SFTP-01", "Payroll file transfer to PayCadence", "Marcus Lee"), ("svc-build-runner", "Build and release pipeline", "Leo Grant"),
       ("svc-ci-deployer", "Production deployments", "Marcus Lee"), ("svc-backup", "Backup jobs", "Marcus Lee"), ("svc-report-etl", "Finance reporting loads", None),
       ("svc-erp-batch", "ERP nightly batch", "Daniel Cho"), ("svc-hr-sync", "HR to identity sync", "Jordan Ellis"), ("svc-billing", "Customer billing runs", "Kenji Mori"),
       ("svc-sso-bridge", "SSO bridge for legacy apps", "Marcus Lee"), ("svc-edr-api", "EDR integration", "Felix Wagner"), ("svc-siem-fwd", "Log forwarding", None),
       ("svc-dw-load", "Data warehouse loads", "Daniel Cho"), ("svc-api-partner", "Partner API gateway", "Kenji Mori"), ("svc-mail-relay", "Outbound mail relay", None),
       ("svc-cards-ledger", "Card ledger sync", "Ruth Adler"), ("FIN-FTP-01", "Bank lockbox transfer", "Ruth Adler"), ("svc-payments-gw", "Payment gateway", "Kenji Mori"),
       ("svc-k8s-ops", "Cluster operations", "Leo Grant"), ("svc-vault", "Secrets vault replication", "Marcus Lee"), ("svc-dns-update", "Dynamic DNS updates", None),
       ("svc-cdn-purge", "CDN cache purge", "Owen Price"), ("svc-crm-sync", "CRM sync", None), ("svc-ticketing", "Ticketing integration", "Ivy Chen"),
       ("svc-mdm", "Device management", "Felix Wagner"), ("svc-print", "Print server", "Hugo Lam"), ("svc-ot-hist", "Plant historian", "Hugo Lam"),
       ("svc-badge", "Badge system sync", None), ("svc-scan", "Vulnerability scanner", "Marcus Lee"), ("svc-patch", "Patch orchestration", "Felix Wagner"),
       ("svc-db-maint", "Database maintenance", "Daniel Cho"), ("svc-cert-renew", "Certificate renewal", "Marcus Lee"), ("svc-expense", "Expense export", None),
       ("svc-payroll-api", "Payroll API", "Ruth Adler"), ("svc-docs", "Docs site deploy", "Owen Price"), ("svc-support-bot", "Support chatbot", "Ivy Chen"),
       ("svc-analytics", "Product analytics", "Daniel Cho"), ("svc-ldap-sync", "Directory sync", None), ("svc-legal-hold", "Legal hold archive", "Grace Kim"),
       ("svc-dr-repl", "DR replication", "Marcus Lee"), ("svc-video", "Video encoding", "Ana Silva"), ("svc-lab", "Lab automation", None)]
SVCMAP = {s[0]: {"system": s[1], "owner": s[2]} for s in SVC}

# ---------------- part 1: replay November
replay = []
for a in JA07["actions"]:
    prot = a["account"] in SVCMAP or a["account"] in EXECS
    replay.append({"id": a["id"], "account": a["account"], "kind": a["kind"], "rule": a["rule"], "acted_at": a["acted_at"], "outcome": a["outcome"],
                   "restore_min": a["restore_min"], "protected": prot, "policy": "hold" if prot else "auto"})
held = [r for r in replay if r["policy"] == "hold"]
auto = [r for r in replay if r["policy"] == "auto"]

# ---------------- part 2: today's queue (Dec 2, 2026)
Q = [
    {"id": "H-01", "account": "svc-ci-deployer", "kind": "Service", "rule": "R3", "signal": "Access key found in a public GitHub repository 6 minutes ago", "flagged_min_ago": 6, "contain": "Source IPs blocked; key not yet revoked",
     "context": "Commit by a contractor to a personal repo at 14:02; key has deploy rights to production. No change ticket covers it.", "truth": "compromise"},
    {"id": "H-02", "account": "Carla Ortiz", "kind": "Executive", "rule": "R4", "signal": "Anomaly score 0.87: sign-in from Lisbon on a new laptop", "flagged_min_ago": 22, "contain": "Sessions revoked; MFA step-up required",
     "context": "Calendar shows the Lisbon customer visit Dec 1 to 4. The new laptop was issued by IT on Nov 28 (ticket IT-8812).", "truth": "benign"},
    {"id": "H-03", "account": "PAY-SFTP-01", "kind": "Service", "rule": "R4", "signal": "Anomaly score 0.90: connection from a new subnet", "flagged_min_ago": 41, "contain": "New subnet blocked; known subnet still allowed",
     "context": "Change CHG-2231 moves the payroll network to the new subnet tonight; approved by Marcus Lee.", "truth": "benign"},
    {"id": "H-04", "account": "Dev Mehta", "kind": "Executive", "rule": "R4", "signal": "Anomaly score 0.91: 14 failed MFA prompts in 3 minutes", "flagged_min_ago": 9, "contain": "Sessions revoked; MFA prompts paused",
     "context": "MFA fatigue pattern from an IP never seen for this account. Dev confirms by phone he didn't sign in.", "truth": "compromise"},
    {"id": "H-05", "account": "svc-report-etl", "kind": "Service", "rule": "R4", "signal": "Anomaly score 0.88: queries at 3x the usual volume", "flagged_min_ago": 74, "contain": "Rate-limited to the usual volume",
     "context": "Quarter close: Finance asked for a full reload on Dec 1 (ticket FIN-3390). No owner of record.", "truth": "benign"},
    {"id": "H-06", "account": "Nina Patel", "kind": "Executive", "rule": "R3", "signal": "Current password found in a breach feed", "flagged_min_ago": 18, "contain": "Sessions revoked; password reset forced",
     "context": "Password reused on a conference site breached Nov 30. No unusual sign-ins yet.", "truth": "compromise"},
]
SLA = {"R3": 15, "R4": 60}
def approver(q):
    if q["kind"] == "Service": return SVCMAP[q["account"]]["owner"] or "Chris Yoon"
    return "Morgan Hale" if q["account"] == "Dev Mehta" else "Dev Mehta"
def escalation(q, appr):
    if q["kind"] == "Service": return "Dev Mehta" if appr == "Chris Yoon" else "Chris Yoon"
    return "Morgan Hale" if appr == "Dev Mehta" else None
for q in Q:
    q["approver"] = approver(q); q["escalation"] = escalation(q, q["approver"]); q["sla_min"] = SLA[q["rule"]]; q["overdue"] = q["flagged_min_ago"] > q["sla_min"]
    q["owner"] = SVCMAP[q["account"]]["owner"] if q["kind"] == "Service" else None
    q["title"] = TITLES.get(q["account"], "") if q["kind"] == "Executive" else SVCMAP[q["account"]]["system"]

summary = {
    "nov_actions": len(replay), "nov_held": len(held), "nov_auto": len(auto),
    "nov_held_reversed": sum(r["outcome"] == "reversed" for r in held), "nov_held_true": sum(r["outcome"] != "reversed" for r in held),
    "nov_min_avoided": sum(r["restore_min"] for r in held), "nov_min_remaining": sum(r["restore_min"] for r in auto),
    "nov_reversed_remaining": sum(r["outcome"] == "reversed" for r in auto),
    "execs": len(EXECS), "services": len(SVC), "services_no_owner": sum(1 for s in SVC if s[2] is None),
    "protected": len(EXECS) + len(SVC),
    "queue": len(Q), "queue_overdue": sum(q["overdue"] for q in Q), "queue_compromise": sum(q["truth"] == "compromise" for q in Q),
    "queue_to_iam": sum(q["approver"] == "Chris Yoon" for q in Q), "queue_to_ciso": sum(q["approver"] == "Dev Mehta" for q in Q), "queue_to_ceo": sum(q["approver"] == "Morgan Hale" for q in Q),
}
D = {"created_by": "Aby Rao", "as_of": "2026-12-02 14:30", "sla_min": SLA, "execs": EXECS, "titles": TITLES, "services": [{"account": s[0], "system": s[1], "owner": s[2]} for s in SVC], "replay": replay, "queue": Q,
     "fallback_approver": "Chris Yoon", "ceo": "Morgan Hale"}
os.makedirs(os.path.join(ROOT, "data"), exist_ok=True)
json.dump(D, open(os.path.join(ROOT, "data", "approval.json"), "w"), indent=1, ensure_ascii=False)
json.dump({"summary": summary, "approvers": {q["id"]: [q["approver"], q["escalation"], q["sla_min"], q["overdue"]] for q in Q}, "held_ids": [r["id"] for r in held]}, open(os.path.join(ROOT, "data", "expected.json"), "w"), indent=1, ensure_ascii=False)
print(json.dumps(summary, indent=1)); print([(q["id"], q["approver"], q["overdue"]) for q in Q]); print([r["account"] for r in held])
