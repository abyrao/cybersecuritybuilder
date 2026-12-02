/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* OC-06 Vulnerability ticket router · engine. Pure functions, no DOM. Mirrors tools/reference_model.py exactly.
   All hosts, CVE numbers, people, and teams are fictional. */
(function (root) {
  "use strict";
  const pl = (n, one, many) => n.toLocaleString("en-US") + " " + (n === 1 ? one : many);
  const PERSONA_TEAM = { triage: "TRIAGE", plat: "PLAT", infra: "INFRA", secops: null };

  function build(D) {
    const ASSET = {}; D.assets.forEach((a) => { ASSET[a.id] = a; });
    const FAM = {}; D.families.forEach((f) => { FAM[f.id] = f; });
    const TEAM = {}; D.teams.forEach((t) => { TEAM[t.id] = t; });
    const RULE = {}; D.rules.forEach((r) => { RULE[r.id] = r; });

    function route(fam, a) {
      if (fam.component === "container-image") return ["PLAT", "R1"];
      if (fam.component === "app-dependency" && a.repo) return [D.repos[a.repo], "R2"];
      if (a.cls === "appliance") return ["NET", "R3"];
      if (a.cls === "laptop") return ["EUC", "R4"];
      if ((D.people[a.owner] || {}).status === "Left the company") return ["TRIAGE", "R5"];
      return [a.team, "R6"];
    }
    const defaultRoute = (a) => ({ appliance: "NET", laptop: "EUC" }[a.cls] || "INFRA");
    function priority(fam, assets) {
      const sev = fam.severity, net = assets.some((a) => a.internet);
      if (fam.kev || (sev === "Critical" && net)) return "P1";
      if (sev === "Critical" || (sev === "High" && net)) return "P2";
      if (sev === "High" || (sev === "Medium" && net)) return "P3";
      return "P4";
    }
    const addDays = (iso, n) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

    function findings() {
      let n = 0; const out = [];
      D.families.forEach((fam) => fam.assets.forEach((aid) => { n++; const a = ASSET[aid], [team, rule] = route(fam, a); out.push({ id: "V-" + String(n).padStart(3, "0"), family: fam.id, asset: aid, team, rule, default: defaultRoute(a) }); }));
      return out;
    }
    const F = findings();
    function tickets() {
      const out = [], counters = {};
      D.families.forEach((fam) => {
        const teams = []; F.forEach((f) => { if (f.family === fam.id && !teams.includes(f.team)) teams.push(f.team); });
        teams.forEach((t) => {
          const fs = F.filter((f) => f.family === fam.id && f.team === t), p = priority(fam, fs.map((f) => ASSET[f.asset]));
          const q = TEAM[t].queue; counters[q] = (counters[q] || 0) + 1;
          out.push({ key: q + "-" + (400 + counters[q]), family: fam.id, team: t, findings: fs.map((f) => f.id), priority: p, due: addDays(D.as_of, D.sla[p]) });
        });
      });
      return out;
    }
    const T = tickets();
    const mis = F.filter((f) => f.team !== f.default);
    const perTeam = {}; D.teams.forEach((t) => { perTeam[t.id] = { router: F.filter((f) => f.team === t.id).length, default: F.filter((f) => f.default === t.id).length, tickets: T.filter((k) => k.team === t.id).length }; });
    const ruleHits = {}; D.rules.forEach((r) => { ruleHits[r.id] = F.filter((f) => f.rule === r.id).length; });
    const prio = {}; Object.keys(D.sla).forEach((p) => { prio[p] = T.filter((t) => t.priority === p).length; });
    const SUM = { findings: F.length, tickets: T.length, queues: new Set(T.map((t) => t.team)).size, misrouted: mis.length, days_lost: mis.length * D.median_days_lost, per_team: perTeam, rule_hits: ruleHits, priorities: prio };
    const FIND = {}; F.forEach((f) => { FIND[f.id] = f; });

    function explainRoute(f) {
      const a = ASSET[f.asset], fam = FAM[f.family], r = RULE[f.rule];
      const why = { R1: "It's in the base container image, which Platform builds.", R2: "The fix is a code change in " + a.repo + ", owned by " + TEAM[f.team].name + ".", R3: a.host + " is a network appliance.", R4: a.host + " is a laptop, patched through device management.", R5: a.owner + " owns " + a.host + " but left the company on " + (D.people[a.owner] || {}).since + ". Suggested owner: " + ((D.people[a.owner] || {}).manager || "unknown") + ".", R6: a.host + " belongs to " + a.owner + " on " + TEAM[a.team].name + "." }[f.rule];
      return { rule: r, why, wrongBefore: f.team !== f.default, before: TEAM[f.default].name, fam };
    }
    // approvals
    function canCreate(persona) { return persona === "triage" ? null : "Only the vulnerability triage lead creates tickets from the batch."; }
    function canAct(ticketTeam, persona) { if (PERSONA_TEAM[persona] === ticketTeam) return null; return "Only the " + TEAM[ticketTeam].name + " lead (" + TEAM[ticketTeam].lead + ") accepts or reassigns this ticket."; }
    function canApproveRule(rc, persona) { if (persona === rc.by) return "You suggested this rule change. Someone else has to approve it."; if (persona !== "secops") return "Only the head of security operations approves routing rule changes."; return null; }
    const assetText = (n) => pl(n, "asset", "assets");

    function checks() {
      const K = [], add = (id, name, expect, got, ok) => K.push({ id, name, expect, got: String(got), ok: !!ok });
      add("K1", "46 findings become 19 tickets in 8 queues", "46 → 19 tickets, 8 queues", SUM.findings + " → " + SUM.tickets + " tickets, " + SUM.queues + " queues", SUM.findings === 46 && SUM.tickets === 19 && SUM.queues === 8);
      add("K2", "The scanner's default routing gets most of them wrong", "29 of 46 to the wrong team; 31 sent to Infrastructure, which owns 2", SUM.misrouted + " of 46; Infrastructure gets " + perTeam.INFRA.default + ", owns " + perTeam.INFRA.router, SUM.misrouted === 29 && perTeam.INFRA.default === 31 && perTeam.INFRA.router === 2);
      const k8 = F.find((f) => f.family === "F1" && f.asset === "A01");
      add("K3", "An OpenSSL image finding on a cluster node goes to Platform", "k8s-prod-node-01 → Platform (R1), not Infrastructure", ASSET[k8.asset].host + " → " + TEAM[k8.team].name + " (" + k8.rule + "); default " + TEAM[k8.default].name, k8.team === "PLAT" && k8.rule === "R1" && k8.default === "INFRA");
      const sftp = F.filter((f) => f.asset === "A12");
      add("K4", "A departed owner's server goes to triage with a suggested owner", "PAY-SFTP-01: 2 findings to triage (R5); suggest Priya Nair", sftp.length + " findings → " + [...new Set(sftp.map((f) => f.team + "/" + f.rule))].join(", ") + "; suggest " + D.people["Dale Whitford"].manager, sftp.length === 2 && sftp.every((f) => f.team === "TRIAGE" && f.rule === "R5") && D.people["Dale Whitford"].manager === "Priya Nair");
      const vpn = T.find((t) => t.family === "F5");
      add("K5", "Known exploited VPN flaw is P1, due in 7 days", "NET-403: P1, due 2026-12-09, 3 appliances", vpn.key + ": " + vpn.priority + ", due " + vpn.due + ", " + assetText(vpn.findings.length), vpn.key === "NET-403" && vpn.priority === "P1" && vpn.due === "2026-12-09" && vpn.findings.length === 3);
      const ci = T.find((t) => t.family === "F9");
      add("K6", "Critical and internet-facing is P1", "Build server plugin: PLAT-404, P1", ci.key + ", " + ci.priority, ci.key === "PLAT-404" && ci.priority === "P1");
      const br = T.filter((t) => t.family === "F6");
      add("K7", "Same fix, same team: one ticket", "Browser update: 1 ticket with 12 laptops", br.length + " ticket, " + assetText(br[0].findings.length), br.length === 1 && br[0].findings.length === 12);
      const a = canCreate("plat"), b = canCreate("triage"), c = canAct("PLAT", "infra"), d = canAct("PLAT", "plat"), e = canApproveRule({ by: "plat" }, "plat"), g = canApproveRule({ by: "plat" }, "secops");
      add("K8", "Approvals", "Only triage creates tickets; only the owning lead accepts or reassigns; rule changes need the head of security operations, not the requester", [a ? "blocked" : "ok", b ? "blocked" : "ok", c ? "blocked" : "ok", d ? "blocked" : "ok", e ? "blocked" : "ok", g ? "blocked" : "ok"].join(", "), a && !b && c && !d && e && !g);
      const allGuided = T.every((t) => FAM[t.family].guide.length >= 3 && FAM[t.family].fix && t.due);
      add("K9", "Every ticket has fix guidance and a due date", "19 of 19", T.filter((t) => FAM[t.family].guide.length >= 3 && t.due).length + " of " + T.length, allGuided);
      add("K10", "Counts read correctly at 1 and many", "1 asset · 12 assets · 1 ticket", [assetText(1), assetText(12), pl(1, "ticket", "tickets")].join(" · "), assetText(1) === "1 asset" && assetText(12) === "12 assets");
      return K;
    }
    return { D, ASSET, FAM, TEAM, RULE, F, FIND, T, SUM, route, defaultRoute, priority, explainRoute, canCreate, canAct, canApproveRule, assetText, addDays, checks };
  }
  const api = { build, pl, PERSONA_TEAM };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.OC06Engine = api;
})(typeof window !== "undefined" ? window : this);
