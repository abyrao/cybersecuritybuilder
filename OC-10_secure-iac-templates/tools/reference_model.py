# Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
"""OC-10 reference model: secure infrastructure-as-code starter templates for development teams.
6 Terraform starter templates with secure defaults, 8 policy checks they satisfy, and a scan of 24 fictional
repositories: 9 built from template v2.x, 6 from v1.x (before the Oct 2026 IMDSv2 default), and 9 written by hand.
Also 3 pending requests to switch a default off. Every team, repo, and number is fictional.
Writes data/iac.json and data/expected.json."""
import json, math, os
R1 = lambda x: math.floor(x * 10 + 0.5) / 10
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)

CHECKS = [
    ("C1", "Storage blocks public access", "High"), ("C2", "Storage encrypted with a managed key", "Medium"),
    ("C3", "Database encrypted and not publicly reachable", "High"), ("C4", "No wildcard IAM permissions", "High"),
    ("C5", "No admin ports open to the internet", "High"), ("C6", "Instance metadata v2 required (IMDSv2)", "Medium"),
    ("C7", "Access or flow logging on", "Medium"), ("C8", "Owner and data classification tags", "Low"),
]
# template code: (line, check id or "") · {team} {env} {cls} {kms} are filled by the generator
T = {
 "storage-bucket": {"title": "Storage bucket", "desc": "Private object storage with encryption, logging, and tags.", "checks": ["C1", "C2", "C7", "C8"], "lines": [
  ('module "bucket" {', ""), ('  source      = "git::https://git.example.internal/platform/iac-templates//storage-bucket?ref=v2.1"', ""),
  ('  name        = "{team}-{env}-data"', ""), ('  block_public_access = true', "C1"), ('  encryption  = { type = "aws:kms", key = {kms} }', "C2"),
  ('  versioning  = true', ""), ('  access_logs = { target = "org-logs-{env}" }', "C7"), ('  tags = { owner = "{team}", data_class = "{cls}", env = "{env}" }', "C8"), ('}', "")]},
 "vpc-network": {"title": "Network (VPC)", "desc": "Private subnets, flow logs, and no default internet ingress.", "checks": ["C5", "C7", "C8"], "lines": [
  ('module "network" {', ""), ('  source          = "git::https://git.example.internal/platform/iac-templates//vpc-network?ref=v2.1"', ""),
  ('  name            = "{team}-{env}"', ""), ('  private_subnets = 3', ""), ('  admin_ingress   = []   # SSH and RDP only through the bastion', "C5"),
  ('  flow_logs       = { destination = "org-logs-{env}", traffic = "ALL" }', "C7"), ('  tags = { owner = "{team}", data_class = "{cls}", env = "{env}" }', "C8"), ('}', "")]},
 "postgres-db": {"title": "Postgres database", "desc": "Encrypted, private, backed up, with audit logs.", "checks": ["C3", "C7", "C8"], "lines": [
  ('module "db" {', ""), ('  source              = "git::https://git.example.internal/platform/iac-templates//postgres-db?ref=v2.1"', ""),
  ('  name                = "{team}-{env}-db"', ""), ('  publicly_accessible = false', "C3"), ('  storage_encrypted   = true', "C3"), ('  kms_key             = {kms}', "C3"),
  ('  backup_days         = 14', ""), ('  audit_logs          = true', "C7"), ('  tags = { owner = "{team}", data_class = "{cls}", env = "{env}" }', "C8"), ('}', "")]},
 "iam-role": {"title": "Service role (IAM)", "desc": "Least-privilege role from a list of named actions.", "checks": ["C4", "C8"], "lines": [
  ('module "role" {', ""), ('  source  = "git::https://git.example.internal/platform/iac-templates//iam-role?ref=v2.1"', ""),
  ('  name    = "{team}-{env}-app"', ""), ('  actions = ["s3:GetObject", "s3:PutObject"]   # named actions only; "*" fails the build', "C4"),
  ('  resources = ["arn:aws:s3:::{team}-{env}-data/*"]', "C4"), ('  tags = { owner = "{team}", data_class = "{cls}", env = "{env}" }', "C8"), ('}', "")]},
 "compute-instance": {"title": "Compute instance", "desc": "IMDSv2, no public IP, managed patching.", "checks": ["C5", "C6", "C8"], "lines": [
  ('module "app" {', ""), ('  source        = "git::https://git.example.internal/platform/iac-templates//compute-instance?ref=v2.1"', ""),
  ('  name          = "{team}-{env}-app"', ""), ('  public_ip     = false', "C5"), ('  metadata      = { http_tokens = "required" }   # IMDSv2, default since v2.0', "C6"),
  ('  patch_group   = "{env}-weekly"', ""), ('  tags = { owner = "{team}", data_class = "{cls}", env = "{env}" }', "C8"), ('}', "")]},
 "k8s-namespace": {"title": "Kubernetes namespace", "desc": "Network policies, no privileged pods, audit logs.", "checks": ["C5", "C7", "C8"], "lines": [
  ('module "ns" {', ""), ('  source          = "git::https://git.example.internal/platform/iac-templates//k8s-namespace?ref=v2.1"', ""),
  ('  name            = "{team}-{env}"', ""), ('  default_deny    = true    # no ingress until a policy allows it', "C5"), ('  pod_security    = "restricted"', ""),
  ('  audit_logs      = true', "C7"), ('  labels = { owner = "{team}", data_class = "{cls}", env = "{env}" }', "C8"), ('}', "")]},
}
REPOS = [
  ("payments-api", "Payments", "v2.1", []), ("payments-batch", "Payments", "v2.1", []), ("core-gateway", "Core Platform", "v2.1", []), ("core-search", "Core Platform", "v2.0", ["C8"]),
  ("portal-web", "Customer Portal", "v2.1", []), ("portal-cdn", "Customer Portal", "v2.0", []), ("data-lake", "Data and Analytics", "v2.1", ["C8"]), ("mobile-backend", "Mobile", "v2.1", []), ("tools-wiki", "Internal Tools", "v2.0", []),
  ("core-auth", "Core Platform", "v1.4", ["C6"]), ("core-queue", "Core Platform", "v1.4", ["C6"]), ("data-etl", "Data and Analytics", "v1.3", ["C6", "C8"]), ("billing-runs", "Payments", "v1.4", ["C6"]), ("corp-sso", "Corporate IT", "v1.2", ["C6"]), ("corp-backup", "Corporate IT", "v1.4", ["C6"]),
  ("ledgerly-app", "Ledgerly", "hand", ["C1", "C2", "C4", "C5", "C6", "C7"]), ("ledgerly-reports", "Ledgerly", "hand", ["C1", "C2", "C3", "C4", "C7"]), ("ledgerly-infra", "Ledgerly", "hand", ["C4", "C5", "C6", "C8"]),
  ("data-sandbox", "Data and Analytics", "hand", ["C1", "C2", "C4", "C7"]), ("portal-legacy", "Customer Portal", "hand", ["C3", "C4", "C5", "C6"]), ("tools-jenkins", "Internal Tools", "hand", ["C4", "C5", "C6", "C7"]),
  ("mobile-analytics", "Mobile", "hand", ["C1", "C2", "C8"]), ("corp-print", "Corporate IT", "hand", ["C5", "C6", "C7"]), ("core-lab", "Core Platform", "hand", ["C2", "C3", "C4", "C6", "C8"]),
]
EXC = [
  {"id": "X-01", "repo": "portal-cdn", "template": "storage-bucket", "check": "C1", "ask": "Allow public read on the docs bucket", "why": "Static help pages for customers; no private data", "by": "lead", "cls": "public"},
  {"id": "X-02", "repo": "ledgerly-infra", "template": "vpc-network", "check": "C5", "ask": "Keep SSH open to a vendor's IP range", "why": "Vendor supports the Ledgerly reporting server", "by": "lead", "cls": "confidential"},
  {"id": "X-03", "repo": "tools-jenkins", "template": "iam-role", "check": "C4", "ask": "Wildcard actions for the Terraform runner role", "why": "It creates and deletes many resource types", "by": "dev", "cls": "restricted"},
]
src = lambda r: "v2" if r[2].startswith("v2") else "v1" if r[2].startswith("v1") else "hand"
groups = {g: [r for r in REPOS if src(r) == g] for g in ("v2", "v1", "hand")}
per = {g: {"repos": len(rs), "findings": sum(len(r[3]) for r in rs), "per_repo": R1(sum(len(r[3]) for r in rs) / len(rs)),
           "high": sum(1 for r in rs for c in r[3] if dict((x[0], x[2]) for x in CHECKS)[c] == "High")} for g, rs in groups.items()}
