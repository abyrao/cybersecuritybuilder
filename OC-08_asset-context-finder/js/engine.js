/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* OC-08 Asset context finder · engine. Pure functions, no DOM. Mirrors tools/reference_model.py exactly.
   All hosts, IPs, people, and suppliers are fictional. */
(function (root) {
  "use strict";
  const pl = (n, one, many) => n + " " + (n === 1 ? one : many);
  const SRC_PREFIX = { cmdb: "CI", dns: "RR", cloud: "i", ipam: "NET", idp: "APP", asm: "EXP", flows: "FLW", hr: "EMP", proc: "VEN", bia: "BIA" };
  const ROLES = { analyst: "SOC analyst", asset: "Asset manager", network: "Network lead" };
  const APPROVER = { cmdb_fix: "asset", block: "network" };

  function build(D) {
    const SRC = {}; D.sources.forEach((s) => { SRC[s.id] = s; });
    const ORDER = D.sources.map((s) => s.id);
    const ASSET = {}; D.assets.forEach((a) => { ASSET[a.id] = a; });
    const norm = (v) => Array.isArray(v) ? JSON.stringify(v.slice().sort()) : String(v);
    const empty = (v) => v === null || v === undefined || v === "" || (Array.isArray(v) && v.length === 0);

    function ownerStatus(name) {
      const p = D.people[name];
      if (!p) return "Unknown";
      return p.status + (p.since ? " (" + p.since + ")" : "");
    }
    function claims(a) {
      const out = [];
      Object.entries(a.sources).forEach(([s, age]) => {
        D.carries[s].forEach((f) => {
          let v;
          if (f === "owner_status") v = ownerStatus(a.truth.owner);
          else v = (a.differ[s] && f in a.differ[s]) ? a.differ[s][f] : a.truth[f];
          if (empty(v)) return;
          if (f === "environment" && s === "ipam" && a.truth.environment === "SaaS") return;
          out.push({ source: s, field: f, value: v, age });
        });
      });
      return out;
    }
    function reconcile(id) {
      const a = ASSET[id], cs = claims(a), fields = [];
      D.fields.forEach((F) => {
        const fc = cs.filter((c) => c.field === F.id);
        if (!fc.length) { fields.push({ field: F.id, label: F.label, value: null, source: null, confidence: "none", conflict: false, claims: [], authority: F.authority }); return; }
        let chosen, conflict;
        if (F.id === "ips") {
          const vals = Array.from(new Set(fc.flatMap((c) => c.value))).sort();
          chosen = { source: fc.some((c) => c.source === "dns") ? "dns" : fc[0].source, value: vals };
          conflict = false;
        } else {
          for (const s of F.authority) { chosen = fc.find((c) => c.source === s); if (chosen) break; }
          conflict = new Set(fc.map((c) => norm(c.value))).size > 1;
        }
        const stale = Math.min(...fc.filter((c) => c.source === chosen.source).map((c) => c.age)) > 180;
        const confidence = !conflict && !stale ? "high" : !stale ? "medium" : "low";
        fields.push({ field: F.id, label: F.label, value: chosen.value, source: chosen.source, confidence, conflict, stale, authority: F.authority,
          claims: fc.map((c) => ({ source: c.source, value: c.value, age: c.age, agrees: F.id === "ips" ? c.value.every((ip) => chosen.value.includes(ip)) : norm(c.value) === norm(chosen.value) })) });
      });
      const srcs = Object.keys(a.sources).sort((x, y) => ORDER.indexOf(x) - ORDER.indexOf(y));
      const owner = a.truth.owner, person = D.people[owner] || {};
      const call = [];
      if (person.status === "Left the company" || person.status === "On leave") {
        call.push({ name: person.manager, why: owner + "'s manager (" + person.manager_title + "); " + owner + " is " + person.status.toLowerCase(), phone: (D.people[person.manager] || {}).phone || "" });
      } else call.push({ name: owner, why: "Owner of " + a.truth.hostname, phone: person.phone || "" });
      const sup = a.truth.supplier;
      if (D.suppliers[sup]) call.push({ name: sup, why: "Supplier: " + D.suppliers[sup].contract, phone: "" });
      return { id, hostname: a.truth.hostname, what: a.what, sources: srcs, fields, conflicts: fields.filter((f) => f.conflict).map((f) => f.field),
        manual_minutes: srcs.reduce((t, s) => t + SRC[s].minutes, 0), call, downtime_per_hour: D.services[a.truth.service], asset: a };
    }
    function lookup(q) {
      const ql = String(q || "").trim().toLowerCase();
      if (!ql) return [];
      const hits = [];
      D.assets.forEach((a) => {
        const t = a.truth;
        const names = [t.hostname.toLowerCase(), t.service.toLowerCase(), (t.supplier || "").toLowerCase()].concat(a.query_examples.map((x) => x.toLowerCase()));
        const ips = t.ips.concat(claims(a).filter((c) => c.field === "ips").flatMap((c) => c.value));
        if (ips.includes(ql)) hits.push(a.id);
        else if (names.some((n) => ql === n) || names.some((n) => ql.length >= 4 && n.includes(ql))) hits.push(a.id);
      });
      return hits;
    }
    const recordRef = (s, id) => SRC_PREFIX[s] + "-" + (s === "cloud" ? "0a42" + id.slice(1) + "f9" : (4400 + Number(id.slice(1)) * 17));
    function canApprove(kind, persona, requester) {
      if (persona === requester) return "You requested this. Someone else has to approve it.";
      if (persona !== APPROVER[kind]) return "Only the " + ROLES[APPROVER[kind]].toLowerCase() + " can approve this.";
      return null;
    }
    const conflictText = (n) => n === 0 ? "No conflicts" : pl(n, "conflict", "conflicts");
    const daysSince = (iso) => Math.round((Date.parse(D.as_of + "T00:00:00Z") - Date.parse(iso + "T00:00:00Z")) / 86400000);
    const monthsSince = (iso) => Math.round(daysSince(iso) / 30.4375);  // about-months, for "left 4 months ago"

    function checks() {
      const K = [];
      const add = (id, name, expect, got, ok) => K.push({ id, name, expect, got: String(got), ok: !!ok });
      const pay = lookup("10.42.8.17"), r1 = reconcile("A01"), f = (r, k) => r.fields.find((x) => x.field === k);
      add("K1", "The alert IP finds the payroll SFTP server", "10.42.8.17 → PAY-SFTP-01, not the CMDB's FTP-LEGACY-02", pay.map((id) => reconcile(id).hostname).join(", "), pay.length === 1 && r1.hostname === "PAY-SFTP-01" && f(r1, "hostname").claims.some((c) => c.source === "cmdb" && c.value === "FTP-LEGACY-02"));
      add("K2", "A departed owner is flagged and the call goes to their manager", "Owner Dale Whitford, left 2026-08-03 (about 4 months); call Priya Nair", f(r1, "owner").value + "; " + f(r1, "owner_status").value + "; " + monthsSince("2026-08-03") + " months; call " + r1.call[0].name, f(r1, "owner_status").value === "Left the company (2026-08-03)" && monthsSince("2026-08-03") === 4 && r1.call[0].name === "Priya Nair");
      add("K3", "Sources disagree on 3 of 12 fields for PAY-SFTP-01", "hostname, status, owner", r1.conflicts.join(", ") + " (" + r1.conflicts.length + " of " + r1.fields.length + ")", r1.conflicts.join(",") === "hostname,status,owner" && r1.fields.length === 12);
      add("K4", "By hand: 41 minutes across 10 consoles", "41 minutes, 10 sources", r1.manual_minutes + " minutes, " + r1.sources.length + " sources", r1.manual_minutes === 41 && r1.sources.length === 10);
      const un = lookup("10.99.1.250");
      add("K5", "An unknown IP says so instead of guessing", "10.99.1.250 → not found in any source", un.length ? un.join(", ") : "not found in any source", un.length === 0);
      const crm = lookup("crm-api"), rc = crm.length ? reconcile(crm[0]) : null, ips = rc ? f(rc, "ips").value : [];
      add("K6", "A hostname with two nodes returns both IPs", "crm-api → 10.20.3.11 and 10.20.3.12", ips.join(" and "), ips.join(",") === "10.20.3.11,10.20.3.12");
      const py = lookup("payroll");
      add("K7", "A service name returns every matching asset", "payroll → PAY-SFTP-01 and pay-db-01", py.map((id) => reconcile(id).hostname).join(" and "), py.join(",") === "A01,A12");
      const a1 = canApprove("cmdb_fix", "analyst", "analyst"), a2 = canApprove("cmdb_fix", "network", "analyst"), a3 = canApprove("cmdb_fix", "asset", "analyst"), a4 = canApprove("block", "network", "analyst");
      add("K8", "Approvals: no approving your own request; the right role approves", "Analyst blocked, network lead blocked on CMDB, asset manager OK, network lead OK on block", [a1 ? "blocked" : "ok", a2 ? "blocked" : "ok", a3 ? "blocked" : "ok", a4 ? "blocked" : "ok"].join(", "), a1 && a2 && !a3 && !a4);
      add("K9", "Counts read correctly at 0, 1, and 3", "No conflicts · 1 conflict · 3 conflicts", [conflictText(0), conflictText(1), conflictText(3)].join(" · "), conflictText(0) === "No conflicts" && conflictText(1) === "1 conflict" && conflictText(3) === "3 conflicts");
      const pr = reconcile("A09"), crit = f(pr, "criticality");
      add("K10", "A record older than 180 days lowers confidence", "Printer criticality from a 700-day-old analysis → low", crit.value + " from " + crit.source + ", " + crit.claims.find((c) => c.source === crit.source).age + " days → " + crit.confidence, crit.confidence === "low");
      const sl = reconcile("A11");
      add("K11", "A stopped log collector is caught even though the CMDB says active", "siem-collector-2: no traffic in 7 days (flow logs) vs Active (CMDB)", f(sl, "status").value + "; conflict " + f(sl, "status").conflict, f(sl, "status").value === "No traffic in 7 days" && f(sl, "status").conflict);
      return K;
    }
    return { D, SRC, ORDER, ASSET, ROLES, APPROVER, claims, reconcile, lookup, recordRef, canApprove, conflictText, monthsSince, ownerStatus, checks, daysSince };
  }
  const api = { build, pl };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.OC08Engine = api;
})(typeof window !== "undefined" ? window : this);
