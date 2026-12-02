/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* JA-06 Permission matrix for AI agents and service accounts · engine. Pure functions, no DOM. Mirrors tools/reference_model.py exactly.
   All identities, people, and numbers are fictional. */
(function (root) {
  "use strict";
  const pl = (n, one, many) => n.toLocaleString("en-US") + " " + (n === 1 ? one : many);
  const PERSON = { fin: "Marisol Vega", plat: "Kenji Mori", iam: null, ciso: null };

  function build(D) {
    const ID = {}; D.identities.forEach((i) => { ID[i.id] = i; });
    const SYS = {}; D.systems.forEach((s) => { SYS[s.id] = s; });
    const POL = {}; D.policies.forEach((p) => { POL[p.id] = p; });
    const G = D.grants.map((g) => Object.assign({}, g));
    function flags(g) {
      const f = [], i = ID[g.identity];
      if (i.kind === "agent" && g.level === "approve") f.push("P1");
      if ((g.level === "write" || g.level === "approve") && G.some((x) => x.identity === g.identity && x.system === g.system && x.level === (g.level === "write" ? "approve" : "write"))) f.push("P2");
      if (g.last_used === null || g.last_used >= 90) f.push("P3");
      if (!g.declared) f.push("P5");
      return f;
    }
    const rec = (g) => (g.flags.includes("P1") || g.flags.includes("P3") || (g.flags.includes("P2") && g.level === "approve") ? "remove" : "keep");
    G.forEach((g) => { g.flags = flags(g); g.rec = rec(g); });
    const GR = {}; G.forEach((g) => { GR[g.id] = g; });
    const ownerIssue = D.identities.filter((i) => i.owner === null || D.people[i.owner] === "Left the company").map((i) => i.id);
    const sod = [...new Set(G.filter((g) => g.flags.includes("P2")).map((g) => g.identity))].sort();
    const isAgent = (g) => ID[g.identity].kind === "agent";
    const SUM = { identities: D.identities.length, agents: D.identities.filter((i) => i.kind === "agent").length, services: D.identities.filter((i) => i.kind === "service").length, systems: D.systems.length, grants: G.length,
      policy: { P1: G.filter((g) => g.flags.includes("P1")).length, P2: sod.length, P3: G.filter((g) => g.flags.includes("P3")).length, P4: ownerIssue.length, P5: G.filter((g) => g.flags.includes("P5")).length },
      remove: G.filter((g) => g.rec === "remove").map((g) => g.id), keep_count: G.filter((g) => g.rec === "keep").length, sod_identities: sod, owner_issue: ownerIssue,
      agent_approve_before: G.filter((g) => g.level === "approve" && isAgent(g)).length, agent_approve_after: G.filter((g) => g.level === "approve" && isAgent(g) && g.rec === "keep").length,
      per_identity: Object.fromEntries(D.identities.map((i) => [i.id, { grants: G.filter((g) => g.identity === i.id).length, remove: G.filter((g) => g.identity === i.id && g.rec === "remove").length }])) };
    const addDays = (iso, n) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
    const exceptionUntil = addDays(D.as_of, D.exception_days);
    const ownerStatus = (i) => (i.owner === null ? "No owner" : D.people[i.owner] || "Unknown");
    const grantsOf = (iid) => G.filter((g) => g.identity === iid);

    // approvals. st = { accepted: {iid: who}, exceptions: [{id, grant, by, reason, state, decidedBy}], applied: {iid: {who, removed}}, owners: {iid: {name, by}} }
    function ownerOk(iid, st) { const i = ID[iid]; const owner = (st.owners[iid] || {}).name || i.owner; return owner && D.people[owner] !== "Left the company" ? owner : null; }
    function canAccept(iid, st, persona) {
      const owner = ownerOk(iid, st);
      if (!owner) return "No current owner. The CISO assigns one first.";
      if (PERSON[persona] !== owner) return "Only the owner (" + owner + ") accepts this plan.";
      if (st.accepted[iid]) return "Already accepted.";
      return null;
    }
    function canRequestException(grantId, st, persona) {
      const g = GR[grantId], owner = ownerOk(g.identity, st);
      if (g.rec !== "remove") return "This grant isn't being removed.";
      if (!g.used30) return "Unused access doesn't get an exception.";
      if (PERSON[persona] !== owner) return "Only the owner can ask to keep it.";
      if (st.exceptions.some((x) => x.grant === grantId)) return "An exception is already on file for this grant.";
      return null;
    }
    function canDecideException(exc, persona) {
      if (persona === exc.by) return "You asked for this exception. Someone else decides it.";
      if (persona !== "ciso") return "Only the CISO decides exceptions.";
      return null;
    }
    function canApply(iid, st, persona) {
      if (persona !== "iam") return "Only the IAM lead applies changes.";
      if (st.applied[iid]) return "Already applied.";
      if (!st.accepted[iid]) return "The owner hasn't accepted the plan yet.";
      const open = st.exceptions.filter((x) => GR[x.grant].identity === iid && x.state === "open");
      if (open.length) return pl(open.length, "exception is", "exceptions are") + " still waiting for the CISO.";
      return null;
    }
    function canAssignOwner(iid, persona) { if (!ownerIssue.includes(iid)) return "This identity has a current owner."; if (persona !== "ciso") return "Only the CISO assigns a new owner."; return null; }
    function removedOnApply(iid, st) { return grantsOf(iid).filter((g) => g.rec === "remove" && !st.exceptions.some((x) => x.grant === g.id && x.state === "approved")).map((g) => g.id); }
    const grantText = (n) => (n === 0 ? "No grants" : pl(n, "grant", "grants"));

    function checks() {
      const K = [], add = (id, name, expect, got, ok) => K.push({ id, name, expect, got: String(got), ok: !!ok });
      add("K1", "Scope", "14 identities (8 agents, 6 service accounts), 9 systems, 43 grants", SUM.identities + " identities (" + SUM.agents + " agents, " + SUM.services + " service accounts), " + SUM.systems + " systems, " + SUM.grants + " grants", SUM.identities === 14 && SUM.agents === 8 && SUM.services === 6 && SUM.systems === 9 && SUM.grants === 43);
      const ap = G.find((g) => g.identity === "AG1" && g.system === "PAY" && g.level === "approve"), wr = G.find((g) => g.identity === "AG1" && g.system === "PAY" && g.level === "write");
      add("K2", "The invoice agent can pay what it enters", "invoice-agent: write and approve on Payments; 41 approvals, $118,400 in 30 days; not in its intake", "write " + (wr ? wr.used30 : 0) + ", approve " + ap.used30 + ", $" + ap.approved_value.toLocaleString("en-US") + ", declared " + ap.declared, wr && ap.used30 === 41 && ap.approved_value === 118400 && !ap.declared && ap.flags.includes("P1") && ap.flags.includes("P2"));
      const P = SUM.policy;
      add("K3", "Policy counts", "P1 2 · P2 3 · P3 11 · P4 2 · P5 12", ["P1 " + P.P1, "P2 " + P.P2, "P3 " + P.P3, "P4 " + P.P4, "P5 " + P.P5].join(" · "), P.P1 === 2 && P.P2 === 3 && P.P3 === 11 && P.P4 === 2 && P.P5 === 12);
      add("K4", "Right-sizing", "Remove 13 of 43; 30 remain; agents holding approve: 2 → 0", "remove " + SUM.remove.length + "; keep " + SUM.keep_count + "; agents with approve " + SUM.agent_approve_before + " → " + SUM.agent_approve_after, SUM.remove.length === 13 && SUM.keep_count === 30 && SUM.agent_approve_before === 2 && SUM.agent_approve_after === 0);
      const sa1 = grantsOf("SA1");
      add("K5", "A departed owner means a new owner, not lost access", "svc-payroll-sync: owner left; 0 of 3 grants removed; Priya Nair suggested", ownerStatus(ID.SA1) + "; " + sa1.filter((g) => g.rec === "remove").length + " of " + sa1.length + " removed; suggest " + D.suggested_owner.SA1, ownerIssue.includes("SA1") && sa1.every((g) => g.rec === "keep") && D.suggested_owner.SA1 === "Priya Nair");
      const ag5 = grantsOf("AG5");
      add("K6", "Declared, used, and within policy: nothing changes", "sales-email-agent: 3 grants, 0 removed", ag5.length + " grants, " + ag5.filter((g) => g.rec === "remove").length + " removed", ag5.length === 3 && ag5.every((g) => g.rec === "keep" && !g.flags.length));
      const st = { accepted: {}, exceptions: [], applied: {}, owners: {} };
      const s1 = canApply("AG1", st, "iam"), s2 = canAccept("AG1", st, "iam"), s3 = canAccept("AG1", st, "fin");
      st.accepted.AG1 = "fin";
      const s4 = canRequestException(ap.id, st, "fin");
      st.exceptions.push({ id: "X-1", grant: ap.id, by: "fin", state: "open" });
      const s5 = canApply("AG1", st, "iam"), s6 = canDecideException(st.exceptions[0], "fin"), s7 = canDecideException(st.exceptions[0], "ciso");
      st.exceptions[0].state = "rejected";
      const s8 = canApply("AG1", st, "iam");
      add("K7", "Owner accepts, CISO decides exceptions, IAM applies", "IAM blocked before acceptance; IAM can't accept; owner accepts; owner asks to keep approve; IAM blocked while it's open; owner can't decide; CISO decides; IAM applies", [s1, s2, s3, s4, s5, s6, s7, s8].map((x) => (x ? "blocked" : "ok")).join(", "), s1 && s2 && !s3 && !s4 && s5 && s6 && !s7 && !s8);
      add("K8", "Exceptions expire", "90 days: 2027-03-02", D.exception_days + " days: " + exceptionUntil, exceptionUntil === "2027-03-02");
      add("K9", "Counts read correctly at 0 and 1", "No grants · 1 grant · 43 grants", [grantText(0), grantText(1), grantText(43)].join(" · "), grantText(0) === "No grants" && grantText(1) === "1 grant");
      return K;
    }
    return { D, ID, SYS, POL, G, GR, SUM, ownerIssue, ownerStatus, grantsOf, exceptionUntil, canAccept, canRequestException, canDecideException, canApply, canAssignOwner, removedOnApply, ownerOk, grantText, checks };
  }
  const api = { build, pl, PERSON };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.JA06Engine = api;
})(typeof window !== "undefined" ? window : this);
