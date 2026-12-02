/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* BC-06 HR access risk scorecard · engine. Pure functions, no DOM. Mirrors tools/reference_model.py exactly.
   All people, departments, and accounts are fictional; accounts carry IDs, never names. */
(function (root) {
  "use strict";
  const R0 = (x) => Math.floor(x + 0.5);
  const R1 = (x) => Math.floor(x * 10 + 0.5) / 10;
  const pl = (n, one, many) => n.toLocaleString("en-US") + " " + (n === 1 ? one : many);
  const ROLES = { iam: "IAM lead", hr: "HR business partner", ciso: "CISO", eng: "VP Engineering" };

  function build(D) {
    const TW = {}; D.tiers.forEach((t) => { TW[t.id] = t.weight; });
    const TIER = {}; D.tiers.forEach((t) => { TIER[t.id] = t; });
    const DEPT = {}; D.depts.forEach((d) => { DEPT[d.id] = d; });
    const W = D.weights;
    function result(d) {
      const accs = D.accounts.filter((a) => a.dept === d.id), pts = accs.reduce((t, a) => t + TW[a.tier], 0);
      const unrev = d.privileged ? R1((100 * d.unreviewed) / d.privileged) : 0;
      const parts = { departed: W.departed_points * pts, unreviewed: W.unreviewed_pct * unrev, movers: W.movers * d.movers, days: W.median_days * d.median_days_to_disable };
      const raw = 100 - parts.departed - parts.unreviewed - parts.movers - parts.days;
      const score = Math.max(0, Math.min(100, R0(raw)));
      const grade = D.grades.find((g) => score >= g.min).grade;
      return { departed_active: accs.length, privileged_departed: accs.filter((a) => a.tier !== "standard").length, points: pts, unreviewed_pct: unrev,
        late_pct: d.departures ? R1((100 * d.late_entries) / d.departures) : 0, score, grade, oldest: accs.reduce((m, a) => Math.max(m, a.days), 0), parts, raw };
    }
    const RES = {}; D.depts.forEach((d) => { RES[d.id] = result(d); });
    const sum = (f) => D.depts.reduce((t, d) => t + f(d), 0);
    const COMPANY = { headcount: sum((d) => d.headcount), departures: sum((d) => d.departures), departed_active: D.accounts.length, privileged_departed: D.accounts.filter((a) => a.tier !== "standard").length,
      late_pct: R1((100 * sum((d) => d.late_entries)) / sum((d) => d.departures)), privileged: sum((d) => d.privileged), unreviewed: sum((d) => d.unreviewed), movers: sum((d) => d.movers) };
    const byCount = D.depts.slice().sort((a, b) => RES[b.id].departed_active - RES[a.id].departed_active || (a.id < b.id ? -1 : 1)).map((d) => d.id);
    const byScore = D.depts.slice().sort((a, b) => RES[a.id].score - RES[b.id].score || (a.id < b.id ? -1 : 1)).map((d) => d.id);
    const onTime = D.depts.filter((d) => d.late_entries === 0).map((d) => d.id);
    const needsCiso = (acc) => acc.tier === "admin" || acc.tier === "exec";

    // approvals: st[accId] = { confirmed: {who}, ciso: {who}, disabled: {who} }
    function canConfirm(acc, st, persona) {
      const x = st[acc.id] || {};
      if (x.confirmed) return "HR already confirmed this departure.";
      if (persona !== "hr") return "Only HR confirms a departure. HR is the source of truth for who has left.";
      return null;
    }
    function canCisoApprove(acc, st, persona) {
      if (!needsCiso(acc)) return "This account doesn't need CISO approval.";
      if (persona !== "ciso") return "Only the CISO approves disabling an admin or executive account.";
      if (!(st[acc.id] || {}).confirmed) return "HR has to confirm the departure first.";
      return null;
    }
    function canDisable(acc, st, persona) {
      const x = st[acc.id] || {};
      if (x.disabled) return "Already disabled.";
      if (persona !== "iam") return "Only the IAM lead disables accounts.";
      if (!x.confirmed) return "HR has to confirm the departure first.";
      if (needsCiso(acc) && !x.ciso) return "Admin and executive accounts also need the CISO's approval.";
      return null;
    }
    function canRelease(persona) { return persona === "ciso" ? null : "Only the CISO releases scorecards to department leaders."; }
    function leaderCanSee(persona, deptId, released) { if (persona !== "eng") return true; return deptId === "ENG" && !!released; }
    const acctText = (n) => (n === 0 ? "No departed accounts" : pl(n, "departed account", "departed accounts"));

    function checks() {
      const K = [], add = (id, name, expect, got, ok) => K.push({ id, name, expect, got: String(got), ok: !!ok });
      add("K1", "Totals", "148 departures in 90 days; 36 still active; 5 privileged", COMPANY.departures + " departures; " + COMPANY.departed_active + " still active; " + COMPANY.privileged_departed + " privileged", COMPANY.departures === 148 && COMPANY.departed_active === 36 && COMPANY.privileged_departed === 5);
      const e = RES.ENG, s = RES.SAL;
      add("K2", "Sales has the most; Engineering is the riskiest", "Sales 14 accounts, 14 points; Engineering 3 accounts, 17 points, lowest score", "Sales " + s.departed_active + "/" + s.points + "; Engineering " + e.departed_active + "/" + e.points + ", lowest: " + byScore[0], byCount[0] === "SAL" && byScore[0] === "ENG" && e.points === 17 && s.points === 14);
      const dom = D.accounts.find((a) => a.dept === "ENG" && a.tier === "admin");
      add("K3", "A domain admin is still active 61 days after leaving", "Engineering: domain admin, 61 days", dom ? DEPT.ENG.name + ": " + dom.system + ", " + dom.days + " days" : "missing", dom && dom.days === 61 && dom.days === Math.max(...D.accounts.filter((a) => a.tier !== "standard").map((a) => a.days)));
      add("K4", "Engineering's score adds up", "100 − 2×17 − 0.3×22.0 − 1.5×6 − 1×4 = 46.4 → 46, F", "100 − " + e.parts.departed + " − " + R1(e.parts.unreviewed) + " − " + e.parts.movers + " − " + e.parts.days + " = " + R1(e.raw) + " → " + e.score + ", " + e.grade, e.score === 46 && e.grade === "F");
      add("K5", "Late HR entries drive slow disables", "41.2% entered after the last day; HR and Legal: 0 late, 0 days", COMPANY.late_pct + "%; on time: " + onTime.join(", ") + " at " + onTime.map((id) => DEPT[id].median_days_to_disable).join(", ") + " days", COMPANY.late_pct === 41.2 && onTime.join(",") === "HR,LEG" && onTime.every((id) => DEPT[id].median_days_to_disable === 0));
      const band = (x) => D.grades.find((g) => x >= g.min).grade;
      add("K6", "Grade bands", "46 F · 58 D · 60 C · 75 B · 98 A", [46, 58, 60, 75, 98].map((x) => x + " " + band(x)).join(" · "), band(46) === "F" && band(58) === "D" && band(60) === "C" && band(75) === "B" && band(98) === "A");
      const st = {}, acc = dom;
      const a1 = canDisable(acc, st, "iam"), a2 = canConfirm(acc, st, "iam"), a3 = canConfirm(acc, st, "hr");
      st[acc.id] = { confirmed: { who: "hr" } };
      const a4 = canDisable(acc, st, "iam"), a5 = canCisoApprove(acc, st, "ciso");
      st[acc.id].ciso = { who: "ciso" };
      const a6 = canDisable(acc, st, "iam");
      add("K7", "Disable needs HR, then the CISO for admins, then IAM", "IAM blocked before HR; IAM can't confirm; HR confirms; IAM blocked without CISO; CISO approves; IAM disables", [a1, a2, a3, a4, a5, a6].map((x) => (x ? "blocked" : "ok")).join(", "), a1 && a2 && !a3 && a4 && !a5 && !a6);
      add("K8", "Leaders see only their own department, after release", "VP Engineering: Engineering after release only; never Sales", [leaderCanSee("eng", "ENG", false), leaderCanSee("eng", "ENG", true), leaderCanSee("eng", "SAL", true)].join(", "), !leaderCanSee("eng", "ENG", false) && leaderCanSee("eng", "ENG", true) && !leaderCanSee("eng", "SAL", true));
      add("K9", "Counts read correctly at 0 and 1", "No departed accounts · 1 departed account · 14 departed accounts", [acctText(0), acctText(1), acctText(14)].join(" · "), acctText(0) === "No departed accounts" && acctText(1) === "1 departed account");
      return K;
    }
    return { D, TIER, DEPT, RES, COMPANY, byCount, byScore, onTime, needsCiso, canConfirm, canCisoApprove, canDisable, canRelease, leaderCanSee, acctText, R1, checks };
  }
  const api = { build, pl, ROLES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.BC06Engine = api;
})(typeof window !== "undefined" ? window : this);
