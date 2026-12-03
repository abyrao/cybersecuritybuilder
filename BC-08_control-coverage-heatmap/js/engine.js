/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* BC-08 SOC 2 and ISO 27001 control coverage heatmap · engine. Pure functions, no DOM. Mirrors tools/reference_model.py exactly.
   SOC 2 criteria and ISO/IEC 27001:2022 Annex A references are real identifiers; every unit, number, and person is fictional. */
(function (root) {
  "use strict";
  const R1 = (x) => Math.floor(x * 10 + 0.5) / 10;
  const pct = (p, t) => (t ? R1((100 * p) / t) : 0);
  const pl = (n, one, many) => n.toLocaleString("en-US") + " " + (n === 1 ? one : many);

  function build(D) {
    const UNIT = {}; D.units.forEach((u) => { UNIT[u.id] = u; });
    const AREA = {}; D.areas.forEach((a) => { AREA[a.id] = a; });
    const band = (p) => D.bands.find((b) => p >= b.min).band;
    const CELLS = {};
    D.units.forEach((u) => D.areas.forEach((a) => {
      const src = a.central && u.inherits ? "CORP" : u.id, [p, t] = D.tests[src][a.id];
      CELLS[u.id + "|" + a.id] = { unit: u.id, area: a.id, passed: p, tests: t, pct: pct(p, t), band: band(pct(p, t)), source: src, soc2: u.soc2, iso: u.iso };
    }));
    const cell = (u, a) => CELLS[u + "|" + a];
    const PER_UNIT = {}; D.units.forEach((u) => { const cs = D.areas.map((a) => cell(u.id, a.id)), P = cs.reduce((t, c) => t + c.passed, 0), T = cs.reduce((t, c) => t + c.tests, 0);
      PER_UNIT[u.id] = { readiness: pct(P, T), passed: P, tests: T, below70: cs.filter((c) => c.pct < 70).length, failing: cs.filter((c) => c.band === "failing").length, inherited: cs.filter((c) => c.source !== u.id).length }; });
    const PER_AREA = {}; D.areas.forEach((a) => { const cs = D.units.map((u) => cell(u.id, a.id)); PER_AREA[a.id] = { low_units: cs.filter((c) => c.pct < 70).length, worst: Math.min(...cs.map((c) => c.pct)) }; });
    const arrTotal = R1(D.units.reduce((t, u) => t + u.arr, 0));
    const SUM = { soc2_cells: Object.values(CELLS).filter((c) => c.soc2).length, iso_cells: Object.values(CELLS).filter((c) => c.iso).length, arr_total: arrTotal,
      arr_outside_soc2: R1(D.units.filter((u) => !u.soc2).reduce((t, u) => t + u.arr, 0)), arr_outside_iso: R1(D.units.filter((u) => !u.iso).reduce((t, u) => t + u.arr, 0)),
      requests_total: D.units.reduce((t, u) => t + u.report_requests, 0), requests_outside_soc2: D.units.filter((u) => !u.soc2).reduce((t, u) => t + u.report_requests, 0),
      acc_low_rows: Object.values(CELLS).filter((c) => c.area === "ACC" && c.source === "CORP" && c.pct < 70).length };
    SUM.arr_outside_soc2_pct = pct(SUM.arr_outside_soc2, arrTotal);

    // approvals: st = { letter: {state: drafted|approved|sent, by, approver, sender}, scope: {state: requested|approved|rejected, by, approver} }
    function canDraft(persona) { return persona === "compliance" ? null : "Only the compliance lead drafts customer statements."; }
    function canApproveLetter(st, persona) {
      if (!st.letter) return "Nothing drafted yet.";
      if (persona === st.letter.by) return "You drafted this. Legal approves it.";
      if (persona !== "legal") return "Only the General Counsel approves what we tell customers about our audits.";
      return null;
    }
    function canSend(st, persona) {
      if (persona !== "sales") return "Sales sends the statement to customers.";
      if (!st.letter || st.letter.state !== "approved") return "Legal hasn't approved the statement yet.";
      return null;
    }
    function canRequestScope(persona) { return persona === "compliance" ? null : "Only the compliance lead requests a scope change."; }
    function canApproveScope(st, persona) {
      if (!st.scope) return "Nothing requested yet.";
      if (persona === st.scope.by) return "You requested this. The CISO approves it.";
      if (persona !== "ciso") return "Only the CISO approves an audit scope change.";
      return null;
    }
    const areaText = (n) => (n === 0 ? "No areas" : pl(n, "area", "areas"));

    function checks() {
      const K = [], add = (id, name, expect, got, ok) => K.push({ id, name, expect, got: String(got), ok: !!ok });
      add("K1", "Grid and scope", "6 units × 10 areas = 60 cells; 50 in SOC 2 scope; 30 in ISO 27001 scope", Object.keys(CELLS).length + " cells; SOC 2 " + SUM.soc2_cells + "; ISO " + SUM.iso_cells, Object.keys(CELLS).length === 60 && SUM.soc2_cells === 50 && SUM.iso_cells === 30);
      const L = PER_UNIT.LEDG;
      add("K2", "Ledgerly is outside the audit and below the bar", "53.0% readiness, 8 of 10 areas below 70%; outside SOC 2 scope; $17.0M ARR (14.8%), 118 report requests", L.readiness + "%, " + L.below70 + " below 70%; SOC 2 " + UNIT.LEDG.soc2 + "; $" + SUM.arr_outside_soc2 + "M (" + SUM.arr_outside_soc2_pct + "%), " + SUM.requests_outside_soc2 + " requests", L.readiness === 53 && L.below70 === 8 && !UNIT.LEDG.soc2 && SUM.arr_outside_soc2 === 17 && SUM.arr_outside_soc2_pct === 14.8 && SUM.requests_outside_soc2 === 118);
      add("K3", "One central control shows up in five rows", "Access control 62.5% (5 of 8 tests), inherited by 4 units plus Corporate IT", cell("CORP", "ACC").pct + "% in " + SUM.acc_low_rows + " rows", cell("CORP", "ACC").pct === 62.5 && SUM.acc_low_rows === 5);
      add("K4", "Strong units still inherit the weak control", "Payments: 91.8% readiness, 1 area below 70% (access, inherited)", PER_UNIT.PAY.readiness + "%, " + PER_UNIT.PAY.below70 + " below 70%, source " + cell("PAY", "ACC").source, PER_UNIT.PAY.readiness === 91.8 && PER_UNIT.PAY.below70 === 1 && cell("PAY", "ACC").source === "CORP");
      add("K5", "ISO 27001 certificate scope is narrower than SOC 2", "Outside ISO scope: Customer Portal, Data and Analytics, Ledgerly: $44.5M ARR", D.units.filter((u) => !u.iso).map((u) => u.id).join(", ") + ": $" + SUM.arr_outside_iso + "M", SUM.arr_outside_iso === 44.5);
      add("K6", "Bands", "90 strong · 89.9 ok · 75 ok · 74.9 weak · 60 weak · 59.9 failing", [90, 89.9, 75, 74.9, 60, 59.9].map((x) => x + " " + band(x)).join(" · "), band(90) === "strong" && band(89.9) === "ok" && band(75) === "ok" && band(74.9) === "weak" && band(60) === "weak" && band(59.9) === "failing");
      const st = {};
      const a = canSend(st, "sales"), b = canDraft("sales"), c = canDraft("compliance");
      st.letter = { state: "drafted", by: "compliance" };
      const d = canApproveLetter(st, "compliance"), e = canApproveLetter(st, "sales"), f = canApproveLetter(st, "legal");
      st.letter.state = "approved";
      const g = canSend(st, "sales"), h = canApproveScope({ scope: { by: "compliance" } }, "compliance"), i = canApproveScope({ scope: { by: "compliance" } }, "ciso");
      add("K7", "Approvals", "Sales can't send before approval or draft; compliance drafts; drafter and sales can't approve; legal approves; sales sends; scope change: requester blocked, CISO approves", [a, b, c, d, e, f, g, h, i].map((x) => (x ? "blocked" : "ok")).join(", "), a && b && !c && d && e && !f && !g && h && !i);
      add("K8", "Counts read correctly at 0 and 1", "No areas · 1 area · 8 areas", [areaText(0), areaText(1), areaText(8)].join(" · "), areaText(0) === "No areas" && areaText(1) === "1 area");
      return K;
    }
    return { D, UNIT, AREA, CELLS, cell, band, PER_UNIT, PER_AREA, SUM, canDraft, canApproveLetter, canSend, canRequestScope, canApproveScope, areaText, checks };
  }
  const api = { build, pl };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.BC08Engine = api;
})(typeof window !== "undefined" ? window : this);
