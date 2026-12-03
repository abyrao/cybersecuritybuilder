/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* JA-07 Disable Log · engine. Pure functions, no DOM. Mirrors tools/reference_model.py exactly.
   Every person, account, and number is fictional. The anomaly score is a simulated AI. */
(function (root) {
  "use strict";
  const R1 = (x) => Math.floor(x * 10 + 0.5) / 10;
  const pl = (n, one, many) => n.toLocaleString("en-US") + " " + (n === 1 ? one : many);
  const dur = (m) => (m < 60 ? m + " min" : Math.floor(m / 60) + " h" + (m % 60 ? " " + (m % 60) + " min" : ""));
  const median = (xs) => { const s = xs.slice().sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : R1((s[n / 2 - 1] + s[n / 2]) / 2); };

  function build(D) {
    const RULE = {}; D.rules.forEach((r) => { RULE[r.id] = r; });
    const ACT = {}; D.actions.forEach((a) => { ACT[a.id] = a; });
    const hasWhy = (a) => a.evidence.length > 0 && a.signals.length > 0;
    const A = D.actions;
    const PER_RULE = {};
    D.rules.forEach((r) => { const xs = A.filter((a) => a.rule === r.id), rv = xs.filter((a) => a.outcome === "reversed").length;
      PER_RULE[r.id] = { count: xs.length, with_why: xs.filter(hasWhy).length, reversed: rv, median_latency_min: median(xs.map((a) => a.latency_min)), wrong_pct: R1((100 * rv) / xs.length) }; });
    const noWhy = A.filter((a) => !hasWhy(a)), expl = A.filter(hasWhy), rev = A.filter((a) => a.outcome === "reversed"), se = A.filter((a) => a.kind === "Service" || a.kind === "Executive");
    const SUM = {
      actions: A.length, with_why: expl.length, no_why: noWhy.length, with_why_pct: R1((100 * expl.length) / A.length),
      reversed: rev.length, reversed_no_why: rev.filter((a) => !hasWhy(a)).length,
      wrong_pct_no_why: R1((100 * noWhy.filter((a) => a.outcome === "reversed").length) / noWhy.length),
      wrong_pct_explained: R1((100 * expl.filter((a) => a.outcome === "reversed").length) / expl.length),
      disrupted_min: rev.reduce((t, a) => t + a.restore_min, 0), disrupted_min_no_why: rev.filter((a) => !hasWhy(a)).reduce((t, a) => t + a.restore_min, 0),
      svc_exec: se.length, svc_exec_reversed: se.filter((a) => a.outcome === "reversed").length,
      accounts: new Set(A.map((a) => a.account)).size, first_id: A[0].id, last_id: A[A.length - 1].id,
    };
    // review queue: actions with no why that still stand
    const queue = () => noWhy.filter((a) => a.outcome === "stands").map((a) => a.id);

    // approvals. st = { reviews: {id: {decision, by}}, change: {state: requested|approved|rejected, by, approver} }
    function canReview(st, id, persona) {
      const a = ACT[id];
      if (!a) return "No such action.";
      if (hasWhy(a)) return "This action already records its why.";
      if (a.outcome === "reversed") return "Already reversed.";
      if (st.reviews && st.reviews[id]) return "Already reviewed.";
      if (persona !== "iam") return "Only the IAM lead reviews disablements.";
      return null;
    }
    function canRequestChange(st, persona) { if (st.change) return "Already requested."; return persona === "iam" ? null : "Only the IAM lead requests a rule change."; }
    function canDecideChange(st, persona) {
      if (!st.change) return "Nothing requested yet.";
      if (st.change.state !== "requested") return "Already decided.";
      if (persona === st.change.by) return "You requested this. The CISO approves it.";
      if (persona !== "ciso") return "Only the CISO approves changes to what the bot can do.";
      return null;
    }
    const actText = (n) => (n === 0 ? "No actions" : pl(n, "action", "actions"));

    function csv() {
      const q = (s) => '"' + String(s).replace(/"/g, '""') + '"';
      const head = ["id", "rule", "account", "kind", "department", "trigger_at", "acted_at", "latency_min", "decided_by", "action", "evidence", "signals", "why_recorded", "outcome", "restore_min", "reason"];
      return [head.join(",")].concat(A.map((a) => [a.id, a.rule, a.account, a.kind, a.dept, a.trigger_at, a.acted_at, a.latency_min, RULE[a.rule].decider, RULE[a.rule].action, a.evidence.join("; "), a.signals.join("; "), hasWhy(a) ? "yes" : "no", a.outcome, a.restore_min, a.reason].map(q).join(","))).join("\n");
    }

    function checks() {
      const K = [], add = (id, name, expect, got, ok) => K.push({ id, name, expect, got: String(got), ok: !!ok });
      add("K1", "What, when, and why", "46 actions; 37 record a why (80.4%); 9 don't", `${SUM.actions} actions; ${SUM.with_why} with why (${SUM.with_why_pct}%); ${SUM.no_why} without`, SUM.actions === 46 && SUM.with_why === 37 && SUM.with_why_pct === 80.4 && SUM.no_why === 9);
      add("K2", "Every missing why is the anomaly rule", "All 9 are R4; R4 records a why on 1 of 10", noWhy.map((a) => a.rule).filter((r) => r === "R4").length + " of " + noWhy.length + " are R4; R4 " + PER_RULE.R4.with_why + " of " + PER_RULE.R4.count, noWhy.every((a) => a.rule === "R4") && PER_RULE.R4.with_why === 1 && PER_RULE.R4.count === 10);
      add("K3", "Wrong when there's no why", "5 reversed, 4 of them with no why; wrong 44.4% without a why vs 2.7% with one", `${SUM.reversed} reversed, ${SUM.reversed_no_why} with no why; ${SUM.wrong_pct_no_why}% vs ${SUM.wrong_pct_explained}%`, SUM.reversed === 5 && SUM.reversed_no_why === 4 && SUM.wrong_pct_no_why === 44.4 && SUM.wrong_pct_explained === 2.7);
      add("K4", "Time people lost", "610 minutes locked out across 5 reversals; 430 of them from actions with no why", `${SUM.disrupted_min} min; ${SUM.disrupted_min_no_why} from no why`, SUM.disrupted_min === 610 && SUM.disrupted_min_no_why === 430);
      const sftp = A.find((a) => a.account === "PAY-SFTP-01");
      add("K5", "Service and executive accounts", "3 disabled, 3 reversed; PAY-SFTP-01 down 3 h 40 min", `${SUM.svc_exec} disabled, ${SUM.svc_exec_reversed} reversed; PAY-SFTP-01 ${dur(sftp.restore_min)}`, SUM.svc_exec === 3 && SUM.svc_exec_reversed === 3 && sftp.restore_min === 220);
      add("K6", "Median time to act", "HR termination 12.5 min · Inactive 53 · Leaked credential 4.5 · Anomaly 1", D.rules.map((r) => r.id + " " + PER_RULE[r.id].median_latency_min).join(" · "), PER_RULE.R1.median_latency_min === 12.5 && PER_RULE.R2.median_latency_min === 53 && PER_RULE.R3.median_latency_min === 4.5 && PER_RULE.R4.median_latency_min === 1);
      const st = { reviews: {} }, q = queue()[0];
      const a = canReview(st, q, "audit"), b = canReview(st, q, "iam"), c = canReview(st, A.find((x) => hasWhy(x)).id, "iam"), d = canRequestChange(st, "ciso"), e = canRequestChange(st, "iam");
      st.change = { state: "requested", by: "iam" };
      const f = canDecideChange(st, "iam"), g = canDecideChange(st, "audit"), h = canDecideChange(st, "ciso");
      add("K7", "Approvals", "Audit can't review; IAM reviews; an action that records its why needs no review; only IAM requests; requester and audit can't approve; CISO approves", [a, b, c, d, e, f, g, h].map((x) => (x ? "blocked" : "ok")).join(", "), a && !b && c && d && !e && f && g && !h);
      add("K8", "Wording at 0 and 1", "No actions · 1 action · 9 actions · 40 min · 1 h · 3 h 40 min", [actText(0), actText(1), actText(9), dur(40), dur(60), dur(220)].join(" · "), actText(0) === "No actions" && actText(1) === "1 action" && dur(60) === "1 h" && dur(220) === "3 h 40 min");
      return K;
    }
    return { D, RULE, ACT, hasWhy, PER_RULE, SUM, queue, canReview, canRequestChange, canDecideChange, actText, csv, checks };
  }
  const api = { build, pl, dur };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.JA07Engine = api;
})(typeof window !== "undefined" ? window : this);
