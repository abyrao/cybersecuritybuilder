/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* OC-10 Starter · engine. Pure functions, no DOM. Mirrors tools/reference_model.py exactly.
   Every team, repo, and number is fictional. */
(function (root) {
  "use strict";
  const R1 = (x) => Math.floor(x * 10 + 0.5) / 10;
  const pl = (n, one, many) => n.toLocaleString("en-US") + " " + (n === 1 ? one : many);

  function build(D) {
    const CK = {}; D.checks.forEach((c) => { CK[c.id] = c; });
    const RP = {}; D.repos.forEach((r) => { RP[r.repo] = r; });
    const XB = {}; D.exceptions.forEach((x) => { XB[x.id] = x; });
    const src = (r) => (r.source.startsWith("v2") ? "v2" : r.source.startsWith("v1") ? "v1" : "hand");
    const G = { v2: [], v1: [], hand: [] }; D.repos.forEach((r) => G[src(r)].push(r));
    const nf = (rs) => rs.reduce((t, r) => t + r.findings.length, 0);
    const high = (rs) => rs.reduce((t, r) => t + r.findings.filter((c) => CK[c].severity === "High").length, 0);
    const PER = {}; Object.entries(G).forEach(([g, rs]) => { PER[g] = { repos: rs.length, findings: nf(rs), per_repo: R1(nf(rs) / rs.length), high: high(rs) }; });
    const BYCHECK = {}, HANDCHECK = {}; D.checks.forEach((c) => { BYCHECK[c.id] = D.repos.filter((r) => r.findings.includes(c.id)).length; HANDCHECK[c.id] = G.hand.filter((r) => r.findings.includes(c.id)).length; });
    const BYTEAM = {}; D.repos.forEach((r) => { const t = (BYTEAM[r.team] = BYTEAM[r.team] || { repos: 0, template: 0, findings: 0 }); t.repos++; t.template += src(r) !== "hand" ? 1 : 0; t.findings += r.findings.length; });
    const total = nf(D.repos);
    const SUM = {
      repos: D.repos.length, templates: Object.keys(D.templates).length, checks: D.checks.length, findings: total, template_repos: G.v2.length + G.v1.length,
      v2_per_repo: PER.v2.per_repo, v1_per_repo: PER.v1.per_repo, hand_per_repo: PER.hand.per_repo, hand_high: PER.hand.high, template_high: PER.v2.high + PER.v1.high,
      v1_imds_missing: G.v1.filter((r) => r.findings.includes("C6")).length, hand_share_findings_pct: R1((100 * PER.hand.findings) / total),
      ledgerly_findings: BYTEAM.Ledgerly.findings, top_hand_check: Object.keys(HANDCHECK).reduce((a, k) => (HANDCHECK[k] > HANDCHECK[a] ? k : a)),
    };

    // generator: opts {template, team, env, cls}; approved = {checkId: exceptionId}
    function generate(o, approved) {
      approved = approved || {};
      const T = D.templates[o.template], cmk = o.cls === "restricted" || o.cls === "confidential", kms = cmk ? "module.kms.key_arn" : '"alias/aws/s3"', note = cmk ? "   # customer-managed key for " + o.cls + " data" : "   # AWS-managed key";
      return T.lines.map((l) => {
        let code = l.code.replace(/\{team\}/g, o.team).replace(/\{env\}/g, o.env).replace(/\{cls\}/g, o.cls).replace(/\{kms\}/g, kms) + (l.code.includes("{kms}") ? note : "");
        let check = l.check, exc = null;
        if (check && approved[check]) { exc = approved[check]; code = code.replace("= true", "= false").replace("= []", '= ["203.0.113.0/24"]') + "   # exception " + exc; }
        return { code, check, exc };
      });
    }
    const hcl = (o, approved) => "# Generated from the " + o.template + " starter template " + D.latest + ". Secure defaults are on; see the comments.\n" + generate(o, approved).map((l) => l.code).join("\n") + "\n";

    // workflow. st = { exc: {id: {state, by}}, prs: {repo: {state: open|merged, by, merger}} }
    function canDecide(x, st, p) {
      const s = st.exc && st.exc[x.id];
      if (s) return "Already " + s.state + ".";
      if (p === x.by) return "You asked for this exception. Someone else decides.";
      if (x.cls === "restricted") return p === "ciso" ? null : "This touches restricted data. Only the CISO decides.";
      return p === "arch" || p === "ciso" ? null : "The security architect decides exceptions to template defaults.";
    }
    function canOpenPr(repo, st, p) {
      const r = RP[repo];
      if (!r || src(r) !== "v1") return "Only v1 repos need the upgrade.";
      if (st.prs && st.prs[repo]) return "A pull request is already open.";
      return p === "dev" || p === "lead" ? null : "Developers open upgrade pull requests.";
    }
    function canMerge(repo, st, p) {
      const pr = st.prs && st.prs[repo];
      if (!pr) return "No pull request yet.";
      if (pr.state === "merged") return "Already merged.";
      if (p === pr.by) return "You opened this pull request. Someone else reviews and merges it.";
      return p === "lead" || p === "dev" ? null : "The team's engineers review and merge.";
    }
    const fText = (n) => (n === 0 ? "No findings" : pl(n, "finding", "findings"));

    function checks() {
      const K = [], add = (id, name, expect, got, ok) => K.push({ id, name, expect, got: String(got), ok: !!ok });
      add("K1", "Repos and findings", "24 repos: 9 from v2, 6 from v1, 9 hand-written; 47 findings", `${SUM.repos}: ${G.v2.length}, ${G.v1.length}, ${G.hand.length}; ${SUM.findings}`, SUM.repos === 24 && G.v2.length === 9 && G.v1.length === 6 && SUM.findings === 47);
      add("K2", "Findings per repo", "v2 0.2 · v1 1.2 · hand-written 4.2", `${SUM.v2_per_repo} · ${SUM.v1_per_repo} · ${SUM.hand_per_repo}`, SUM.v2_per_repo === 0.2 && SUM.v1_per_repo === 1.2 && SUM.hand_per_repo === 4.2);
      add("K3", "High severity", "19 in hand-written repos, 0 in template repos; hand-written hold 80.9% of all findings", `${SUM.hand_high}, ${SUM.template_high}; ${SUM.hand_share_findings_pct}%`, SUM.hand_high === 19 && SUM.template_high === 0 && SUM.hand_share_findings_pct === 80.9);
      add("K4", "Template drift", "All 6 v1 repos miss IMDSv2 (added in v2.0)", `${SUM.v1_imds_missing} of ${G.v1.length}`, SUM.v1_imds_missing === 6);
      add("K5", "Where hand-written goes wrong", "Wildcard IAM (C4) most common, in 7 of 9; Ledgerly's 3 repos hold 15 findings", `${SUM.top_hand_check} in ${HANDCHECK[SUM.top_hand_check]}; Ledgerly ${SUM.ledgerly_findings}`, SUM.top_hand_check === "C4" && HANDCHECK.C4 === 7 && SUM.ledgerly_findings === 15);
      const a = hcl({ template: "storage-bucket", team: "payments", env: "prod", cls: "restricted" }), b = hcl({ template: "storage-bucket", team: "docs", env: "prod", cls: "public" }), c = hcl({ template: "storage-bucket", team: "docs", env: "prod", cls: "public" }, { C1: "X-01" });
      add("K6", "Generator", "Restricted gets a customer-managed key and public access blocked; public gets the AWS key; an approved exception flips only its line", [a.includes("block_public_access = true") && a.includes("module.kms.key_arn") ? "restricted ok" : "restricted bad", b.includes('"alias/aws/s3"') ? "public ok" : "public bad", c.includes("block_public_access = false   # exception X-01") && c.includes('encryption') ? "exception ok" : "exception bad"].join(", "), a.includes("block_public_access = true") && a.includes("module.kms.key_arn") && b.includes('"alias/aws/s3"') && c.includes("block_public_access = false   # exception X-01"));
      const st = { exc: {}, prs: {} };
      const d = canDecide(XB["X-01"], st, "lead"), e = canDecide(XB["X-01"], st, "dev"), f = canDecide(XB["X-01"], st, "arch"), g = canDecide(XB["X-03"], st, "arch"), h = canDecide(XB["X-03"], st, "ciso");
      const i = canOpenPr("core-auth", st, "arch"), j = canOpenPr("core-auth", st, "dev"); st.prs["core-auth"] = { state: "open", by: "dev" };
      const k = canMerge("core-auth", st, "dev"), l = canMerge("core-auth", st, "lead");
      add("K7", "Approvals", "Requester can't decide; dev can't; architect decides X-01; X-03 (restricted) needs the CISO; architect can't open PRs; dev opens; opener can't merge; lead merges", [d, e, f, g, h, i, j, k, l].map((x) => (x ? "blocked" : "ok")).join(", "), d && e && !f && g && !h && i && !j && k && !l);
      add("K8", "Wording", "No findings · 1 finding · 6 findings", [fText(0), fText(1), fText(6)].join(" · "), fText(0) === "No findings" && fText(1) === "1 finding");
      return K;
    }
    return { D, CK, RP, XB, src, G, PER, BYCHECK, HANDCHECK, BYTEAM, SUM, generate, hcl, canDecide, canOpenPr, canMerge, fText, checks };
  }
  const api = { build, pl };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.OC10Engine = api;
})(typeof window !== "undefined" ? window : this);