by_check = {c[0]: sum(1 for r in REPOS if c[0] in r[3]) for c in CHECKS}
hand_by_check = {c[0]: sum(1 for r in groups["hand"] if c[0] in r[3]) for c in CHECKS}
by_team = {}
for r in REPOS:
    t = by_team.setdefault(r[1], {"repos": 0, "template": 0, "findings": 0}); t["repos"] += 1; t["template"] += src(r) != "hand"; t["findings"] += len(r[3])
summary = {
    "repos": len(REPOS), "templates": len(T), "checks": len(CHECKS),
    "findings": sum(len(r[3]) for r in REPOS), "template_repos": len(groups["v2"]) + len(groups["v1"]),
    "v2_per_repo": per["v2"]["per_repo"], "v1_per_repo": per["v1"]["per_repo"], "hand_per_repo": per["hand"]["per_repo"],
    "hand_high": per["hand"]["high"], "template_high": per["v2"]["high"] + per["v1"]["high"],
    "v1_imds_missing": sum(1 for r in groups["v1"] if "C6" in r[3]),
    "hand_share_findings_pct": R1(100 * per["hand"]["findings"] / sum(len(r[3]) for r in REPOS)),
    "ledgerly_findings": by_team["Ledgerly"]["findings"], "top_hand_check": max(hand_by_check, key=lambda k: hand_by_check[k]),
}
D = {"created_by": "Aby Rao", "as_of": "2026-12-02", "latest": "v2.1", "imds_since": "v2.0 (Oct 2026)", "checks": [{"id": c[0], "name": c[1], "severity": c[2]} for c in CHECKS],
     "templates": {k: {**v, "lines": [{"code": l, "check": c} for l, c in v["lines"]]} for k, v in T.items()},
     "repos": [{"repo": r[0], "team": r[1], "source": r[2], "findings": r[3]} for r in REPOS], "exceptions": EXC}
os.makedirs(os.path.join(ROOT, "data"), exist_ok=True)
json.dump(D, open(os.path.join(ROOT, "data", "iac.json"), "w"), indent=1, ensure_ascii=False)
json.dump({"summary": summary, "per_source": per, "by_check": by_check, "hand_by_check": hand_by_check, "by_team": by_team}, open(os.path.join(ROOT, "data", "expected.json"), "w"), indent=1, ensure_ascii=False)
print(json.dumps(summary, indent=1)); print(per); print(by_team)
