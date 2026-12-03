/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* BC-10 Diligence · app. Every company, person, and number is fictional. The narrative is drafted by a simulated AI. */
(function () {
  "use strict";
  const E = window.BC10Engine.build(window.BC10);
  const D = E.D, SUM = E.SUM, T = E.T, pl = window.BC10Engine.pl;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const now = () => new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const PERSONAS = [{ id: "diligence", label: "Security diligence lead · Hannah Reyes" }, { id: "ciso", label: "CISO · Dev Mehta" }, { id: "legal", label: "General Counsel · Grace Kim" }, { id: "corpdev", label: "VP Corporate Development · Nina Patel" }];
  const pLabel = (id) => PERSONAS.find((p) => p.id === id).label;
  const pName = (id) => pLabel(id).split(" · ")[1];
  const VIEWS = ["page", "ev", "cal"];
  const CL = { yes: "Yes", partial: "Partly", no: "No" }, EV = { verified: "Verified", partial: "Partial", none: "None" };
  const money = (k) => (k >= 1000 ? "$" + (k / 1000).toFixed(1) + "M" : "$" + k + "K");

  // ------------------------------------------------------------------ state
  const fresh = () => ({ view: "page", persona: "diligence", lens: "evidence", sel: "RPT", draft: null, rating: null, terms: null, sent: null, log: [] });
  let S = fresh();
  function log(what, kind) { S.log.unshift({ t: now(), who: pLabel(S.persona), what, kind: kind || "" }); renderLog(); }
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }
  const stage = () => (S.sent ? "Sent to deal committee" : S.rating && S.terms ? "Signed off" : S.draft ? "Draft" : "Not drafted");
  const signs = () => [S.draft, S.rating, S.terms, S.sent].filter(Boolean).length;

  // ------------------------------------------------------------------ strip
  function renderStrip() {
    $("strip").innerHTML = [
      `<div class="st" data-tip="Score from Tallyfin's own questionnaire answers: yes 1, partly 0.5, no 0, across 12 areas."><span class="v">${SUM.claimed_pct}%</span><span class="l">Ready, per answers</span><span class="s">${SUM.areas} areas</span></div>`,
      `<div class="st coral" data-tip="Score from the evidence they sent: verified 1, partial 0.5, none 0."><span class="v">${SUM.evidenced_pct}%</span><span class="l">Ready, per evidence</span><span class="s">${SUM.gap_pts} points lower</span></div>`,
      `<div class="st coral" data-tip="Areas they answered yes to without fully evidencing."><span class="v">${SUM.claimed_not_evidenced}</span><span class="l">Claimed, not shown</span><span class="s">${SUM.high} high severity</span></div>`,
      `<div class="st" data-tip="${esc("Sum of remediation estimates for every gap. The longest item, SOC 2 Type II, sets the timeline.")}"><span class="v">${money(SUM.remediation_k)}</span><span class="l">To remediate</span><span class="s">${E.moText(SUM.months)} to SOC 2</span></div>`,
      `<div class="st" data-tip="${esc("Remediation plus 25% contingency, held back from the $" + T.price_m.toFixed(1) + "M price.")}"><span class="v">$${SUM.escrow_m.toFixed(1)}M</span><span class="l">Escrow</span><span class="s">${SUM.escrow_pct_price.toFixed(1)}% of price</span></div>`,
      `<div class="st plum" data-tip="Draft, CISO rating, Legal's conditions, and send."><span class="v">${signs()} of 4</span><span class="l">Sign-off</span><span class="s">${stage().toLowerCase()}</span></div>`,
    ].join("");
  }

  // ------------------------------------------------------------------ one-pager
  function renderPage() {
    const narrative = S.draft ? `<p>${esc(S.draft.text)}</p>` : `<p class="note">The narrative is drafted by a simulated AI once the diligence lead starts the draft.</p>`;
    $("paper").innerHTML = `<div style="display:flex;align-items:center;gap:10px"><span class="kick">Security due diligence · ${esc(T.name)} · ${esc(stage())}</span><div class="spacer"></div><button class="why" data-why="verdict">Why?</button></div>
      <h2>${esc(T.name)} says ${SUM.claimed_pct}% ready.<br>The evidence says <em>${SUM.evidenced_pct}%</em>.</h2>
      <div class="verdict"><i>Proceed with conditions</i><span class="note">${esc(T.what)} · ${T.employees} employees · $${T.arr_m.toFixed(1)}M ARR · ${T.customers.toLocaleString("en-US")} customers · $${T.price_m.toFixed(1)}M price</span></div>
      <div class="kpis"><div data-tip="Verified 1, partial 0.5, none 0, across 12 areas."><div class="v red">${SUM.evidenced_pct}%</div><div class="l">ready, by evidence</div></div><div><div class="v">${SUM.claimed_not_evidenced}</div><div class="l">areas claimed, not shown</div></div><div><div class="v">${money(SUM.remediation_k)}</div><div class="l">to remediate</div></div><div data-tip="SOC 2 Type II needs a 6-month observation period after the fixes."><div class="v">${SUM.months} mo</div><div class="l">before our SOC 2 covers it</div></div></div>
      ${narrative}
      <div class="cols"><div><h3>Top risks</h3><ol class="risks">${E.TOP.map((a, i) => `<li data-area="${a.id}" style="cursor:pointer" tabindex="0" data-tip="${esc("They said: " + a.claimed + ". Found: " + a.found + ".")}"><span class="n">${i + 1}</span><span><b>${esc(a.area)}</b> <span class="sev ${a.severity}">${a.severity}</span><br><span class="note">${esc(short(a))}</span></span><span class="c">${money(a.cost_k)} · ${a.months} mo</span></li>`).join("")}</ol></div>
        <div><h3>Conditions <button class="why" data-why="terms">Why?</button></h3><ol class="conds"><li>Escrow <b>$${SUM.escrow_m.toFixed(1)}M</b> (remediation + 25%) for 12 months.</li><li>A specific warranty on breach history, covering the 2024 incident.</li><li>Before close: MFA on all 14 admin and service accounts.</li><li>Tell ${esc(T.name)} customers our SOC 2 report won't cover them for ${E.moText(SUM.months)}.</li></ol></div></div>
      <div class="calib">Last deal: Ledgerly's answers said ${SUM.ledg_claimed_pct}%, its evidence said ${SUM.ledg_evidenced_pct}%, and it tested at <b>${SUM.ledg_tested.toFixed(1)}%</b> after close. <a href="#" data-goview="cal">See the comparison</a>.</div>
      <div class="sig">Drafted: ${S.draft ? esc(pName(S.draft.by)) : "—"} · Rating: ${S.rating ? esc(pName(S.rating.by)) : "—"} · Conditions: ${S.terms ? esc(pName(S.terms.by)) : "—"} · Sent: ${S.sent ? esc(pName(S.sent.by)) : "—"}</div>`;
    const step = (n, done, t, w, btn) => `<div class="step ${done ? "done" : ""}"><span class="n">${n}</span><div><div class="t">${t}</div><div class="w">${w}</div></div>${btn}</div>`;
    $("flow").innerHTML = `<div class="card-h"><span>Sign-off</span><span class="sim-tag" data-tip="The narrative paragraph comes from a fixed template filled with the numbers on this page. No model is called.">simulated AI</span><div class="spacer"></div><button class="why" data-why="flow">Why?</button></div>
      <div class="ab">${step(1, S.draft, "Draft the one-pager", S.draft ? "by " + esc(pName(S.draft.by)) : "Security diligence lead", `<button class="btn sm" id="bDraft" ${S.draft ? "disabled" : ""}>Draft</button>`)}
        ${step(2, S.rating, "Sign the security rating", S.rating ? "by " + esc(pName(S.rating.by)) : "CISO, not the drafter", `<button class="btn sm" id="bRate" ${S.rating ? "disabled" : ""}>Sign</button>`)}
        ${step(3, S.terms, "Approve the conditions", S.terms ? "by " + esc(pName(S.terms.by)) : "General Counsel: escrow and warranty", `<button class="btn sm" id="bTerms" ${S.terms ? "disabled" : ""}>Approve</button>`)}
        ${step(4, S.sent, "Send to the deal committee", S.sent ? "by " + esc(pName(S.sent.by)) : "Corporate Development, after 2 and 3", `<button class="btn sm" id="bSend" ${S.sent ? "disabled" : ""}>Send</button>`)}
        <div class="msg" id="flowMsg"></div>
        <p class="note">Security rates the risk; Legal owns the terms; Corporate Development owns the deal. Nobody signs their own draft.</p></div>
      <div class="af"><button class="btn primary" id="bDl">Download Markdown</button><span class="note">${esc(stage())}</span></div>`;
  }
  const SHORT = { RPT: "Type I only, and it covers one of two products", LOG: "No SIEM; logs kept 7 days", IAM: "14 admin and service accounts without MFA", BRCH: "2024 incident, 1,100 accounts, not disclosed", TEAM: "One part-time engineer, no security leader", INC: "Plan never tested", VEN: "No vendor inventory" };
  function short(a) { return SHORT[a.id] || a.found; }
  function narrativeText() {
    return `${T.name} answered yes to ${D.areas.filter((a) => a.claim === "yes").length} of ${SUM.areas} security areas. The evidence supports ${SUM.evidenced_pct}%. The biggest gap is the compliance report: they claimed SOC 2 Type II and sent a Type I that covers one of two products, so our report can't include them for ${E.moText(SUM.months)}. Logging, admin MFA, and an undisclosed 2024 incident are the other high-severity items. Remediation is about ${money(SUM.remediation_k)}, ${SUM.escrow_pct_price.toFixed(1)}% of the price once contingency is added. None of this stops the deal; all of it should change the terms.`;
  }
  function step(kind) {
    const fn = { draft: E.canDraft, rate: E.canSignRating, terms: E.canApproveTerms, send: E.canSend }[kind];
    const why = fn(S, S.persona), label = { draft: "draft the one-pager", rate: "sign the rating", terms: "approve the conditions", send: "send to the deal committee" }[kind];
    if (why) { if ($("flowMsg")) $("flowMsg").textContent = why; toast(why); log("Blocked: " + label + ". " + why, "block"); return; }
    const rec = { by: S.persona, name: pName(S.persona) };
    if (kind === "draft") { S.draft = { ...rec, text: narrativeText() }; log("Drafted the one-pager (simulated AI narrative)", "req"); toast("Drafted. The CISO and Legal sign next."); }
    if (kind === "rate") { S.rating = rec; log("Signed the security rating: proceed with conditions", "approve"); toast("Rating signed"); }
    if (kind === "terms") { S.terms = rec; log("Approved the conditions: $" + SUM.escrow_m.toFixed(1) + "M escrow and breach warranty", "approve"); toast("Conditions approved"); }
    if (kind === "send") { S.sent = rec; log("Sent the one-pager to the deal committee", "approve"); toast("Sent to the deal committee"); }
    renderView();
  }
  function download() {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([E.onePager(S)], { type: "text/markdown" })); a.download = "tallyfin-security-diligence.md";
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    log("Downloaded the one-pager as Markdown" + (S.sent ? "" : " (" + stage().toLowerCase() + ")"));
  }

  // ------------------------------------------------------------------ evidence
  function renderEv() {
    $("lens").innerHTML = [["claim", "By their answers " + SUM.claimed_pct + "%"], ["evidence", "By evidence " + SUM.evidenced_pct + "%"]].map(([k, l]) => `<button data-lens="${k}" class="${S.lens === k ? "on" : ""}">${l}</button>`).join("");
    const cols = `<colgroup><col><col style="width:110px"><col style="width:120px"><col class="col-sev" style="width:96px"><col style="width:90px"><col class="col-mo" style="width:84px"></colgroup>`;
    $("evTbl").innerHTML = `<table class="ev">${cols}<thead><tr><th>Area</th><th>They said</th><th>Evidence</th><th class="col-sev">Severity</th><th class="n">Cost</th><th class="n col-mo">Months</th></tr></thead><tbody>${D.areas.map((a) => {
      const gap = a.claim === "yes" && a.evidence !== "verified", lensed = S.lens === "claim";
      return `<tr class="r ${a.id === S.sel ? "on" : ""}" data-area="${a.id}" tabindex="0"><td>${esc(a.area)}</td><td><span class="pill ${a.claim}" ${lensed ? "" : 'style="opacity:.45"'}>${CL[a.claim]}</span></td><td><span class="pill ${gap ? "gap" : a.evidence}" ${lensed ? 'style="opacity:.45"' : ""}>${EV[a.evidence]}</span></td><td class="col-sev">${a.severity ? `<span class="sev ${a.severity}">${a.severity}</span>` : '<span class="note">—</span>'}</td><td class="n">${a.cost_k ? money(a.cost_k) : "—"}</td><td class="n col-mo">${a.months || "—"}</td></tr>`; }).join("")}</tbody></table>`;
    const a = E.BY[S.sel], gap = a.claim === "yes" && a.evidence !== "verified";
    $("evDet").innerHTML = `<div class="card-h"><span>${esc(a.area)}</span><div class="spacer"></div><button class="why" data-why="area">Why?</button></div>
      <div class="det">${gap ? '<div><span class="pill gap">Claimed, not shown</span></div>' : ""}<div class="qa"><div class="k">They said · ${CL[a.claim]}</div><p>${esc(a.claimed)}.</p></div>
        <div class="qa ${gap || a.evidence === "none" ? "red" : ""}"><div class="k">We found · ${EV[a.evidence]}</div><p>${esc(a.found)}.</p></div>
        ${a.severity ? `<div class="kv"><span class="k">Severity</span><span class="sev ${a.severity}">${a.severity}</span><span class="k">Remediation</span><span class="mono">${money(a.cost_k)}</span><span class="k">Time</span><span>${E.moText(a.months)}</span></div>` : '<p class="note">No gap: nothing to remediate.</p>'}
        <p class="note">Scores: answer ${D.claim_weight[a.claim]} · evidence ${D.evidence_weight[a.evidence]}.</p></div>`;
  }

  // ------------------------------------------------------------------ calibration
  function renderCal() {
    const el = $("chart"), W = Math.max(400, el.clientWidth - 32), H = Math.max(260, el.clientHeight - 18);
    const L = 150, R = 70, x = (p) => L + (p / 100) * (W - L - R), gh = (H - 30) / 2, bh = Math.min(34, gh / 4.2);
    const groups = [{ name: "Ledgerly", sub: "acquired Jun 2026", rows: [["Their answers", SUM.ledg_claimed_pct, "#111"], ["Evidence", SUM.ledg_evidenced_pct, "#8A8A8A"], ["Tested after close", SUM.ledg_tested, "#E10600"]] },
      { name: T.name, sub: "closing " + T.close.slice(0, 7), rows: [["Their answers", SUM.claimed_pct, "#111"], ["Evidence", SUM.evidenced_pct, "#8A8A8A"], ["Tested after close", null, "#E10600"]] }];
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Readiness by source for Ledgerly and Tallyfin">`;
    [0, 25, 50, 75, 100].forEach((p) => { s += `<line x1="${x(p)}" x2="${x(p)}" y1="8" y2="${H - 22}" stroke="#E4E4E4"/><text x="${x(p)}" y="${H - 6}" text-anchor="middle">${p}%</text>`; });
    groups.forEach((g, gi) => {
      const y0 = 12 + gi * gh;
      s += `<text class="ttl" x="0" y="${y0 + 14}">${g.name}</text><text x="0" y="${y0 + 32}">${g.sub}</text>`;
      g.rows.forEach((r, ri) => {
        const y = y0 + 44 + ri * (bh + 10);
        s += `<text x="${L - 10}" y="${y + bh / 2 + 4}" text-anchor="end">${r[0]}</text>`;
        if (r[1] === null) s += `<rect x="${L}" y="${y}" width="${x(100) - L}" height="${bh}" fill="none" stroke="#CFCFCF" stroke-dasharray="4 4"/><text x="${L + 10}" y="${y + bh / 2 + 4}">Not yet. Ledgerly suggests nearer the evidence.</text>`;
        else s += `<rect x="${L}" y="${y}" width="${x(r[1]) - L}" height="${bh}" fill="${r[2]}" data-tip="${esc(g.name + " · " + r[0] + ": " + r[1].toFixed(1) + "%")}"/><text class="big" x="${x(r[1]) + 8}" y="${y + bh / 2 + 5}">${r[1].toFixed(1)}%</text>`;
      });
    });
    el.innerHTML = s + "</svg>";
    $("finding").innerHTML = `<div class="k">The finding</div><h2>Answers overstated the last deal by ${SUM.ledg_claim_error} points. Evidence was off by ${SUM.ledg_evidence_error}.</h2>
      <p>Ledgerly's questionnaire said <b>${SUM.ledg_claimed_pct}%</b>. Its evidence said ${SUM.ledg_evidenced_pct}%. After close, our own control tests found <b>${SUM.ledg_tested.toFixed(1)}%</b> (BC-08), and it now sits outside our SOC 2 report with $${D.ledgerly.arr_m.toFixed(1)}M of ARR.</p>
      <p>${esc(T.name)}'s answers say ${SUM.claimed_pct}%; its evidence says <b>${SUM.evidenced_pct}%</b>. Price the deal on the evidence.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" data-goview="page">Back to the one-pager</button></div>`;
  }

  // ------------------------------------------------------------------ Why?
  const tbl = (head, rows) => `<table><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td class="${i ? "n" : ""}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const WHY = {
    verdict: () => ["Why proceed with conditions", `<p>By evidence, ${T.name} is ${SUM.evidenced_pct}% ready: ${SUM.verified} areas verified, ${SUM.evidence_partial} partial, ${SUM.evidence_none} with no evidence. (${SUM.verified} + ${SUM.evidence_partial} × 0.5) ÷ 12 = ${SUM.evidenced_pct}%.</p><p>Every gap has a known fix and a cost: ${money(SUM.remediation_k)} in total, ${E.moText(SUM.months)} at the longest. That's a pricing and terms problem, not a reason to walk away.</p><p>What would change the verdict: evidence of an active compromise, or customer data handled outside its DPAs.</p>`],
    terms: () => ["Why these conditions", tbl(["Gap", "Cost", "Months"], D.areas.filter((a) => a.cost_k).map((a) => [a.area, money(a.cost_k), a.months])) + `<p>Escrow = ${money(SUM.remediation_k)} × 1.25 = $${SUM.escrow_m.toFixed(1)}M, ${SUM.escrow_pct_price.toFixed(1)}% of the $${T.price_m.toFixed(1)}M price.</p><p>The breach warranty covers the 2024 incident that was public but missing from the questionnaire. The MFA condition closes the easiest way in before we connect networks.</p>`],
    flow: () => ["Who signs what", `<p>The diligence lead drafts. The CISO signs the security rating, Legal approves the escrow and warranty language, and Corporate Development sends it once both have signed. The drafter can't sign or approve their own draft.</p><p>The narrative paragraph is a simulated AI: a fixed template filled with this page's numbers.</p>`],
    area: () => { const a = E.BY[S.sel]; return [a.area + " · scoring", `<p>Answer weights: yes 1, partly 0.5, no 0. Evidence weights: verified 1, partial 0.5, none 0.</p><p>This area: answered ${CL[a.claim].toLowerCase()} (${D.claim_weight[a.claim]}), evidence ${EV[a.evidence].toLowerCase()} (${D.evidence_weight[a.evidence]}). ${a.claim === "yes" && a.evidence !== "verified" ? "A yes without full evidence counts as claimed but not shown." : ""}</p>`]; },
    calib: () => ["How the comparison works", tbl(["", "Answers", "Evidence", "Tested"], [["Ledgerly", SUM.ledg_claimed_pct + "%", SUM.ledg_evidenced_pct + "%", SUM.ledg_tested.toFixed(1) + "%"], [T.name, SUM.claimed_pct + "%", SUM.evidenced_pct + "%", "—"]]) + `<p>Ledgerly's diligence (${D.ledgerly.diligence}): ${D.ledgerly.claimed_yes} yes and ${D.ledgerly.claimed_partial} partly; ${D.ledgerly.verified} verified, ${D.ledgerly.evidence_partial} partial, ${D.ledgerly.evidence_none} none. Tested readiness comes from our Q3 2026 control tests (BC-08).</p><p>Answers were off by ${SUM.ledg_claimed_pct} − ${SUM.ledg_tested.toFixed(1)} = ${SUM.ledg_claim_error} points; evidence by ${SUM.ledg_tested.toFixed(1)} − ${SUM.ledg_evidenced_pct} = ${SUM.ledg_evidence_error}.</p>`],
  };
  function why(k) { const [t, h] = WHY[k](); openDialog(t, h); log("Opened Why? " + t); }

  // ------------------------------------------------------------------ sheets, dialogs, tooltip, log, checks
  function openSheet(id) { document.querySelectorAll(".sheet.open").forEach((s) => s.classList.remove("open")); $(id).classList.add("open"); $(id).setAttribute("aria-hidden", "false"); }
  function openDialog(title, html) { $("dlgTitle").textContent = title; $("dlgBody").innerHTML = html; $("dlgWrap").classList.add("open"); $("dlgWrap").setAttribute("aria-hidden", "false"); }
  function closeAll() { document.querySelectorAll(".sheet.open").forEach((s) => { s.classList.remove("open"); s.setAttribute("aria-hidden", "true"); }); $("dlgWrap").classList.remove("open"); $("dlgWrap").setAttribute("aria-hidden", "true"); hideTip(); }
  function renderLog() { $("logCount").textContent = S.log.length; $("logList").innerHTML = S.log.map((l) => `<li class="${l.kind}"><div class="w">${l.t} · ${esc(l.who)}</div>${esc(l.what)}</li>`).join("") || '<li class="muted">Nothing yet.</li>'; }
  function renderChecks() {
    const r = E.checks(), ok = r.filter((c) => c.ok).length;
    $("checkCount").textContent = ok + "/" + r.length; $("checkCount").classList.toggle("bad", ok !== r.length);
    $("checksSub").textContent = ok + " of " + r.length + " pass";
    $("checksList").innerHTML = r.map((c) => `<div class="ck"><span class="id">${c.id}</span><span class="nm">${esc(c.name)}</span><span class="res">${c.ok ? '<span class="pass">Pass</span>' : '<span class="fail">Fail</span>'}</span><span class="ex">Expected: ${esc(c.expect)}</span><span class="gt">Got: ${esc(c.got)}</span></div>`).join("");
    return r;
  }
  const tip = $("tip");
  function showTipFor(el) { const t = el.getAttribute("data-tip"); if (!t) return; tip.textContent = t; tip.classList.add("show"); const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight; const x = Math.min(innerWidth - w - 8, Math.max(8, r.left + r.width / 2 - w / 2)); let y = r.bottom + 8; if (y + h > innerHeight - 40) y = r.top - h - 8; tip.style.left = x + "px"; tip.style.top = Math.max(8, y) + "px"; }
  function hideTip() { tip.classList.remove("show"); }

  // ------------------------------------------------------------------ views and events
  function setView(v) {
    S.view = v;
    document.querySelectorAll(".tab").forEach((t) => { const on = t.dataset.view === v; t.classList.toggle("active", on); t.setAttribute("aria-selected", on); });
    document.querySelectorAll(".view").forEach((s) => s.classList.toggle("active", s.id === "view-" + v));
    hideTip(); renderView();
  }
  function renderView() { renderStrip(); ({ page: renderPage, ev: renderEv, cal: renderCal })[S.view](); }
  function area(id) { S.sel = id; log("Opened " + E.BY[id].area); setView("ev"); }
  function bind() {
    $("persona").innerHTML = PERSONAS.map((p) => `<option value="${p.id}">${p.label}</option>`).join("");
    $("persona").addEventListener("change", (e) => { S.persona = e.target.value; log("Switched to " + pLabel(S.persona)); renderView(); });
    document.addEventListener("click", (e) => {
      const el = e.target;
      const tab = el.closest(".tab"); if (tab) { setView(tab.dataset.view); return; }
      if (el.closest("[data-close]") || el.id === "dlgWrap") { closeAll(); return; }
      if (el.closest("#btnLog")) { renderLog(); openSheet("logSheet"); return; }
      if (el.closest("#btnChecks")) { openSheet("checksSheet"); return; }
      if (el.closest("#rerunChecks")) { const r = renderChecks(); log(`Checks run: ${r.filter((x) => x.ok).length} of ${r.length} pass`); return; }
      if (el.closest("#btnPresenter")) { togglePresenter(); return; }
      if (el.closest("#btnReset")) { reset(); return; }
      const w = el.closest("[data-why]"); if (w) { why(w.dataset.why); return; }
      const gv = el.closest("[data-goview]"); if (gv) { e.preventDefault(); setView(gv.dataset.goview); return; }
      const ln = el.closest("[data-lens]"); if (ln) { S.lens = ln.dataset.lens; log("Scored by " + (S.lens === "claim" ? "their answers" : "evidence")); renderView(); return; }
      const ar = el.closest("[data-area]"); if (ar) { area(ar.dataset.area); return; }
      if (el.closest("#bDraft")) return step("draft");
      if (el.closest("#bRate")) return step("rate");
      if (el.closest("#bTerms")) return step("terms");
      if (el.closest("#bSend")) return step("send");
      if (el.closest("#bDl")) return download();
    });
    document.addEventListener("keydown", (e) => {
      const el = e.target;
      if (e.key === "Escape") { closeAll(); return; }
      if ((e.key === "Enter" || e.key === " ") && el.matches && el.matches("[data-area]")) { e.preventDefault(); area(el.getAttribute("data-area")); return; }
      if (/input|textarea|select/i.test(el.tagName)) return;
      if (e.key >= "1" && e.key <= "3") setView(VIEWS[+e.key - 1]);
      if (e.key === "p" || e.key === "P") togglePresenter();
    });
    document.addEventListener("mouseover", (e) => { const el = e.target.closest("[data-tip]"); if (el) showTipFor(el); });
    document.addEventListener("mouseout", (e) => { const el = e.target.closest("[data-tip]"); if (el && !el.contains(e.relatedTarget)) hideTip(); });
    document.addEventListener("focusin", (e) => { const el = e.target.closest("[data-tip]"); if (el) showTipFor(el); else hideTip(); });
    document.addEventListener("focusout", hideTip);
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(renderView, 120); });
  }
  function togglePresenter() { document.body.classList.toggle("presenter"); log("Presenter mode " + (document.body.classList.contains("presenter") ? "on" : "off")); setTimeout(renderView, 60); }
  function reset() { const p = S.persona; S = fresh(); S.persona = p; $("persona").value = p; closeAll(); renderLog(); setView("page"); log("Reset: draft, sign-offs, and log cleared"); toast("Reset"); }

  bind(); renderLog();
  const rc = renderChecks();
  setView("page");
  log(`Opened Diligence; ${rc.filter((x) => x.ok).length} of ${rc.length} checks pass`);
  window.BC10App = { state: () => S, setView, persona: (p) => { S.persona = p; $("persona").value = p; renderView(); }, area, lens: (l) => { S.lens = l; renderView(); }, step, why, reset, md: () => E.onePager(S) };
})();
