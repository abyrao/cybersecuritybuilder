/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* BC-10 Diligence · engine. Pure functions, no DOM. Mirrors tools/reference_model.py exactly.
   Every company, person, and number is fictional. */
(function (root) {
  "use strict";
  const R1 = (x) => Math.floor(x * 10 + 0.5) / 10;
  const pl = (n, one, many) => n.toLocaleString("en-US") + " " + (n === 1 ? one : many);

  function build(D) {
    const A = D.areas, BY = {}; A.forEach((a) => { BY[a.id] = a; });
    const CW = D.claim_weight, EW = D.evidence_weight, T = D.target, L = D.ledgerly;
    const scoreClaim = (xs) => R1((100 * xs.reduce((t, a) => t + CW[a.claim], 0)) / xs.length);
    const scoreEvid = (xs) => R1((100 * xs.reduce((t, a) => t + EW[a.evidence], 0)) / xs.length);
    const gaps = A.filter((a) => a.claim === "yes" && a.evidence !== "verified");
    const cost = A.reduce((t, a) => t + a.cost_k, 0);
    const SUM = {
      areas: A.length, claimed_pct: scoreClaim(A), evidenced_pct: scoreEvid(A), gap_pts: 0,
      verified: A.filter((a) => a.evidence === "verified").length, evidence_partial: A.filter((a) => a.evidence === "partial").length, evidence_none: A.filter((a) => a.evidence === "none").length,
      claimed_not_evidenced: gaps.length, high: A.filter((a) => a.severity === "High").length,
      remediation_k: cost, remediation_m: R1(cost / 1000), months: Math.max(...A.map((a) => a.months)),
      escrow_m: R1((cost * (1 + D.escrow_contingency)) / 1000), escrow_pct_price: R1((100 * (cost * (1 + D.escrow_contingency)) / 1000) / T.price_m),
      ledg_claimed_pct: R1((100 * (L.claimed_yes + 0.5 * L.claimed_partial)) / 12), ledg_evidenced_pct: R1((100 * (L.verified + 0.5 * L.evidence_partial)) / 12), ledg_tested: L.tested_after_close,
    };
    SUM.gap_pts = R1(SUM.claimed_pct - SUM.evidenced_pct);
    SUM.ledg_claim_error = R1(SUM.ledg_claimed_pct - SUM.ledg_tested);
    SUM.ledg_evidence_error = R1(SUM.ledg_tested - SUM.ledg_evidenced_pct);
    const sevRank = { High: 0, Medium: 1 };
    const TOP = A.filter((a) => a.severity).sort((a, b) => sevRank[a.severity] - sevRank[b.severity] || b.months - a.months || b.cost_k - a.cost_k).slice(0, 5);
    SUM.top_ids = TOP.map((a) => a.id);

    // workflow: st = { draft: {by}, rating: {by}, terms: {by}, sent: {by} }
    function canDraft(st, p) { if (st.draft) return "Already drafted."; return p === "diligence" ? null : "Only the security diligence lead drafts the one-pager."; }
    function canSignRating(st, p) {
      if (!st.draft) return "Nothing drafted yet.";
      if (st.rating) return "Already signed.";
      if (p === st.draft.by) return "You drafted this. The CISO signs the rating.";
      return p === "ciso" ? null : "Only the CISO signs the security rating.";
    }
    function canApproveTerms(st, p) {
      if (!st.draft) return "Nothing drafted yet.";
      if (st.terms) return "Already approved.";
      if (p === st.draft.by) return "You drafted this. Legal approves the deal conditions.";
      return p === "legal" ? null : "Only the General Counsel approves escrow and warranty language.";
    }
    function canSend(st, p) {
      if (p !== "corpdev") return "Corporate Development sends it to the deal committee.";
      if (!st.rating || !st.terms) return "It needs the CISO's rating and Legal's approval first.";
      if (st.sent) return "Already sent.";
      return null;
    }
    const gapText = (n) => (n === 0 ? "No gaps" : pl(n, "gap", "gaps"));
    const moText = (n) => pl(n, "month", "months");

    function onePager(st) {
      const lines = [
        `# Security due diligence: ${T.name}`, "", `${T.what} · ${T.employees} employees · $${T.arr_m.toFixed(1)}M ARR · ${T.customers.toLocaleString("en-US")} customers · price $${T.price_m.toFixed(1)}M · target close ${T.close}`, "",
        `**Verdict:** proceed with conditions.`, "",
        `**Readiness:** ${SUM.claimed_pct}% by their answers, ${SUM.evidenced_pct}% by the evidence. ${SUM.claimed_not_evidenced} areas were claimed but not evidenced.`, "",
        `**Cost and time:** $${SUM.remediation_m.toFixed(1)}M to remediate; ${moText(SUM.months)} until ${T.name} can sit inside our SOC 2 report.`, "",
        "## Top risks", ...TOP.map((a, i) => `${i + 1}. **${a.area}** (${a.severity}): ${a.found}. $${a.cost_k}K, ${moText(a.months)}.`), "",
        "## Conditions", `1. Escrow $${SUM.escrow_m.toFixed(1)}M (remediation plus 25%, ${SUM.escrow_pct_price.toFixed(1)}% of price) for 12 months.`, "2. A specific warranty on breach history, covering the 2024 credential-stuffing incident.", "3. Before close: MFA on all 14 admin and service accounts.", `4. Tell ${T.name} customers our SOC 2 report won't cover them for ${moText(SUM.months)}.`, "",
        `## Calibration`, `Ledgerly (diligence ${L.diligence}): ${SUM.ledg_claimed_pct}% by its answers, ${SUM.ledg_evidenced_pct}% by evidence, ${SUM.ledg_tested.toFixed(1)}% when tested after close. Answers were off by ${SUM.ledg_claim_error} points; evidence by ${SUM.ledg_evidence_error}.`, "",
        `Drafted by ${st.draft ? st.draft.name : "—"} · rating signed by ${st.rating ? st.rating.name : "—"} · conditions approved by ${st.terms ? st.terms.name : "—"}`, "", "For demo purposes only. All data is fictional. Built by Aby Rao.",
      ];
      return lines.join("\n");
    }

    function checks() {
      const K = [], add = (id, name, expect, got, ok) => K.push({ id, name, expect, got: String(got), ok: !!ok });
      add("K1", "Claimed vs evidenced", "91.7% claimed, 62.5% evidenced, 29.2 points apart", `${SUM.claimed_pct}%, ${SUM.evidenced_pct}%, ${SUM.gap_pts}`, SUM.claimed_pct === 91.7 && SUM.evidenced_pct === 62.5 && SUM.gap_pts === 29.2);
      add("K2", "Claimed but not evidenced", "5: IAM, LOG, INC, RPT, BRCH", gaps.length + ": " + gaps.map((a) => a.id).join(", "), gaps.map((a) => a.id).join(",") === "IAM,LOG,INC,RPT,BRCH");
      add("K3", "Cost, time, escrow", "$800K, 9 months (SOC 2 Type II), escrow $1.0M = 1.0% of $96.0M", `$${SUM.remediation_k}K, ${SUM.months} months, escrow $${SUM.escrow_m}M = ${SUM.escrow_pct_price}%`, SUM.remediation_k === 800 && SUM.months === 9 && SUM.escrow_m === 1 && SUM.escrow_pct_price === 1);
      add("K4", "Ledgerly calibration", "Answers 95.8% vs tested 53.0% (off 42.8); evidence 45.8% (off 7.2)", `${SUM.ledg_claimed_pct} vs ${SUM.ledg_tested} (${SUM.ledg_claim_error}); ${SUM.ledg_evidenced_pct} (${SUM.ledg_evidence_error})`, SUM.ledg_claimed_pct === 95.8 && SUM.ledg_claim_error === 42.8 && SUM.ledg_evidenced_pct === 45.8 && SUM.ledg_evidence_error === 7.2);
      add("K5", "Top risks order", "RPT, LOG, IAM, BRCH, TEAM (severity, then months, then cost)", SUM.top_ids.join(", "), SUM.top_ids.join(",") === "RPT,LOG,IAM,BRCH,TEAM");
      const mk = (c, e) => ({ claim: c, evidence: e });
      add("K6", "Scoring weights", "all verified 100 · all none 0 · verified+partial 75 · yes+no claims 50", [scoreEvid([mk("yes", "verified")]), scoreEvid([mk("yes", "none")]), scoreEvid([mk("yes", "verified"), mk("yes", "partial")]), scoreClaim([mk("yes", ""), mk("no", "")])].join(" · "), scoreEvid([mk("yes", "verified")]) === 100 && scoreEvid([mk("yes", "none")]) === 0 && scoreEvid([mk("yes", "verified"), mk("yes", "partial")]) === 75 && scoreClaim([mk("yes", ""), mk("no", "")]) === 50);
      const st = {}, a = canDraft(st, "corpdev"), b = canDraft(st, "diligence"); st.draft = { by: "diligence" };
      const c = canSignRating(st, "diligence"), d = canSend(st, "corpdev"), e = canSignRating(st, "ciso"); st.rating = { by: "ciso" };
      const f = canApproveTerms(st, "corpdev"), g = canApproveTerms(st, "legal"); st.terms = { by: "legal" };
      const h = canSend(st, "ciso"), i = canSend(st, "corpdev");
      add("K7", "Approvals", "Corp Dev can't draft; diligence drafts; drafter can't sign; can't send unsigned; CISO signs; Corp Dev can't approve terms; Legal approves; only Corp Dev sends", [a, b, c, d, e, f, g, h, i].map((x) => (x ? "blocked" : "ok")).join(", "), a && !b && c && d && !e && f && !g && h && !i);
      add("K8", "Wording", "No gaps · 1 gap · 5 gaps · 1 month · 9 months", [gapText(0), gapText(1), gapText(5), moText(1), moText(9)].join(" · "), gapText(0) === "No gaps" && gapText(1) === "1 gap" && moText(1) === "1 month");
      return K;
    }
    return { D, A, BY, T, L, SUM, TOP, gaps, scoreClaim, scoreEvid, canDraft, canSignRating, canApproveTerms, canSend, gapText, moText, onePager, checks };
  }
  const api = { build, pl };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.BC10Engine = api;
})(typeof window !== "undefined" ? window : this);
