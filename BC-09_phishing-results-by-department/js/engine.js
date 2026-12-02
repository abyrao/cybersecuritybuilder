/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* BC-09 Phishing results by department · engine. Pure functions, no DOM. Mirrors tools/reference_model.py exactly.
   All people, departments, and results are fictional. */
(function (root) {
  "use strict";
  const R1 = (x) => Math.floor(x * 10 + 0.5) / 10;
  const pct = (n, d) => (d ? R1((100 * n) / d) : 0);
  const pl = (n, one, many) => n.toLocaleString("en-US") + " " + (n === 1 ? one : many);
  const fmtPct = (x) => x.toFixed(1) + "%";
  const ROLES = { aware: "Awareness lead", hr: "HR business partner", ciso: "CISO", fin: "VP Finance" };

  function build(D) {
    const TW = {}; D.tiers.forEach((t) => { TW[t.id] = t.weight; });
    const DEPT = {}; D.depts.forEach((d) => { DEPT[d.id] = d; });
    const sum = (arr, f) => arr.reduce((t, x) => t + f(x), 0);

    function company() {
      const cells = D.depts.flatMap((d) => d.cells);
      const sent = sum(D.depts, (d) => d.headcount * 4), k = (key) => sum(cells, (c) => c[key]);
      return { sent, opened: k("opened"), clicked: k("clicked"), creds: k("creds"), reported: k("reported"),
        click_pct: pct(k("clicked"), sent), report_pct: pct(k("reported"), sent), open_pct: pct(k("opened"), sent), repeat: D.repeaters.length };
    }
    function deptStats() {
      const per = D.depts.map((d) => {
        const s = d.headcount * 4, k = (key) => sum(d.cells, (c) => c[key]);
        const c = { opened: k("opened"), clicked: k("clicked"), creds: k("creds"), reported: k("reported") };
        const risk = Object.entries(d.cred_tiers).reduce((t, [tier, v]) => t + TW[tier] * v, 0);
        return Object.assign({ id: d.id, sent: s }, c, { click_pct: pct(c.clicked, s), report_pct: pct(c.reported, s), _rate: c.clicked / s, risk,
          privileged_creds: Object.entries(d.cred_tiers).reduce((t, [tier, v]) => t + (tier === "standard" ? 0 : v), 0) });
      });
      const byClick = per.slice().sort((a, b) => b._rate - a._rate || (a.id < b.id ? -1 : 1)).map((p) => p.id);
      const byRisk = per.slice().sort((a, b) => b.risk - a.risk || b.creds - a.creds || (a.id < b.id ? -1 : 1)).map((p) => p.id);
      per.forEach((p) => { p.click_rank = byClick.indexOf(p.id) + 1; p.risk_rank = byRisk.indexOf(p.id) + 1; delete p._rate; });
      return { per, byClick, byRisk };
    }
    function campaigns() {
      return D.campaigns.map((c, i) => {
        const k = (key) => sum(D.depts, (d) => d.cells[i][key]);
        return { id: c.id, sent: k("sent"), clicked: k("clicked"), creds: k("creds"), reported: k("reported"), click_pct: pct(k("clicked"), k("sent")), report_pct: pct(k("reported"), k("sent")) };
      });
    }
    function summary() {
      const C = company(), S = deptStats(), K = campaigns();
      const others = K.filter((x, j) => j !== 1).map((x) => x.creds);
      const fastest = D.depts.slice().sort((a, b) => a.median_report_min - b.median_report_min)[0].id;
      const most = S.per.slice().sort((a, b) => b.reported / b.sent - a.reported / a.sent)[0].id;
      return { company: C, depts: S.per, by_click: S.byClick, by_risk: S.byRisk, campaigns: K, mfa_multiple: R1(K[1].creds / (others.reduce((a, b) => a + b, 0) / others.length)),
        fastest_reporter: fastest, most_reports: most, most_clicks: S.byClick[0] };
    }
    const SUM = summary();
    const stat = (id) => SUM.depts.find((p) => p.id === id);
    const stepDepts = (s) => (s.depts === "all" ? D.depts.map((d) => d.id) : s.depts === "creds" ? D.depts.filter((d) => stat(d.id).creds > 0).map((d) => d.id) : s.depts);
    const stepsFor = (id) => D.steps.filter((s) => stepDepts(s).includes(id));

    // approvals: st = { [stepId]: { aware: {who, at} | null, hr: {...} | null, rejected: {...} | null } }
    function stepStatus(s, st) {
      const x = st[s.id] || {};
      if (x.rejected) return "rejected";
      if (x.aware && (!s.hr || x.hr)) return "approved";
      if (x.aware || x.hr) return "partial";
      return "draft";
    }
    function canApprove(s, persona, st) {
      const x = st[s.id] || {};
      if (x.rejected) return "This step was rejected.";
      if (persona === "aware") return x.aware ? "You already approved this step." : null;
      if (persona === "hr") return !s.hr ? "This step doesn't involve individuals, so it needs the awareness lead, not HR." : x.hr ? "You already approved this step." : null;
      return "Only the awareness lead and HR approve next steps.";
    }
    function canRelease(id, persona, st) {
      if (persona !== "aware") return "Only the awareness lead releases leader reports.";
      const open = stepsFor(id).filter((s) => !["approved", "rejected"].includes(stepStatus(s, st)));
      if (open.length) return pl(open.length, "next step still needs", "next steps still need") + " a decision: " + open.map((s) => s.id).join(", ") + ".";
      return null;
    }
    const worstLure = (id) => { const d = DEPT[id]; let bi = 0; d.cells.forEach((c, i) => { if (c.clicked / c.sent > d.cells[bi].clicked / d.cells[bi].sent) bi = i; }); return D.campaigns[bi]; };
    function onePager(id, st) {
      const d = DEPT[id], p = stat(id), C = SUM.company, lure = worstLure(id);
      const TL = { approver: ["payment approver", "payment approvers"], admin: ["IT admin", "IT admins"], executive: ["executive", "executives"], standard: ["other staff", "other staff"] };
      const tiers = D.tiers.filter((t) => d.cred_tiers[t.id]).map((t) => pl(d.cred_tiers[t.id], TL[t.id][0], TL[t.id][1]));
      const steps = stepsFor(id).filter((s) => stepStatus(s, st) === "approved");
      const lines = [
        "# " + d.name + ": phishing simulation results, " + D.quarter,
        "To: " + d.leader + ", " + d.leader_title,
        "",
        "## The short version",
        "- **Clicked:** " + fmtPct(p.click_pct) + " of " + pl(p.sent, "simulated email", "simulated emails") + " (company " + fmtPct(C.click_pct) + "). Rank " + p.click_rank + " of " + D.depts.length + ".",
        "- **Reported:** " + fmtPct(p.report_pct) + " (company " + fmtPct(C.report_pct) + "). Median time to report: " + pl(d.median_report_min, "minute", "minutes") + " (company " + D.company_median_report_min + ").",
        "- **Entered a password:** " + (p.creds === 0 ? "nobody" : pl(p.creds, "time", "times") + (tiers.length ? " (" + tiers.join(", ") + ")" : "")) + ".",
        "- **Clicked in 3 or more of 4 campaigns:** " + (d.repeat === 0 ? "nobody" : pl(d.repeat, "person", "people")) + ".",
        "- **Lure that worked best here:** " + lure.name + ".",
        "",
        "## What we're doing",
      ].concat(steps.length ? steps.map((s) => "- " + s.title + ". " + s.detail) : ["- No next steps approved yet."]).concat([
        "",
        "Counts only. This report never names individuals; HR handles any 1:1 follow-up.",
        "For demo purposes only. All data is fictional and does not represent any organization.",
      ]);
      return lines.join("\n");
    }

    function checks() {
      const K = [], add = (id, name, expect, got, ok) => K.push({ id, name, expect, got: String(got), ok: !!ok });
      const C = SUM.company, fin = stat("FIN");
      const dsum = SUM.depts.reduce((t, p) => t + p.clicked, 0), dsent = SUM.depts.reduce((t, p) => t + p.sent, 0);
      add("K1", "Department totals add up to the company", "16,800 sent, 1,512 clicks, 9.0%", dsent.toLocaleString("en-US") + " sent, " + dsum.toLocaleString("en-US") + " clicks, " + fmtPct(C.click_pct), dsum === C.clicked && dsent === C.sent && C.sent === 16800 && C.clicked === 1512 && C.click_pct === 9);
      add("K2", "Finance clicks less than the company", "Finance 6.0% vs 9.0%; rank 7 of 9", fmtPct(fin.click_pct) + " vs " + fmtPct(C.click_pct) + "; rank " + fin.click_rank + " of 9", fin.click_pct === 6 && fin.click_rank === 7);
      add("K3", "Finance tops the approver-weighted view", "7 credential entries, 4 from payment approvers; risk 23, rank 1", fin.creds + " entries, " + (DEPT.FIN.cred_tiers.approver || 0) + " from approvers; risk " + fin.risk + ", rank " + fin.risk_rank, fin.creds === 7 && DEPT.FIN.cred_tiers.approver === 4 && fin.risk === 23 && fin.risk_rank === 1);
      const sal = stat("SAL");
      add("K4", "Sales clicks the most and reports the most", "Sales: 14.0% clicked, 31.0% reported", "most clicks " + SUM.most_clicks + " " + fmtPct(sal.click_pct) + "; most reports " + SUM.most_reports + " " + fmtPct(sal.report_pct), SUM.most_clicks === "SAL" && SUM.most_reports === "SAL" && sal.click_pct === 14 && sal.report_pct === 31);
      add("K5", "The MFA-reset lure collected 3× the passwords", "33 vs an average of 11 for the other three: 3.0×", SUM.campaigns[1].creds + " vs " + SUM.campaigns.filter((x, j) => j !== 1).map((x) => x.creds).join(", ") + ": " + SUM.mfa_multiple + "×", SUM.campaigns[1].creds === 33 && SUM.mfa_multiple === 3);
      add("K6", "Repeat clickers", "23 people clicked in 3 or more of 4 campaigns", C.repeat + "; by department " + D.depts.map((d) => d.repeat).join("+") + " = " + D.depts.reduce((t, d) => t + d.repeat, 0), C.repeat === 23 && D.depts.reduce((t, d) => t + d.repeat, 0) === 23);
      add("K7", "Customer Support reports fastest", "SUP, median 4 minutes", SUM.fastest_reporter + ", median " + DEPT[SUM.fastest_reporter].median_report_min + " minutes", SUM.fastest_reporter === "SUP" && DEPT.SUP.median_report_min === 4);
      const all = {}; D.steps.forEach((s) => { all[s.id] = { aware: { who: "aware" }, hr: s.hr ? { who: "hr" } : null }; });
      const pages = D.depts.map((d) => onePager(d.id, all)), ids = D.repeaters.map((r) => r.id);
      const leaks = pages.filter((t) => /E-\d{5}/.test(t) || ids.some((x) => t.includes(x))).length;
      add("K8", "Leader reports never name or identify individuals", "0 of 9 one-pagers contain an employee ID", leaks + " of 9", leaks === 0);
      const n4 = D.steps.find((s) => s.id === "N4"), half = { N4: { aware: { who: "aware" } } };
      const r1 = stepStatus(n4, half), r2 = canApprove(n4, "fin", {}), r3 = canRelease("FIN", "aware", {}), r4 = canRelease("FIN", "hr", all), r5 = canRelease("FIN", "aware", all);
      add("K9", "Approvals: HR signs off on anything about individuals; reports wait for decisions", "N4 with only the awareness lead: partial; VP Finance can't approve; Finance report blocked until its 5 steps are decided; only the awareness lead releases", [r1, r2 ? "blocked" : "ok", r3 ? "blocked" : "ok", r4 ? "blocked" : "ok", r5 ? "blocked" : "ok"].join(", "), r1 === "partial" && r2 && r3 && r4 && !r5 && stepsFor("FIN").length === 5);
      const leg = DEPT.LEG.cells[3];
      const zero = leg.clicked === 0 ? "No clicks" : pl(leg.clicked, "click", "clicks");
      add("K10", "Counts read correctly at 0 and 1", "Legal, package lure: No clicks · Legal: 1 password entry · 1 person", zero + " · Legal: " + pl(stat("LEG").creds, "password entry", "password entries") + " · " + pl(1, "person", "people"), zero === "No clicks" && pl(stat("LEG").creds, "password entry", "password entries") === "1 password entry");
      return K;
    }
    return { D, DEPT, ROLES, SUM, stat, stepDepts, stepsFor, stepStatus, canApprove, canRelease, worstLure, onePager, summary, checks };
  }
  const api = { build, pl, fmtPct, R1 };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.BC09Engine = api;
})(typeof window !== "undefined" ? window : this);
