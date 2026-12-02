/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* BC-07 · Engine (pure functions, no DOM). Mirrors tools/reference_model.py; tools/check-engine.js confirms they agree.
   Memo and contract wording are written by a simulated AI from fixed templates. All data is fictional. */
(function (root) {
  "use strict";
  const pl = (n, one, many) => Number(n).toLocaleString("en-US") + " " + (n === 1 ? one : many);
  const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const moneyK = (n) => n >= 1e6 ? "$" + (n / 1e6).toFixed(n >= 1e7 ? 0 : 2).replace(/\.?0+$/, "") + "M" : "$" + Math.round(n / 1000) + "K";
  const fmtDate = (s) => new Date(s + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

  function build(VD, RD, CD) {
    const AS_OF = VD.as_of;
    const t0 = Date.parse(AS_OF + "T00:00:00Z");
    const days = (d) => Math.round((Date.parse(d + "T00:00:00Z") - t0) / 864e5);
    const age = (d) => -days(d);
    const RANK = { payroll: 4, customer: 4, employee: 3, financial: 3, internal: 2, none: 1 };
    const TIER = { 4: "Critical", 3: "High", 2: "Moderate", 1: "Low" };
    const tierOf = (data) => TIER[Math.max.apply(null, data.map((d) => RANK[d]))];
    const R = RD.reports, OURS = CD.ours, CAT = RD.cat_label;
    const V = {};
    VD.vendors.forEach((v) => {
      const t = tierOf(v.data);
      V[v.id] = Object.assign({}, v, { tier: t, days: days(v.renewal), coverage: coverageOf(v, t) });
    });
    function coverageOf(v, t) {
      if (R[v.assurance]) return "reviewed";
      if (t === "Low") return "not_needed";
      if (v.assurance === "on_file") return "on_file";
      if (t === "Moderate" && v.assurance === "iso") return "on_file";
      return "gap";
    }

    function cuecStatus(c, o) {
      if (c.cat === "mfa") {
        if (o.sso && o.mfa && o.local_accounts === 0) return ["in_place", "All users sign in through SSO with MFA."];
        if (o.local_accounts) return ["not_in_place", o.local_accounts + " local " + (o.local_accounts === 1 ? "account" : "accounts") + " sign in without SSO, so MFA isn't enforced for them."];
        return ["not_in_place", "The app isn't connected to SSO."];
      }
      if (c.cat === "review") {
        const limit = c.max_days || 92, a = age(o.last_review);
        if (a <= limit) return ["in_place", "Last review " + a + " " + (a === 1 ? "day" : "days") + " ago (limit " + limit + ")."];
        return ["not_in_place", "Last review " + a + " days ago, on " + o.last_review + " (limit " + limit + ")."];
      }
      if (c.cat === "offboard") return o.offboard_auto ? ["in_place", "Terminations flow automatically from HR."] : ["not_in_place", "Terminations are removed by hand."];
      if (c.cat === "transfer") return ["in_place", "Files move by " + o.transfer + "."];
      throw new Error("unknown CUEC category " + c.cat);
    }

    const SEV = { High: 3, Medium: 2, Low: 1 };
    function review(rid) {
      const r = R[rid], v = V[r.vendor], t = v.tier, findings = [];
      const add = (kind, sev, side, title, why, extra) => findings.push(Object.assign({ kind, sev, side, title, why }, extra || {}));
      if (r.opinion === "Qualified") add("qualified", "High", "vendor", "Qualified opinion on " + r.qualified_on, "The auditor couldn't say this control worked during the period. Release changes reached production without approval.", { criterion: r.qualified_on.split(" ")[0] });
      const covered = r.bridge ? r.bridge.through : r.end, gap = age(covered);
      if (gap > 365) add("stale", "High", "vendor", "Report is " + Math.floor(gap / 30) + " months old with no bridge letter", "The audit period ended " + age(r.end) + " days ago. Nothing covers the time since.", { gap });
      else if (gap > 182) add("aging", "Medium", "vendor", "Report is more than 6 months old", "Ask for a bridge letter at renewal.", { gap });
      if (r.product !== r.we_buy) add("scope", "High", "vendor", "Report doesn't cover what we buy", "The report covers " + r.product + ". We buy " + r.we_buy + ".");
      r.exceptions.forEach((e) => {
        if (r.opinion === "Qualified" && e.criterion === r.qualified_on.split(" ")[0]) return;
        const sev = e.rel === "access" && (t === "Critical" || t === "High") ? "Medium" : "Low";
        add("exception", sev, "vendor", "Exception " + e.id + ": " + e.failed + " of " + e.tested + " tested failed (" + e.criterion + ")", e.control + " " + e.response, { exc: e.id });
      });
      r.subservice.forEach((s) => { if (s.method === "Carve-out" && !s.report_on_file) add("subservice", "Medium", "vendor", "No report on file for " + s.name, s.name + " (" + s.service.toLowerCase() + ") is carved out of the report, so its controls aren't tested here.", { sub: s.name }); });
      const cu = r.cuecs.map((c) => { const [st, note] = cuecStatus(c, OURS[r.vendor]); return Object.assign({}, c, { status: st, note }); });
      cu.forEach((c) => { if (c.status !== "in_place") add("cuec", t === "Critical" ? "High" : "Medium", "ours", c.id + " isn't in place on our side: " + CAT[c.cat].toLowerCase(), c.note, { cuec: c.id, cat: c.cat }); });
      const vendorHigh = findings.filter((f) => f.side === "vendor" && f.sev === "High");
      const medPlus = findings.filter((f) => SEV[f.sev] >= 2);
      const rec = vendorHigh.length && (t === "Critical" || t === "High") ? "Hold" : medPlus.length ? "Renew with conditions" : "No conditions";
      const d = v.days;
      return {
        report: rid, vendor: r.vendor, tier: t, recommendation: rec, days: d, urgent: d <= 30, findings, cuecs: cu,
        cuec_in_place: cu.filter((c) => c.status === "in_place").length, cuec_total: cu.length,
        clauses: findings.filter((f) => f.side === "vendor" && SEV[f.sev] >= 2).map((f) => f.kind),
        actions: findings.filter((f) => f.side === "ours").map((f) => f.cuec),
        covered_through: covered, gap_days: gap,
      };
    }
    const REV = {};
    Object.keys(R).forEach((rid) => (REV[rid] = review(rid)));

    function portfolio() {
      const all = Object.values(V);
      const tiers = ["Critical", "High", "Moderate", "Low"], covs = ["reviewed", "on_file", "gap", "not_needed"];
      const matrix = {};
      tiers.forEach((t) => { matrix[t] = {}; covs.forEach((c) => (matrix[t][c] = { n: 0, spend: 0 })); });
      all.forEach((v) => { matrix[v.tier][v.coverage].n++; matrix[v.tier][v.coverage].spend += v.spend; });
      const nxt = all.filter((v) => v.days >= 0 && v.days <= 90).sort((a, b) => a.days - b.days);
      const gaps = all.filter((v) => (v.tier === "Critical" || v.tier === "High") && v.coverage === "gap").sort((a, b) => a.days - b.days).map((v) => v.id);
      const count = (f) => all.filter(f).length;
      return {
        vendors: all.length, total_spend: all.reduce((a, v) => a + v.spend, 0),
        tiers: Object.fromEntries(tiers.map((t) => [t, count((v) => v.tier === t)])),
        coverage: Object.fromEntries(covs.map((c) => [c, count((v) => v.coverage === c)])),
        next90: { n: nxt.length, spend: nxt.reduce((a, v) => a + v.spend, 0), ids: nxt.map((v) => v.id) },
        matrix, gaps, gap_spend: gaps.reduce((a, id) => a + V[id].spend, 0),
        recs: { Hold: Object.values(REV).filter((x) => x.recommendation === "Hold").length, "Renew with conditions": Object.values(REV).filter((x) => x.recommendation === "Renew with conditions").length, "No conditions": Object.values(REV).filter((x) => x.recommendation === "No conditions").length },
      };
    }

    // ---------------------------------------------------------------- simulated AI: memo, contract clauses, internal actions
    function clauseText(f, r, v) {
      if (f.kind === "qualified") return "Within 60 days, " + v.name + " will provide evidence that the exceptions behind the qualified opinion on " + f.criterion + " are fixed. If its next SOC 2 Type II report is qualified on the same criterion, we may end the agreement without penalty.";
      if (f.kind === "stale") return "Within 30 days, " + v.name + " will provide a bridge letter covering " + fmtDate(r.end) + " to the signing date, and its current SOC 2 Type II report within 90 days.";
      if (f.kind === "aging") return v.name + " will provide a bridge letter covering the time since " + fmtDate(r.end) + " before signing.";
      if (f.kind === "scope") return "Within 120 days, " + v.name + " will provide a SOC 2 Type II report whose scope includes " + r.we_buy.replace(/ \(.*\)$/, "") + ". Until then, it will complete our security questionnaire for that product.";
      if (f.kind === "exception") return "Within 60 days, " + v.name + " will provide evidence that exception " + f.exc + " is fixed.";
      if (f.kind === "subservice") return v.name + " will provide the SOC 2 report of " + f.sub + " each year.";
      return "";
    }
    function actionText(f, v) {
      const o = OURS[v.id];
      if (f.cat === "review") return { text: "Review who has admin access to " + v.name + " now, then every quarter.", owner: v.owner };
      if (f.cat === "mfa") return { text: o.local_accounts ? "Move the " + pl(o.local_accounts, "local account", "local accounts") + " in " + v.name + " to single sign-on with MFA." : "Connect " + v.name + " to single sign-on with MFA.", owner: "IAM team" };
      if (f.cat === "offboard") return { text: "Connect " + v.name + " to the HR deprovisioning feed.", owner: "IAM team" };
      return { text: "Confirm " + f.cuec + " is in place.", owner: v.owner };
    }
    const DATA_PLAIN = { payroll: "payroll data, including SSNs and bank accounts,", customer: "customer personal data", employee: "employee personal data", financial: "company financial data", internal: "internal business data", none: "no company data" };
    function memo(rid) {
      const x = REV[rid], r = R[rid], v = V[x.vendor];
      const clauses = x.findings.filter((f) => f.side === "vendor" && SEV[f.sev] >= 2).map((f) => ({ kind: f.kind, text: clauseText(f, r, v) }));
      const actions = x.findings.filter((f) => f.side === "ours").map((f) => Object.assign({ cuec: f.cuec }, actionText(f, v)));
      const n = clauses.length + actions.length;
      const when = x.days <= 30 ? "in " + pl(x.days, "day", "days") : "on " + fmtDate(v.renewal);
      let headline, ask;
      if (x.recommendation === "Hold") {
        const why = x.findings.filter((f) => f.side === "vendor" && f.sev === "High").map((f) => f.kind === "qualified" ? "the auditor qualified its opinion" : f.kind === "stale" ? "its report is " + Math.floor(f.gap / 30) + " months old" : "its report doesn't cover what we buy");
        headline = "Hold the " + v.name + " renewal: " + why.join(" and ") + ".";
        ask = x.days <= 30 ? "The renewal is " + when + ". If it can't wait, sign a 90-day extension with the conditions below instead of a full term." : "Ask for the items below before the renewal " + when + ".";
      } else if (x.recommendation === "Renew with conditions") {
        headline = clauses.length ? "Renew " + v.name + ", with " + pl(clauses.length, "contract condition", "contract conditions") + "." : "Renew " + v.name + ". The report is clean; the gaps are ours.";
        ask = actions.length ? "We need to fix " + pl(actions.length, "control", "controls") + " on our side before the renewal " + when + ". " + v.name + " relies on them, and the report assumes we run them." : "Add the condition below to the renewal " + when + ".";
      } else {
        headline = "Renew " + v.name + ". Nothing in the report needs a condition.";
        ask = "Renewal " + when + " can go ahead as planned.";
      }
      const says = [
        r.opinion + " opinion" + (r.opinion === "Qualified" ? " (" + r.qualified_on + ")" : "") + " from " + r.auditor + ".",
        "Covers " + fmtDate(r.start) + " to " + fmtDate(r.end) + (r.bridge ? ", with a bridge letter through " + fmtDate(r.bridge.through) : "") + (x.gap_days > 365 ? "; nothing covers the last " + pl(Math.floor(x.gap_days / 30), "month", "months") + "." : ", which is current."),
        r.product === r.we_buy ? "Scope matches what we buy: " + r.we_buy + "." : "Scope is " + r.product + "; we buy " + r.we_buy + ".",
        r.exceptions.length ? pl(r.exceptions.length, "exception", "exceptions") + " noted by the auditor." : "No exceptions noted by the auditor.",
        x.cuec_in_place + " of " + pl(x.cuec_total, "control", "controls") + " the vendor expects us to run " + (x.cuec_in_place === 1 ? "is" : "are") + " in place.",
      ];
      const means = v.name + " handles " + v.data.map((d) => DATA_PLAIN[d].replace(/,$/, "")).join(" and ") + ". That makes it a " + v.tier.toLowerCase() + "-tier vendor, at " + money(v.spend) + " a year.";
      return { report: rid, vendor: v.id, headline, ask, says, means, clauses, actions, n, recommendation: x.recommendation };
    }
    function memoText(rid) {
      const m = memo(rid), v = V[m.vendor];
      const L = ["# " + v.name + " · SOC 2 summary for procurement", "", "**" + m.headline + "**", "", m.ask, "", "## What the report says"].concat(m.says.map((s) => "* " + s), ["", "## What it means for us", m.means]);
      if (m.clauses.length) L.push("", "## Contract conditions", ...m.clauses.map((c, i) => (i + 1) + ". " + c.text));
      if (m.actions.length) L.push("", "## What we must do on our side", ...m.actions.map((a) => "* " + a.text + " Owner: " + a.owner + "."));
      L.push("", "Drafted by a simulated AI from the SOC 2 report and our controls; reviewed by the vendor risk analyst before sending.", "", "---", "For demo purposes only. All data is fictional and does not represent any organization. · Built by Aby Rao", "");
      return L.join("\n");
    }

    // ---------------------------------------------------------------- who may do what (null = allowed, else the reason)
    const RULES = {
      approveMemo: (p, st) => p !== "analyst" ? "Only the vendor risk analyst approves the summary before it goes to procurement." : st && st.approved ? "Already approved." : null,
      sendMemo: (p, st) => !st || !st.approved ? "The analyst approves the summary first." : p !== "analyst" ? "The vendor risk analyst sends the summary." : null,
      recordDecision: (p, st, decision, rec, reason) => {
        if (p !== "procurement") return "Only the procurement manager records the renewal decision.";
        if (!st || !st.sent) return "Wait for the analyst to approve and send the summary.";
        if (decision !== rec && (!reason || reason.trim().length < 15)) return "This differs from the recommendation (" + rec + "). Give a reason of at least 15 characters.";
        return null;
      },
      acknowledge: (p) => p !== "owner" ? "The business owner acknowledges the actions on our side." : null,
    };

    // ---------------------------------------------------------------- known answers K1-K12
    function checks() {
      const out = [];
      const add = (id, name, expect, fn) => { let ok = false, got = ""; try { const r = fn(); ok = r[0]; got = r[1]; } catch (e) { got = "error: " + e.message; } out.push({ id, name, expect, ok, got }); };
      const by = (name) => Object.values(REV).find((x) => V[x.vendor].name === name);
      const P = portfolio();
      add("K1", "Clean report", "SignPath: unqualified, current, in scope, every control in place, so No conditions", () => { const x = by("SignPath"); return [x.recommendation === "No conditions" && x.findings.length === 0, x.recommendation + ", " + pl(x.findings.length, "finding", "findings")]; });
      add("K2", "Stale report", "CloudVault: period ended Sep 30, 2025 with no bridge letter, 428 days, flagged stale, so Hold", () => { const x = by("CloudVault Backup"); const f = x.findings.find((y) => y.kind === "stale"); return [!!f && x.gap_days === 428 && x.recommendation === "Hold", (f ? "stale" : "not stale") + ", " + x.gap_days + " days, " + x.recommendation]; });
      add("K3", "The gaps are ours", "PayCadence: clean opinion, 2 of 4 CUECs in place, so Renew with conditions, with 0 contract clauses and 2 actions on our side", () => { const x = by("PayCadence"); return [x.recommendation === "Renew with conditions" && x.cuec_in_place === 2 && x.cuec_total === 4 && x.clauses.length === 0 && x.actions.length === 2, x.recommendation + ", " + x.cuec_in_place + "/" + x.cuec_total + ", " + pl(x.clauses.length, "clause", "clauses") + ", " + pl(x.actions.length, "action", "actions")]; });
      add("K4", "Qualified and urgent", "TalentLoop: qualified on CC8.1 and renews in 9 days, so Hold and urgent", () => { const x = by("TalentLoop"); return [x.recommendation === "Hold" && x.days === 9 && x.urgent && x.findings[0].kind === "qualified", x.recommendation + ", " + pl(x.days, "day", "days") + ", urgent " + x.urgent]; });
      add("K5", "Wrong product", "Helix: report covers Helix Desk, we buy Helix Voice, so Hold", () => { const x = by("Helix"); return [x.recommendation === "Hold" && x.findings.some((f) => f.kind === "scope"), x.recommendation + ", " + x.findings.map((f) => f.kind).join(" ")]; });
      add("K6", "Exception with a fix", "LedgerLens AI: 1 access exception (2 of 40), bridge letter current, so Renew with conditions and 1 clause", () => { const x = by("LedgerLens AI"); return [x.recommendation === "Renew with conditions" && x.clauses.join() === "exception", x.recommendation + ", clauses: " + x.clauses.join(" ")]; });
      add("K7", "Tiering", "Payroll data is Critical; no company data is Low", () => [tierOf(["payroll"]) === "Critical" && tierOf(["none"]) === "Low" && tierOf(["internal", "employee"]) === "High", tierOf(["payroll"]) + ", " + tierOf(["none"]) + ", " + tierOf(["internal", "employee"])]);
      add("K8", "Next 90 days", "17 vendors renew by Mar 2, 2027, worth $2,894,000", () => [P.next90.n === 17 && P.next90.spend === 2894000, pl(P.next90.n, "vendor", "vendors") + ", " + money(P.next90.spend)]);
      add("K9", "Coverage gaps", "7 critical or high vendors have no SOC 2 Type II, worth $1,733,000", () => [P.gaps.length === 7 && P.gap_spend === 1733000, pl(P.gaps.length, "vendor", "vendors") + ", " + money(P.gap_spend)]);
      add("K10", "Access review age", "349 days since review: not in place; 60 days: in place", () => { const a = cuecStatus({ cat: "review" }, { last_review: "2025-12-18" })[0], b = cuecStatus({ cat: "review" }, { last_review: "2026-10-03" })[0]; return [a === "not_in_place" && b === "in_place" && age("2025-12-18") === 349, age("2025-12-18") + " days: " + a + "; " + age("2026-10-03") + " days: " + b]; });
      add("K11", "Approvals", "Procurement can't approve the summary or decide before it's sent; the owner can't approve it; a decision against the recommendation needs a reason", () => {
        const a = RULES.approveMemo("procurement", {}), b = RULES.approveMemo("owner", {}), c = RULES.recordDecision("procurement", { approved: true }, "Hold", "Hold", ""), d = RULES.recordDecision("procurement", { approved: true, sent: true }, "Renew with conditions", "Hold", "short"), e = RULES.recordDecision("procurement", { approved: true, sent: true }, "Hold", "Hold", "");
        return [!!a && !!b && !!c && !!d && e === null, [a, b, c, d].filter(Boolean).length + " blocked, matching decision allowed"]; });
      add("K12", "Counts of 0 and 1", "Correct singular and plural", () => { const s = [pl(0, "finding", "findings"), pl(1, "day", "days"), pl(1, "local account", "local accounts"), pl(2, "contract condition", "contract conditions")].join(", "); return [s === "0 findings, 1 day, 1 local account, 2 contract conditions", s]; });
      return out;
    }

    return { V, R, REV, OURS, checks, CAT, AS_OF, days, age, tierOf, coverageOf, cuecStatus, review, portfolio, memo, memoText, RULES, pl, money, moneyK, fmtDate };
  }

  const api = { build, pl, money, moneyK, fmtDate };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.BC07Engine = api;
})(typeof window !== "undefined" ? window : globalThis);
