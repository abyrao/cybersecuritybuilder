/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* OC-07 Policy-to-NIST CSF 2.0 mapper · engine. Pure functions, no DOM. Mirrors tools/reference_model.py exactly.
   CSF 2.0 category IDs and names are NIST's; every policy, statement, owner, and date is fictional. */
(function (root) {
  "use strict";
  const pl = (n, one, many) => n.toLocaleString("en-US") + " " + (n === 1 ? one : many);
  const PERSON = { grc: "Sofia Grant", owner: "Marcus Lee", ciso: "Dev Mehta" };

  function build(D) {
    const POL = {}; D.policies.forEach((p) => { POL[p.id] = p; });
    const CAT = {}; D.categories.forEach((c) => { CAT[c.id] = c; });
    const STM = {}; D.statements.forEach((s) => { STM[s.id] = s; });
    function coverage(decisions, added) {
      const stmts = D.statements.concat(added || []), cov = {};
      D.categories.forEach((c) => {
        const hits = [];
        stmts.forEach((s) => s.maps.forEach(([cid, conf]) => {
          if (cid !== c.id) return;
          const d = decisions[s.id + "|" + cid];
          if (d === "rejected") return;
          if (conf === "low" && d !== "accepted") return;
          hits.push(s);
        }));
        const level = hits.length >= 2 && hits.some((s) => s.modal === "must") ? "full" : hits.length ? "partial" : "none";
        cov[c.id] = { level, statements: hits.map((s) => s.id), policies: [...new Set(hits.map((s) => s.policy))].sort() };
      });
      return cov;
    }
    const counts = (cov) => ({ full: Object.values(cov).filter((v) => v.level === "full").length, partial: Object.values(cov).filter((v) => v.level === "partial").length, none: Object.values(cov).filter((v) => v.level === "none").length });
    const lows = []; D.statements.forEach((s) => s.maps.forEach(([c, conf]) => { if (conf === "low") lows.push(s.id + "|" + c); }));
    const orphans = D.statements.filter((s) => !s.maps.length).map((s) => s.id);
    const stale = D.policies.filter((p) => p.months >= D.stale_months).map((p) => p.id);
    const BASE = coverage({}, []);
    const byFunction = (cov) => { const o = {}; D.functions.forEach((f) => { const cs = D.categories.filter((c) => c.id.startsWith(f.id)); o[f.id] = { full: cs.filter((c) => cov[c.id].level === "full").length, total: cs.length }; }); return o; };
    const perPolicy = () => { const o = {}; D.policies.forEach((p) => { o[p.id] = [...new Set(D.statements.filter((s) => s.policy === p.id).flatMap((s) => s.maps.filter((m) => m[1] !== "low").map((m) => m[0])))].sort(); }); return o; };
    const lowsOf = (pid) => lows.filter((k) => STM[k.split("|")[0]].policy === pid);

    // approvals
    function canDecide(persona) { return persona === "grc" ? null : "Only the GRC analyst reviews low-confidence suggestions."; }
    function canSignOff(pid, st, persona) {
      if (PERSON[persona] !== POL[pid].owner) return "Only the policy owner (" + POL[pid].owner + ") signs off this mapping.";
      if (st.signed[pid]) return "Already signed off.";
      const open = lowsOf(pid).filter((k) => !st.decisions[k]);
      if (open.length) return pl(open.length, "suggestion still needs", "suggestions still need") + " the GRC analyst's review.";
      return null;
    }
    function canPropose(persona) { return persona === "grc" ? null : "Only the GRC analyst proposes new policy language."; }
    function canApproveDraft(draft, persona) {
      if (persona === draft.by) return "You proposed this. The policy owner approves it.";
      if (PERSON[persona] !== POL[draft.policy].owner) return "Only the policy owner (" + POL[draft.policy].owner + ") approves new language in " + POL[draft.policy].name + ".";
      return null;
    }
    function canPublish(st, persona) {
      if (persona !== "ciso") return "Only the CISO publishes the coverage report.";
      const open = lows.filter((k) => !st.decisions[k]);
      if (open.length) return pl(open.length, "suggestion is", "suggestions are") + " still unreviewed.";
      return null;
    }
    const catText = (n) => (n === 0 ? "No categories" : pl(n, "category", "categories"));

    function checks() {
      const K = [], add = (id, name, expect, got, ok) => K.push({ id, name, expect, got: String(got), ok: !!ok });
      const c0 = counts(BASE);
      add("K1", "Scope", "9 policies, 49 statements, 22 CSF 2.0 categories", D.policies.length + " policies, " + D.statements.length + " statements, " + D.categories.length + " categories", D.policies.length === 9 && D.statements.length === 49 && D.categories.length === 22);
      add("K2", "Coverage before review", "14 full, 4 partial, 4 none", c0.full + " full, " + c0.partial + " partial, " + c0.none + " none", c0.full === 14 && c0.partial === 4 && c0.none === 4);
      const fn = byFunction(BASE);
      add("K3", "Recover has no coverage at all", "RC: 0 of 2 categories covered; RC.RP and RC.CO none", "RC " + fn.RC.full + " of " + fn.RC.total + "; RC.RP " + BASE["RC.RP"].level + ", RC.CO " + BASE["RC.CO"].level, fn.RC.full === 0 && BASE["RC.RP"].level === "none" && BASE["RC.CO"].level === "none");
      const all = {}; lows.forEach((k) => { all[k] = "accepted"; }); const ca = counts(coverage(all, []));
      add("K4", "Accepting every weak suggestion still leaves gaps", "8 low-confidence suggestions; accepting all: 15 full, 5 partial, 2 none", lows.length + " suggestions; " + ca.full + " full, " + ca.partial + " partial, " + ca.none + " none", lows.length === 8 && ca.full === 15 && ca.partial === 5 && ca.none === 2);
      add("K5", "Stale policies", "3 past 24 months: Access Control (43), Incident Response (33), Backup and Recovery (49)", stale.map((id) => POL[id].name.replace(" Policy", "") + " (" + POL[id].months + ")").join(", "), stale.join(",") === "POL-02,POL-04,POL-08" && POL["POL-08"].months === 49);
      add("K6", "Statements that map to nothing", "2: fax machines (S17), two-person invoice approval (S27)", orphans.join(", "), orphans.join(",") === "S17,S27");
      const pp = perPolicy();
      add("K7", "The newest policy maps widest", "AI Acceptable Use: 7 categories; Access Control: 1", pp["POL-09"].length + " vs " + pp["POL-02"].length, pp["POL-09"].length === 7 && pp["POL-02"].length === 1);
      const draft = { by: "grc", policy: "POL-08" }, st = { decisions: {}, signed: {} };
      const a = canDecide("owner"), b = canSignOff("POL-08", st, "owner");
      st.decisions["S41|RC.RP"] = "accepted";
      const c = canSignOff("POL-08", st, "grc"), d = canSignOff("POL-08", st, "owner"), e = canApproveDraft(draft, "grc"), f = canApproveDraft(draft, "owner"), g = canPublish(st, "ciso"), h = canPublish(st, "owner");
      add("K8", "Approvals", "Owner can't review suggestions; owner sign-off waits for review; only the owner signs off; the proposer can't approve; the owner approves; CISO publish waits for all reviews; only the CISO publishes", [a, b, c, d, e, f, g, h].map((x) => (x ? "blocked" : "ok")).join(", "), a && b && c && !d && e && !f && g && h);
      const added = [{ id: "N1", policy: "POL-08", modal: "must", maps: [["RC.RP", "high"]] }, { id: "N2", policy: "POL-08", modal: "must", maps: [["RC.CO", "high"]] }];
      const cn = coverage({}, added);
      add("K9", "Adding drafted language closes the Recover gap", "With 2 new Backup and Recovery statements: RC.RP partial, RC.CO partial", "RC.RP " + cn["RC.RP"].level + ", RC.CO " + cn["RC.CO"].level, cn["RC.RP"].level === "partial" && cn["RC.CO"].level === "partial");
      add("K10", "Counts read correctly at 0 and 1", "No categories · 1 category · 22 categories", [catText(0), catText(1), catText(22)].join(" · "), catText(0) === "No categories" && catText(1) === "1 category");
      return K;
    }
    return { D, POL, CAT, STM, coverage, counts, lows, orphans, stale, BASE, byFunction, perPolicy, lowsOf, canDecide, canSignOff, canPropose, canApproveDraft, canPublish, catText, checks };
  }
  const api = { build, pl, PERSON };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.OC07Engine = api;
})(typeof window !== "undefined" ? window : this);
