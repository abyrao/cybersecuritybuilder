/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* BC-08 Scope · app. All units, numbers, and people are fictional. Customer statements are drafted by a simulated AI. */
(function () {
  "use strict";
  const E = window.BC08Engine.build(window.BC08);
  const D = E.D, SUM = E.SUM, pl = window.BC08Engine.pl;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const now = () => new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const n = (x) => x.toLocaleString("en-US");
  const R1 = (x) => Math.floor(x * 10 + 0.5) / 10;
  const f1 = (x) => x.toFixed(1);
  const PERSONAS = [{ id: "compliance", label: "Compliance lead · Hannah Reyes" }, { id: "legal", label: "General Counsel · Grace Kim" }, { id: "sales", label: "VP Sales · Marcus Webb" }, { id: "ciso", label: "CISO · Dev Mehta" }];
  const pLabel = (id) => PERSONAS.find((p) => p.id === id).label;
  const pName = (id) => pLabel(id).split(" · ")[1];
  const SHORT = { ACC: "Access", HRS: "People", VEN: "Vendors", CHG: "Change", LOG: "Logging", VUL: "Vulns", INC: "Incidents", BCK: "Backup", ENC: "Encryption", AST: "Assets" };
  const USHORT = { CORE: "Core Platform", PAY: "Payments", PORT: "Customer Portal", DATA: "Data and Analytics", LEDG: "Ledgerly", CORP: "Corporate IT" };
  const BANDNAME = { strong: "Strong", ok: "OK", weak: "Weak", failing: "Failing" };
  const BANDCOL = { strong: "var(--b-strong)", ok: "#5FB5A9", weak: "#E0A100", failing: "var(--b-failing)" };
  const VIEWS = ["heat", "units", "act"];
  const U = (id) => E.UNIT[id], A = (id) => E.AREA[id];

  // ------------------------------------------------------------------ state
  const fresh = () => ({ view: "heat", persona: "compliance", lens: "all", sel: "PAY|ACC", letter: null, scope: null, log: [] });
  let S = fresh();
  function log(what, kind) { S.log.unshift({ t: now(), who: pLabel(S.persona), what, kind: kind || "" }); renderLog(); }
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }
  const inLens = (c) => S.lens === "all" || (S.lens === "soc2" ? c.soc2 : c.iso);
  const letterState = () => (S.letter ? { drafted: "Drafted", approved: "Legal approved", sent: "Sent" }[S.letter.state] : "Not drafted");
  const scopeState = () => (S.scope ? { requested: "Requested", approved: "Approved", rejected: "Rejected" }[S.scope.state] : "Not requested");

  // what-if: Corporate IT's access review passes all 8 tests
  function fixedReadiness(uid) {
    const pu = E.PER_UNIT[uid], c = E.cell(uid, "ACC");
    if (c.source !== "CORP") return pu.readiness;
    return R1((100 * (pu.passed + (c.tests - c.passed))) / pu.tests);
  }

  // ------------------------------------------------------------------ strip
  function renderStrip() {
    const L = E.PER_UNIT.LEDG;
    $("strip").innerHTML = [
      `<div class="st gold" data-tip="${esc("Ledgerly's $" + f1(SUM.arr_outside_soc2) + "M of $" + f1(SUM.arr_total) + "M total ARR sits outside our SOC 2 report.")}"><span class="v">$${f1(SUM.arr_outside_soc2)}M</span><span class="l">ARR outside SOC 2</span><span class="s">${f1(SUM.arr_outside_soc2_pct)}% of $${f1(SUM.arr_total)}M</span></div>`,
      `<div class="st gold" data-tip="${esc(SUM.requests_outside_soc2 + " of " + SUM.requests_total + " customer requests for our SOC 2 report this year came from Ledgerly customers. The report doesn't cover Ledgerly.")}"><span class="v">${SUM.requests_outside_soc2}</span><span class="l">Requests not covered</span><span class="s">of ${SUM.requests_total} this year</span></div>`,
      `<div class="st coral" data-tip="${esc("Ledgerly passed " + L.passed + " of " + L.tests + " control tests. " + (L.below70 === 1 ? "1 of 10 areas is" : L.below70 + " of 10 areas are") + " below 70%.")}"><span class="v">${f1(L.readiness)}%</span><span class="l">Ledgerly readiness</span><span class="s">${E.areaText(L.below70).toLowerCase()} below 70%</span></div>`,
      `<div class="st coral" data-tip="Corporate IT runs one access review for every unit except Ledgerly. It missed Q2 and Q3, so 5 rows show the same 62.5%."><span class="v">${f1(E.cell("CORP", "ACC").pct)}%</span><span class="l">Access control</span><span class="s">same gap in ${SUM.acc_low_rows} rows</span></div>`,
      `<div class="st plum" data-tip="Unit and area cells covered by each audit. ISO 27001's certificate scope is narrower than the SOC 2 report."><span class="v">${SUM.soc2_cells}/${SUM.iso_cells}</span><span class="l">Cells in SOC 2 / ISO</span><span class="s">of ${Object.keys(E.CELLS).length}</span></div>`,
      `<div class="st teal" data-tip="${esc("Customer statement: " + letterState().toLowerCase() + ". Compliance drafts, legal approves, sales sends. Scope change: " + scopeState().toLowerCase() + ". Compliance requests, the CISO approves.")}"><span class="v">${(S.letter && S.letter.state === "sent" ? 1 : 0) + (S.scope && S.scope.state === "approved" ? 1 : 0)} of 2</span><span class="l">Actions done</span><span class="s">statement, scope</span></div>`,
    ].join("");
  }

  // ------------------------------------------------------------------ heatmap
  function renderHeat() {
    document.querySelectorAll("[data-lens]").forEach((b) => b.classList.toggle("on", b.dataset.lens === S.lens));
    let h = `<table><thead><tr><th>Business unit</th>${D.areas.map((a) => `<th data-tip="${esc(a.name + (a.central ? ". Run centrally by Corporate IT for every unit except Ledgerly." : ". Run by each unit."))}">${esc(SHORT[a.id])}${a.central ? ' <span class="inh">↑</span>' : ""}</th>`).join("")}<th>Ready</th></tr></thead><tbody>`;
    D.units.forEach((u) => {
      const pu = E.PER_UNIT[u.id];
      const scope = [u.soc2 ? "SOC 2" : null, u.iso ? "ISO" : null].filter(Boolean).join(" · ") || "No audit";
      h += `<tr class="${u.id === "LEDG" ? "ledg" : ""}"><td class="un">${esc(USHORT[u.id])}<small>${esc(scope)}${u.id === "LEDG" ? " · acquired Jun 2026" : ""}</small></td>`;
      D.areas.forEach((a) => {
        const c = E.cell(u.id, a.id), k = u.id + "|" + a.id, out = !inLens(c);
        const tip = `${USHORT[u.id]} · ${A(a.id).name}: ${c.passed} of ${c.tests} tests passed (${f1(c.pct)}%).${c.source !== u.id ? " Inherited from Corporate IT." : ""}${out ? " Outside this audit's scope." : ""}`;
        h += `<td class="c ${c.band} ${out ? "out" : ""} ${S.sel === k ? "on" : ""}" data-cell="${k}" tabindex="0" role="button" aria-label="${esc(tip)}" data-tip="${esc(tip)}">${f1(c.pct)}${c.source !== u.id ? '<span class="inh" style="color:inherit">↑</span>' : ""}</td>`;
      });
      h += `<td class="rd" data-tip="${esc("Readiness: " + pu.passed + " of " + pu.tests + " tests passed across all 10 areas.")}">${f1(pu.readiness)}%</td></tr>`;
    });
    $("hm").innerHTML = h + "</tbody></table>";
    renderCell();
  }
  function renderCell() {
    const c = E.CELLS[S.sel], u = U(c.unit), a = A(c.area), note = D.notes[c.source + "|" + c.area];
    const inh = c.source !== c.unit;
    const rows = inh ? D.units.filter((x) => E.cell(x.id, c.area).source === "CORP").map((x) => USHORT[x.id]) : [];
    $("cellCard").innerHTML = `<div class="card-h"><span class="wrap">${esc(USHORT[u.id])} · ${esc(a.name)}</span><div class="spacer"></div><button class="why" data-why="cell">Why?</button></div>
      <div class="cb">
        <div style="display:flex;align-items:baseline;gap:10px"><span class="big" style="color:${BANDCOL[c.band]}">${f1(c.pct)}%</span><span class="chip ${c.band === "strong" || c.band === "ok" ? "teal" : c.band === "weak" ? "gold" : "coral"}">${BANDNAME[c.band]}</span></div>
        <p>${c.passed} of ${c.tests} control tests passed in the ${esc(D.cycle)}.</p>
        <div class="kv"><span class="k">Run by</span><span>${inh ? "Corporate IT, inherited" : esc(USHORT[c.source])}</span>
          <span class="k">SOC 2</span><span class="mono">${esc(a.soc2)} ${c.soc2 ? '<span class="chip plum">in scope</span>' : '<span class="chip gold">not in report</span>'}</span>
          <span class="k">ISO 27001</span><span class="mono">${esc(a.iso)} ${c.iso ? '<span class="chip plum">in scope</span>' : '<span class="chip gold">not certified</span>'}</span></div>
        ${note ? `<div class="callout">${esc(note)}.</div>` : ""}
        ${inh ? `<p class="note">The same result shows in ${pl(rows.length, "row", "rows")}: ${esc(rows.join(", "))}. Fix it once in Corporate IT and every one of them moves.</p>` : c.unit === "LEDG" ? `<p class="note">Ledgerly runs its own identity provider, HR system, and vendor list, so it doesn't inherit Corporate IT's controls.</p>` : `<p class="note">${esc(USHORT[c.unit])} runs this control itself.</p>`}
      </div>`;
  }

  // ------------------------------------------------------------------ units
  function renderUnits() {
    $("units").innerHTML = D.units.map((u) => {
      const pu = E.PER_UNIT[u.id];
      const tags = [u.soc2 ? '<span class="chip plum">SOC 2</span>' : '<span class="chip gold">Not in SOC 2</span>', u.iso ? '<span class="chip plum">ISO 27001</span>' : '<span class="chip">Not in ISO</span>', u.inherits ? `<span class="chip" data-tip="Access, people security, and vendor management come from Corporate IT.">Inherits ${pu.inherited}</span>` : u.id === "CORP" ? '<span class="chip">Runs central controls</span>' : '<span class="chip coral" data-tip="Own identity provider, HR system, and vendor list.">Runs its own</span>'].join("");
      const nums = u.id === "CORP" ? `<div><div class="v">–</div><div class="k">ARR</div></div><div><div class="v">–</div><div class="k">Customers</div></div><div><div class="v">${D.areas.filter((a) => a.central).length}</div><div class="k">Central controls</div></div>`
        : `<div><div class="v">$${f1(u.arr)}M</div><div class="k">ARR</div></div><div><div class="v">${n(u.customers)}</div><div class="k">Customers</div></div><div data-tip="${esc(u.report_requests + " customers asked for our SOC 2 report this year.")}"><div class="v">${u.report_requests}</div><div class="k">Report requests</div></div>`;
      return `<div class="u ${u.id === "LEDG" ? "ledg" : ""}"><div class="nm">${esc(u.name)}</div><div class="tags">${tags}</div><div class="nums">${nums}</div>
        <div class="mini">${D.areas.map((a) => { const c = E.cell(u.id, a.id); return `<i class="${c.band}" data-tip="${esc(a.name + ": " + f1(c.pct) + "%" + (c.source !== u.id ? ", from Corporate IT" : ""))}"></i>`; }).join("")}</div>
        <div class="rd"><span>Readiness</span><b>${f1(pu.readiness)}%</b></div><div class="bar"><i style="width:${pu.readiness}%;background:${BANDCOL[E.band(pu.readiness)]}"></i></div>
        <div class="rd"><span>${E.areaText(pu.below70)} below 70%${pu.failing ? ", " + pu.failing + " failing" : ""}</span><button class="why" data-why="u:${u.id}">Why?</button></div></div>`;
    }).join("");
    const L = E.PER_UNIT.LEDG, u = U("LEDG");
    $("callout").innerHTML = `<div class="k">The finding</div><h2>Our weakest unit is the one our audit doesn't cover.</h2>
      <p>Ledgerly passed ${L.passed} of ${L.tests} control tests (${f1(L.readiness)}%), with ${E.areaText(L.below70).toLowerCase()} below 70%. It's outside our SOC 2 report and our ISO certificate.</p>
      <p>It brings <b>$${f1(u.arr)}M of ARR (${f1(SUM.arr_outside_soc2_pct)}%)</b>, and <b>${u.report_requests} of its ${n(u.customers)} customers</b> asked for our SOC 2 report this year. The report we send them says nothing about the product they use.</p>
      <p>Every other unit reads 77.6% or better. Payments reads ${f1(E.PER_UNIT.PAY.readiness)}%, but its one weak cell isn't its own: it's Corporate IT's access review.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" data-goview="act">Draft the customer statement</button><button class="why" data-why="ledg">Why?</button></div>`;
  }

  // ------------------------------------------------------------------ actions
  function letterText() {
    const sc = S.scope && S.scope.state === "approved";
    return `Subject: Ledgerly and our SOC 2 Type II report

Thank you for asking for our SOC 2 Type II report for the ${D.cycle.replace(" control test cycle", "")} period.

Our current report covers Core Platform, Payments, Customer Portal, and Data and Analytics. It does not cover Ledgerly, which we acquired in June 2026 and which still runs its own identity, HR, and vendor systems.

${sc ? "We have approved adding Ledgerly to the scope of our next SOC 2 audit period. Until that report is issued, we can share a summary of Ledgerly's current controls under NDA." : "We are reviewing when Ledgerly joins our audit scope. In the meantime, we can share a summary of Ledgerly's current controls under NDA."}

If your contract relies on our SOC 2 report for the Ledgerly product, please reply and our compliance team will set up a call.`;
  }
  function renderAct() {
    const l = S.letter, st = l ? l.state : null;
    const stp = (on, t) => `<span class="stp ${on ? "ok" : ""}">${t}</span>`;
    $("letter").innerHTML = `<div class="card-h"><span>Statement to Ledgerly customers</span><span class="sim-tag" data-tip="The draft comes from a template-driven simulated AI. No model is called. Legal approves every word before it goes out.">simulated AI</span><div class="spacer"></div><button class="why" data-why="letter">Why?</button></div>
      <div class="ab"><div class="steps">${stp(!!l, "1 · Compliance drafts")}${stp(st === "approved" || st === "sent", "2 · Legal approves")}${stp(st === "sent", "3 · Sales sends to " + U("LEDG").report_requests + " customers")}</div>
        ${l ? `<div class="letter">${esc(l.text)}</div><p class="note">Drafted by ${esc(pName(l.by))}${l.approver ? " · approved by " + esc(pName(l.approver)) : ""}${l.sender ? " · sent by " + esc(pName(l.sender)) : ""}.</p>` : `<p class="note">${U("LEDG").report_requests} Ledgerly customers asked for our SOC 2 report. The honest answer is that it doesn't cover them. Draft a statement that says so, then route it to Legal.</p>`}</div>
      <div class="af"><button class="btn primary" id="btnDraft" ${l ? "disabled" : ""}>Draft with AI</button><button class="btn" id="btnApprove" ${st !== "drafted" ? "disabled" : ""}>Approve</button><button class="btn" id="btnSend" ${st === "sent" || !l ? "disabled" : ""}>Send</button><span class="state ${st === "sent" ? "ok" : l ? "wait" : ""}">${letterState()}</span><div class="msg" id="letterMsg"></div></div>`;
    const sc = S.scope, ss = sc ? sc.state : null;
    $("scope").innerHTML = `<div class="card-h"><span>Add Ledgerly to SOC 2 scope</span><div class="spacer"></div><button class="why" data-why="scope">Why?</button></div>
      <div class="ab"><p>Add Ledgerly to the next SOC 2 audit period. That closes the $${f1(SUM.arr_outside_soc2)}M gap in coverage, and it means the auditor tests Ledgerly's ${E.PER_UNIT.LEDG.failing} failing areas.</p>
        <p class="note">${sc ? `Requested by ${esc(pName(sc.by))}${sc.approver ? " · " + ss + " by " + esc(pName(sc.approver)) : ""}.` : "Compliance requests. The CISO approves."}</p></div>
      <div class="af"><button class="btn" id="btnReq" ${sc ? "disabled" : ""}>Request</button><button class="btn" id="btnScopeOk" ${ss !== "requested" ? "disabled" : ""}>Approve</button><button class="btn" id="btnScopeNo" ${ss !== "requested" ? "disabled" : ""}>Reject</button><span class="state ${ss === "approved" ? "ok" : ss === "rejected" ? "no" : sc ? "wait" : ""}">${scopeState()}</span><div class="msg" id="scopeMsg"></div></div>`;
    const inh = D.units.filter((u) => E.cell(u.id, "ACC").source === "CORP");
    $("central").innerHTML = `<div class="card-h"><span>Fix once, five rows move</span><span class="sub">if the access review passes 8 of 8</span><div class="spacer"></div><button class="why" data-why="acc">Why?</button></div>
      <div class="ab"><div class="kv">${inh.map((u) => `<span class="k">${esc(USHORT[u.id])}</span><span class="mono">${f1(E.PER_UNIT[u.id].readiness)}% → ${f1(fixedReadiness(u.id))}%</span>`).join("")}</div>
        <p class="note">Corporate IT missed the quarterly access review in Q2 and Q3. One owner, one fix. Ledgerly isn't on this list: it runs its own access reviews.</p></div>`;
  }
  function draft() {
    const why = E.canDraft(S.persona);
    if (why) return block("letterMsg", "draft the statement", why);
    S.letter = { state: "drafted", by: S.persona, text: letterText() };
    log("Drafted the Ledgerly customer statement (simulated AI)", "req"); toast("Statement drafted. Legal approves next."); renderView();
  }
  function approveLetter() {
    const why = E.canApproveLetter(S, S.persona);
    if (why) return block("letterMsg", "approve the statement", why);
    S.letter.state = "approved"; S.letter.approver = S.persona;
    log("Approved the Ledgerly customer statement", "approve"); toast("Approved. Sales can send it."); renderView();
  }
  function send() {
    const why = E.canSend(S, S.persona);
    if (why) return block("letterMsg", "send the statement", why);
    S.letter.state = "sent"; S.letter.sender = S.persona;
    log("Sent the statement to " + U("LEDG").report_requests + " Ledgerly customers", "approve"); toast("Sent to " + U("LEDG").report_requests + " customers"); renderView();
  }
  function requestScope() {
    const why = E.canRequestScope(S.persona);
    if (why) return block("scopeMsg", "request the scope change", why);
    S.scope = { state: "requested", by: S.persona };
    log("Requested: add Ledgerly to SOC 2 scope", "req"); toast("Requested. The CISO approves."); renderView();
  }
  function decideScope(ok) {
    const why = E.canApproveScope(S, S.persona);
    if (why) return block("scopeMsg", (ok ? "approve" : "reject") + " the scope change", why);
    S.scope.state = ok ? "approved" : "rejected"; S.scope.approver = S.persona;
    log((ok ? "Approved" : "Rejected") + ": add Ledgerly to SOC 2 scope", ok ? "approve" : "block"); toast(ok ? "Scope change approved" : "Scope change rejected"); renderView();
  }
  function block(msgId, what, why) { if ($(msgId)) $(msgId).textContent = why; toast(why); log("Blocked: " + what + ". " + why, "block"); }

  // ------------------------------------------------------------------ Why?
  const tbl = (head, rows) => `<table><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td class="${i ? "n" : ""}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const bandRule = "<p>Bands: 90% and up is strong, 75–89.9% ok, 60–74.9% weak, below 60% failing.</p>";
  const WHY = {
    cell: () => { const c = E.CELLS[S.sel], a = A(c.area); return [USHORT[c.unit] + " · " + a.name, `<p>${c.passed} passed ÷ ${c.tests} tests = ${f1(c.pct)}%, rounded to one decimal. That's ${BANDNAME[c.band].toLowerCase()}.</p>${bandRule}<p>${c.source !== c.unit ? "Access control, people security, and vendor management are run once by Corporate IT. Every unit that inherits them shows Corporate IT's result, not its own." : "This unit runs the control itself, so the result is its own."}</p><p>SOC 2 criteria ${esc(a.soc2)} · ISO 27001 Annex A ${esc(a.iso)}.</p>`]; },
    ledg: () => { const L = E.PER_UNIT.LEDG; return ["Why Ledgerly is the finding", tbl(["Area", "Passed", "Result"], D.areas.map((a) => { const c = E.cell("LEDG", a.id); return [a.name, c.passed + " of " + c.tests, f1(c.pct) + "%"]; })) + `<p>${L.passed} of ${L.tests} tests: ${f1(L.readiness)}%. ${E.areaText(L.below70)} below 70%, ${L.failing} failing.</p><p>ARR outside SOC 2 = Ledgerly's $${f1(U("LEDG").arr)}M ÷ $${f1(SUM.arr_total)}M total = ${f1(SUM.arr_outside_soc2_pct)}%. ${SUM.requests_outside_soc2} of ${SUM.requests_total} report requests came from its customers.</p>`]; },
    acc: () => ["One access review, five rows", `<p>Corporate IT runs the quarterly access review for Core Platform, Payments, Customer Portal, Data and Analytics, and itself. It passed 5 of 8 tests: the Q2 and Q3 reviews weren't done.</p>${tbl(["Unit", "Readiness now", "If 8 of 8"], D.units.filter((u) => E.cell(u.id, "ACC").source === "CORP").map((u) => [USHORT[u.id], f1(E.PER_UNIT[u.id].readiness) + "%", f1(fixedReadiness(u.id)) + "%"]))}<p>The "if 8 of 8" column adds the 3 missed tests back to each unit's total and divides by the same number of tests.</p>`],
    letter: () => ["Why a statement, and why Legal", `<p>${U("LEDG").report_requests} Ledgerly customers asked for our SOC 2 report. Sending it without a note implies it covers them. It doesn't.</p><p>The draft is a simulated AI: a fixed template filled with this page's numbers. No model is called.</p><p>Compliance drafts. The General Counsel approves, because it's a statement about our audit. The drafter can't approve their own draft. Sales sends it only after approval.</p>`],
    scope: () => ["Why the CISO approves scope", `<p>Adding a unit to scope commits audit fees, and it means the auditor tests areas that fail today: Ledgerly has ${E.PER_UNIT.LEDG.failing} failing areas.</p><p>That's a risk decision, so the CISO makes it. The compliance lead requests it and can't approve their own request.</p><p>ISO 27001 is narrower still: Customer Portal, Data and Analytics, and Ledgerly sit outside the certificate, $${f1(SUM.arr_outside_iso)}M of ARR.</p>`],
  };
  function why(k) {
    let t, h;
    if (k.startsWith("u:")) { const id = k.slice(2), pu = E.PER_UNIT[id]; t = USHORT[id] + " readiness"; h = tbl(["Area", "Passed", "Result", "Run by"], D.areas.map((a) => { const c = E.cell(id, a.id); return [a.name, c.passed + " of " + c.tests, f1(c.pct) + "%", c.source === id ? "Own" : "Corporate IT"]; })) + `<p>Readiness = all tests passed ÷ all tests: ${pu.passed} ÷ ${pu.tests} = ${f1(pu.readiness)}%. ${E.areaText(pu.below70)} below 70%.</p>`; }
    else [t, h] = WHY[k]();
    openDialog(t, h); log("Opened Why? " + t);
  }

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
  function renderView() { renderStrip(); ({ heat: renderHeat, units: renderUnits, act: renderAct })[S.view](); }
  function selectCell(k) { S.sel = k; const c = E.CELLS[k]; log("Opened " + USHORT[c.unit] + " · " + A(c.area).name); renderView(); }
  function setLens(l) { S.lens = l; log("Lens: " + { all: "all results", soc2: "SOC 2 scope", iso: "ISO 27001 scope" }[l]); renderView(); }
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
      const gv = el.closest("[data-goview]"); if (gv) { setView(gv.dataset.goview); return; }
      const ln = el.closest("[data-lens]"); if (ln) { setLens(ln.dataset.lens); return; }
      const cl = el.closest("[data-cell]"); if (cl) { selectCell(cl.dataset.cell); return; }
      if (el.closest("#btnDraft")) return draft();
      if (el.closest("#btnApprove")) return approveLetter();
      if (el.closest("#btnSend")) return send();
      if (el.closest("#btnReq")) return requestScope();
      if (el.closest("#btnScopeOk")) return decideScope(true);
      if (el.closest("#btnScopeNo")) return decideScope(false);
    });
    document.addEventListener("keydown", (e) => {
      const el = e.target;
      if (e.key === "Escape") { closeAll(); return; }
      if ((e.key === "Enter" || e.key === " ") && el.matches && el.matches("[data-cell]")) { e.preventDefault(); el.dispatchEvent(new MouseEvent("click", { bubbles: true })); return; }
      if (/input|textarea|select/i.test(el.tagName)) return;
      if (e.key >= "1" && e.key <= "3") setView(VIEWS[+e.key - 1]);
      if (e.key === "p" || e.key === "P") togglePresenter();
    });
    document.addEventListener("mouseover", (e) => { const el = e.target.closest("[data-tip]"); if (el) showTipFor(el); });
    document.addEventListener("mouseout", (e) => { const el = e.target.closest("[data-tip]"); if (el && !el.contains(e.relatedTarget)) hideTip(); });
    document.addEventListener("focusin", (e) => { const el = e.target.closest("[data-tip]"); if (el) showTipFor(el); else hideTip(); });
    document.addEventListener("focusout", hideTip);
  }
  function togglePresenter() { document.body.classList.toggle("presenter"); log("Presenter mode " + (document.body.classList.contains("presenter") ? "on" : "off")); setTimeout(renderView, 60); }
  function reset() { const p = S.persona; S = fresh(); S.persona = p; $("persona").value = p; closeAll(); renderLog(); setView("heat"); log("Reset: statement, scope request, and log cleared"); toast("Reset"); }

  bind(); renderLog();
  const rc = renderChecks();
  setView("heat");
  log(`Opened Scope; ${rc.filter((x) => x.ok).length} of ${rc.length} checks pass`);
  window.BC08App = { state: () => S, setView, persona: (p) => { S.persona = p; $("persona").value = p; renderView(); }, cell: selectCell, lens: setLens, draft, approve: approveLetter, send, requestScope, decideScope, why, reset };
})();
