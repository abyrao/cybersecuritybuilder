/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* OC-09 Exceptions · engine. Pure functions, no DOM. Mirrors tools/reference_model.py exactly.
   Every person, system, and number is fictional. */
(function (root) {
  "use strict";
  const R0 = (x) => Math.floor(x + 0.5);
  const R1 = (x) => Math.floor(x * 10 + 0.5) / 10;
  const pl = (n, one, many) => n.toLocaleString("en-US") + " " + (n === 1 ? one : many);
  const DAY = 86400000;
  const toD = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
  const iso = (t) => new Date(t).toISOString().slice(0, 10);
  const addDays = (s, n) => iso(toD(s) + n * DAY);
  const diff = (a, b) => Math.round((toD(a) - toD(b)) / DAY);
  const statusOf = (d) => (d < 0 ? "expired" : d <= 14 ? "due" : d <= 30 ? "soon" : "ok");
  const dayText = (d) => (d < 0 ? pl(-d, "day", "days") + " overdue" : d === 0 ? "expires today" : pl(d, "day", "days") + " left");

  function build(D) {
    const P = D.people, EX = D.exceptions, BY = {}; EX.forEach((e) => { BY[e.id] = e; });
    const active = (name) => !!(P[name] && P[name].active);
    // recompute dates and reminders from first principles
    function derive(e) {
      const expiry = addDays(e.opened, D.cycle_days * (e.renewals + 1)), start = addDays(expiry, -D.cycle_days), days = diff(expiry, D.as_of), rem = [];
      D.remind_days.forEach((d) => { const dt = addDays(expiry, -d); if (dt >= start && dt <= D.as_of) rem.push({ date: dt, kind: "owner", delivered: active(e.owner) }); });
      for (let k = 1; addDays(expiry, 7 * k) <= D.as_of; k++) rem.push({ date: addDays(expiry, 7 * k), kind: "escalation", delivered: true });
      return { expiry, days_left: days, status: statusOf(days), reminders: rem };
    }
    const DV = {}; EX.forEach((e) => { DV[e.id] = derive(e); });
    const cnt = (f) => EX.filter(f).length;
    const expired = EX.filter((e) => DV[e.id].status === "expired"), perm = EX.filter((e) => e.renewals >= 3), all = EX.flatMap((e) => DV[e.id].reminders);
    const ages = EX.map((e) => e.age_days).sort((a, b) => a - b), n = ages.length;
    const SUM = {
      open: EX.length, expired: expired.length, due: cnt((e) => DV[e.id].status === "due"), soon: cnt((e) => DV[e.id].status === "soon"), ok: cnt((e) => DV[e.id].status === "ok"),
      expired_high: expired.filter((e) => e.risk === "High").length,
      renewed_3plus: perm.length, renewed_3plus_avg_age_days: R0(perm.reduce((t, e) => t + e.age_days, 0) / perm.length),
      renewed_3plus_avg_age_months: R1(perm.reduce((t, e) => t + e.age_days, 0) / perm.length / 30.4),
      oldest_id: EX.reduce((a, e) => (e.age_days > a.age_days ? e : a)).id, oldest_age_days: ages[n - 1],
      median_age_days: R1((ages[n / 2 - 1] + ages[n / 2]) / 2),
      owner_left: cnt((e) => !active(e.owner)), owner_left_name: "Dale Whitford",
      reminders_sent: all.length, reminders_bounced: all.filter((r) => !r.delivered).length, escalations: all.filter((r) => r.kind === "escalation").length,
      reminders_on_expired: expired.reduce((t, e) => t + DV[e.id].reminders.length, 0), high: cnt((e) => e.risk === "High"),
    };
    const BYCAT = {}; EX.forEach((e) => { const c = (BYCAT[e.category] = BYCAT[e.category] || { count: 0, expired: 0, renewed_3plus: 0 }); c.count++; c.expired += DV[e.id].status === "expired" ? 1 : 0; c.renewed_3plus += e.renewals >= 3 ? 1 : 0; });

    // live state: st = { req: {id: {by}}, renewed: {id: {by}}, closed: {id: {by}}, owner: {id: name} }
    const OWNER_PERSONA = "Marcus Lee";
    function current(e, st) {
      const owner = (st.owner && st.owner[e.id]) || e.owner;
      if (st.closed && st.closed[e.id]) return { owner, status: "closed", days_left: null, expiry: DV[e.id].expiry, renewals: e.renewals };
      if (st.renewed && st.renewed[e.id]) { const ex = addDays(D.as_of, D.cycle_days); return { owner, status: "ok", days_left: D.cycle_days, expiry: ex, renewals: e.renewals + 1 }; }
      return { owner, status: DV[e.id].status, days_left: DV[e.id].days_left, expiry: DV[e.id].expiry, renewals: e.renewals };
    }
    const needsCiso = (e) => e.renewals >= 2;
    function canRequest(e, st, persona) {
      const c = current(e, st);
      if (c.status === "closed") return "This exception is closed.";
      if (st.req && st.req[e.id]) return "A renewal is already waiting for approval.";
      if (persona === "grc" || (persona === "owner" && c.owner === OWNER_PERSONA)) return null;
      return persona === "owner" ? "You don't own this exception." : "The owner or GRC requests a renewal.";
    }
    function canApprove(e, st, persona) {
      const r = st.req && st.req[e.id];
      if (!r) return "No renewal requested yet.";
      if (persona === r.by) return "You requested this renewal. Someone else approves it.";
      if (needsCiso(e) && persona !== "ciso") return "This would be renewal " + (e.renewals + 1) + ". From the third renewal on, only the CISO approves.";
      if (persona !== "arch" && persona !== "ciso") return "Only the security architect or the CISO approves a renewal.";
      return null;
    }
    function canClose(e, st, persona) {
      const c = current(e, st);
      if (c.status === "closed") return "Already closed.";
      if (persona === "grc" || (persona === "owner" && c.owner === OWNER_PERSONA)) return null;
      return "The owner or GRC closes an exception once the fix is in.";
    }
    function canReassign(e, st, persona, to) {
      if (persona !== "grc") return "Only GRC reassigns ownership.";
      if (!active(to)) return to + " has left the company.";
      if (((st.owner && st.owner[e.id]) || e.owner) === to) return "Already the owner.";
      return null;
    }
    const exText = (k) => (k === 0 ? "No exceptions" : pl(k, "exception", "exceptions"));

    function checks() {
      const K = [], add = (id, name, expect, got, ok) => K.push({ id, name, expect, got: String(got), ok: !!ok });
      add("K1", "Status counts", "28 open: 7 expired, 4 due within 14 days, 6 within 30, 11 later", `${SUM.open} open: ${SUM.expired} expired, ${SUM.due} due, ${SUM.soon} soon, ${SUM.ok} later`, SUM.open === 28 && SUM.expired === 7 && SUM.due === 4 && SUM.soon === 6 && SUM.ok === 11);
      add("K2", "Expired, still in force", "7 expired (5 high risk) after 38 reminders and escalations", `${SUM.expired} expired (${SUM.expired_high} high) after ${SUM.reminders_on_expired}`, SUM.expired_high === 5 && SUM.reminders_on_expired === 38);
      add("K3", "90 days that never end", "5 renewed 3+ times, average age 408 days (13.4 months); oldest EX-312 at 500 days", `${SUM.renewed_3plus}, ${SUM.renewed_3plus_avg_age_days} days (${SUM.renewed_3plus_avg_age_months} months); ${SUM.oldest_id} ${SUM.oldest_age_days}`, SUM.renewed_3plus === 5 && SUM.renewed_3plus_avg_age_days === 408 && SUM.renewed_3plus_avg_age_months === 13.4 && SUM.oldest_id === "EX-312");
      add("K4", "Owner left", "Dale Whitford owns 4; 13 of 57 reminders bounced", `${SUM.owner_left}; ${SUM.reminders_bounced} of ${SUM.reminders_sent} bounced`, SUM.owner_left === 4 && SUM.reminders_bounced === 13 && SUM.reminders_sent === 57);
      add("K5", "Status edges", "-1 expired · 0 due · 14 due · 15 soon · 30 soon · 31 ok", [-1, 0, 14, 15, 30, 31].map((d) => d + " " + statusOf(d)).join(" · "), statusOf(-1) === "expired" && statusOf(0) === "due" && statusOf(14) === "due" && statusOf(15) === "soon" && statusOf(30) === "soon" && statusOf(31) === "ok");
      const a = DV["EX-311"], b = DV["EX-302"];
      add("K6", "Reminder schedule", "EX-311 (5 days left): 3 reminders; EX-302 (30 days overdue): 4 to the owner, all bounced, plus 4 escalations", `EX-311 ${a.reminders.length}; EX-302 ${b.reminders.filter((r) => r.kind === "owner").length} owner (${b.reminders.filter((r) => !r.delivered).length} bounced) + ${b.reminders.filter((r) => r.kind === "escalation").length}`, a.reminders.length === 3 && b.reminders.filter((r) => r.kind === "owner" && !r.delivered).length === 4 && b.reminders.filter((r) => r.kind === "escalation").length === 4);
      const st = { req: {}, renewed: {}, closed: {}, owner: {} }, e1 = BY["EX-307"], e2 = BY["EX-301"], e3 = BY["EX-302"];
      const c1 = canRequest(e1, st, "arch"), c2 = canRequest(e1, st, "owner"); st.req[e1.id] = { by: "owner" };
      const c3 = canApprove(e1, st, "owner"), c4 = canApprove(e1, st, "arch"); st.req[e2.id] = { by: "owner" };
      const c5 = canApprove(e2, st, "arch"), c6 = canApprove(e2, st, "ciso"), c7 = canReassign(e3, st, "grc", "Dale Whitford"), c8 = canReassign(e3, st, "grc", "Marcus Lee");
      add("K7", "Approvals", "Architect can't request; owner requests; requester can't approve; architect approves renewal 1; renewal 5 needs the CISO; can't reassign to someone who left", [c1, c2, c3, c4, c5, c6, c7, c8].map((x) => (x ? "blocked" : "ok")).join(", "), c1 && !c2 && c3 && !c4 && c5 && !c6 && c7 && !c8);
      add("K8", "Wording", "No exceptions · 1 exception · expires today · 1 day left · 30 days overdue", [exText(0), exText(1), dayText(0), dayText(1), dayText(-30)].join(" · "), exText(0) === "No exceptions" && exText(1) === "1 exception" && dayText(1) === "1 day left" && dayText(-30) === "30 days overdue");
      return K;
    }
    return { D, P, EX, BY, DV, SUM, BYCAT, active, current, needsCiso, canRequest, canApprove, canClose, canReassign, exText, dayText, addDays, diff, checks };
  }
  const api = { build, pl };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.OC09Engine = api;
})(typeof window !== "undefined" ? window : this);
