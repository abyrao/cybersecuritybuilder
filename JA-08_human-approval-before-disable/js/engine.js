/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* JA-08 Hold · engine. Pure functions, no DOM. Mirrors tools/reference_model.py exactly.
   Every person, account, and number is fictional. */
(function (root) {
  "use strict";
  const pl = (n, one, many) => n.toLocaleString("en-US") + " " + (n === 1 ? one : many);
  const PNAME = { owner: "Marcus Lee", iam: "Chris Yoon", ciso: "Dev Mehta", ceo: "Morgan Hale" };

  function build(D) {
    const SVC = {}; D.services.forEach((s) => { SVC[s.account] = s; });
    const EXEC = new Set(D.execs);
    const isProtected = (acct) => !!SVC[acct] || EXEC.has(acct);
    const R = D.replay.map((r) => ({ ...r, policy: isProtected(r.account) ? "hold" : "auto" }));
    const held = R.filter((r) => r.policy === "hold"), auto = R.filter((r) => r.policy === "auto");
    const approverOf = (q) => (q.kind === "Service" ? (SVC[q.account].owner || D.fallback_approver) : q.account === "Dev Mehta" ? D.ceo : "Dev Mehta");
    const escalationOf = (q, a) => (q.kind === "Service" ? (a === D.fallback_approver ? "Dev Mehta" : D.fallback_approver) : a === "Dev Mehta" ? D.ceo : null);
    const overdue = (mins, rule) => mins > D.sla_min[rule];
    const Q = D.queue.map((q) => { const a = approverOf(q); return { ...q, approver: a, escalation: escalationOf(q, a), sla_min: D.sla_min[q.rule], overdue: overdue(q.flagged_min_ago, q.rule) }; });
    const QBY = {}; Q.forEach((q) => { QBY[q.id] = q; });
    const SUM = {
      nov_actions: R.length, nov_held: held.length, nov_auto: auto.length,
      nov_held_reversed: held.filter((r) => r.outcome === "reversed").length, nov_held_true: held.filter((r) => r.outcome !== "reversed").length,
      nov_min_avoided: held.reduce((t, r) => t + r.restore_min, 0), nov_min_remaining: auto.reduce((t, r) => t + r.restore_min, 0),
      nov_reversed_remaining: auto.filter((r) => r.outcome === "reversed").length,
      execs: D.execs.length, services: D.services.length, services_no_owner: D.services.filter((s) => !s.owner).length, protected: D.execs.length + D.services.length,
      queue: Q.length, queue_overdue: Q.filter((q) => q.overdue).length, queue_compromise: Q.filter((q) => q.truth === "compromise").length,
      queue_to_iam: Q.filter((q) => q.approver === "Chris Yoon").length, queue_to_ciso: Q.filter((q) => q.approver === "Dev Mehta").length, queue_to_ceo: Q.filter((q) => q.approver === "Morgan Hale").length,
    };

    // st = { decided: {id: {decision: "disable"|"keep", by}}, owners: {account: name} }
    function canDecide(q, st, persona) {
      if (persona === "bot") return "The bot can contain, but it can't approve its own request.";
      if (st.decided && st.decided[q.id]) return "Already decided.";
      const me = PNAME[persona];
      if (me === q.account) return "This is your own account. " + (q.escalation || q.approver) + " decides.";
      const ok = [q.approver].concat(q.overdue && q.escalation ? [q.escalation] : []);
      if (!ok.includes(me)) return q.approver + " decides" + (q.overdue && q.escalation ? " (or " + q.escalation + ", since it's past its time limit)." : ".");
      return null;
    }
    function canAssignOwner(st, persona, acct, to) {
      if (persona !== "iam") return "Only the IAM lead assigns service account owners.";
      if (!SVC[acct]) return "Not a protected service account.";
      if ((st.owners && st.owners[acct]) || SVC[acct].owner) return "It already has an owner.";
      if (!to) return "Pick an owner.";
      return null;
    }
    const reqText = (n) => (n === 0 ? "No requests" : pl(n, "request", "requests"));
    const minText = (m) => (m < 60 ? m + " min" : Math.floor(m / 60) + " h" + (m % 60 ? " " + (m % 60) + " min" : ""));

    function checks() {
      const K = [], add = (id, name, expect, got, ok) => K.push({ id, name, expect, got: String(got), ok: !!ok });
      add("K1", "November, replayed", "46 actions: 3 held for a person, 43 automatic; all 3 held were wrong; no true positive delayed", `${SUM.nov_actions}: ${SUM.nov_held} held, ${SUM.nov_auto} auto; ${SUM.nov_held_reversed} wrong; ${SUM.nov_held_true} true`, SUM.nov_actions === 46 && SUM.nov_held === 3 && SUM.nov_held_reversed === 3 && SUM.nov_held_true === 0);
      add("K2", "Time saved, and what's left", "335 of 610 minutes avoided; 2 wrong disablements remain (275 min)", `${SUM.nov_min_avoided} avoided; ${SUM.nov_reversed_remaining} remain (${SUM.nov_min_remaining} min)`, SUM.nov_min_avoided === 335 && SUM.nov_reversed_remaining === 2 && SUM.nov_min_remaining === 275);
      add("K3", "Protected list", "59 = 18 executives + 41 service accounts; 9 services have no owner", `${SUM.protected} = ${SUM.execs} + ${SUM.services}; ${SUM.services_no_owner} ownerless`, SUM.protected === 59 && SUM.execs === 18 && SUM.services_no_owner === 9);
      add("K4", "Routing", "H-01 Marcus Lee · H-02 Dev Mehta · H-03 Marcus Lee · H-04 Morgan Hale · H-05 Chris Yoon · H-06 Dev Mehta", Q.map((q) => q.id + " " + q.approver).join(" · "), Q.map((q) => q.approver).join(",") === "Marcus Lee,Dev Mehta,Marcus Lee,Morgan Hale,Chris Yoon,Dev Mehta");
      add("K5", "Time limits", "Leaked credential 15 min, anomaly 60; 15 on time, 16 late; H-05 and H-06 overdue, escalating to Dev Mehta and Morgan Hale", `${overdue(15, "R3") ? "15 late" : "15 on time"}, ${overdue(16, "R3") ? "16 late" : "16 on time"}; ${Q.filter((q) => q.overdue).map((q) => q.id + "→" + q.escalation).join(", ")}`, !overdue(15, "R3") && overdue(16, "R3") && Q.filter((q) => q.overdue).map((q) => q.id + q.escalation).join() === "H-05Dev Mehta,H-06Morgan Hale");
      const st = { decided: {} };
      const a = canDecide(QBY["H-04"], st, "ciso"), b = canDecide(QBY["H-04"], st, "ceo");
      add("K6", "Nobody decides on their own account", "Dev Mehta can't decide on his own account; the CEO can", [a, b].map((x) => (x ? "blocked" : "ok")).join(", "), a && !b);
      const c = canDecide(QBY["H-01"], st, "bot"), d = canDecide(QBY["H-01"], st, "iam"), e = canDecide(QBY["H-01"], st, "owner"), f = canDecide(QBY["H-05"], st, "ciso"), g = canDecide(QBY["H-02"], st, "ceo"), h = canAssignOwner(st, "owner", "svc-report-etl", "Daniel Cho"), i = canAssignOwner(st, "iam", "svc-report-etl", "Daniel Cho");
      add("K7", "Approvals", "Bot blocked; IAM can't decide an owned service; owner decides; CISO decides an overdue escalation; CEO can't skip the CISO on time; only IAM assigns owners", [c, d, e, f, g, h, i].map((x) => (x ? "blocked" : "ok")).join(", "), c && d && !e && !f && g && h && !i);
      add("K8", "Wording", "No requests · 1 request · 6 requests · 9 min · 1 h 14 min", [reqText(0), reqText(1), reqText(6), minText(9), minText(74)].join(" · "), reqText(0) === "No requests" && reqText(1) === "1 request" && minText(74) === "1 h 14 min");
      return K;
    }
    return { D, SVC, EXEC, isProtected, R, held, auto, Q, QBY, SUM, PNAME, canDecide, canAssignOwner, reqText, minText, checks };
  }
  const api = { build, pl };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.JA08Engine = api;
})(typeof window !== "undefined" ? window : this);
