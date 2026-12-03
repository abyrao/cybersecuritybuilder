/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* JA-07 Disable Log · app. Every person, account, and number is fictional. The anomaly score is a simulated AI. */
(function () {
  "use strict";
  const E = window.JA07Engine.build(window.JA07);
  const D = E.D, SUM = E.SUM, { pl, dur } = window.JA07Engine;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const now = () => new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const PERSONAS = [{ id: "iam", label: "IAM lead · Chris Yoon" }, { id: "ciso", label: "CISO · Dev Mehta" }, { id: "audit", label: "Internal audit · Nadia Cole" }, { id: "hr", label: "HR partner · Jordan Ellis" }];
  const pLabel = (id) => PERSONAS.find((p) => p.id === id).label;
  const pName = (id) => pLabel(id).split(" · ")[1];
  const VIEWS = ["log", "rules", "review"];
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const fmt = (s) => { const [d, t] = s.split(" "), [, m, dd] = d.split("-"); return MON[+m - 1] + " " + +dd + " " + t; };
  const FILTERS = [{ id: "all", label: "All", f: () => true }, { id: "nowhy", label: "No why", f: (a) => !E.hasWhy(a) }, { id: "rev", label: "Reversed", f: (a) => a.outcome === "reversed" }, { id: "se", label: "Service and exec", f: (a) => a.kind === "Service" || a.kind === "Executive" }];
  const A = D.actions, R = E.RULE;
  const hm = (m) => Math.floor(m / 60) + "h " + (m % 60) + "m";
  const sftp = A.find((a) => a.account === "PAY-SFTP-01");

  // ------------------------------------------------------------------ state
  const fresh = () => ({ view: "log", persona: "iam", filter: "all", sel: sftp.id, reviews: {}, change: null, log: [] });
  let S = fresh();
  function log(what, kind) { S.log.unshift({ t: now(), who: pLabel(S.persona), what, kind: kind || "" }); renderLog(); }
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }
  const left = () => E.queue().filter((id) => !S.reviews[id]).length;
  const changeState = () => (S.change ? { requested: "Requested", approved: "Approved", rejected: "Rejected" }[S.change.state] : "Not requested");

  // ------------------------------------------------------------------ strip
  function renderStrip() {
    $("strip").innerHTML = [
      `<div class="st" data-tip="${esc("Every account the bot disabled in " + D.period + ": " + SUM.first_id + " to " + SUM.last_id + ". Each one records what and when.")}"><span class="v">${SUM.actions}</span><span class="l">Disablements</span><span class="s">${D.period}, 4 rules</span></div>`,
      `<div class="st teal" data-tip="${esc(SUM.with_why + " of " + SUM.actions + " actions record the evidence and the signals that met the rule. A person can check them.")}"><span class="v">${SUM.with_why_pct}%</span><span class="l">Record a why</span><span class="s">${SUM.with_why} of ${SUM.actions}</span></div>`,
      `<div class="st gold" data-tip="All 9 came from the anomaly rule (a simulated AI). It logged a score, not the signals behind it.">` + `<span class="v">${SUM.no_why}</span><span class="l">No why recorded</span><span class="s">all from the anomaly rule</span></div>`,
      `<div class="st coral" data-tip="${esc(SUM.reversed + " disablements were undone as wrong. " + SUM.reversed_no_why + " of them had no why recorded.")}"><span class="v">${SUM.reversed}</span><span class="l">Reversed as wrong</span><span class="s">${SUM.reversed_no_why} had no why</span></div>`,
      `<div class="st coral" data-tip="${esc("Time people and systems were locked out before a reversal: " + dur(SUM.disrupted_min) + ". " + dur(SUM.disrupted_min_no_why) + " of it came from actions with no why.")}"><span class="v">${hm(SUM.disrupted_min)}</span><span class="l">Lost to errors</span><span class="s">${hm(SUM.disrupted_min_no_why)} no why</span></div>`,
      `<div class="st plum" data-tip="${esc("Review queue: no-why actions that still stand and haven't been reviewed. Rule change: " + changeState().toLowerCase() + ".")}"><span class="v">${left()}</span><span class="l">Left to review</span><span class="s">rule change ${changeState().toLowerCase()}</span></div>`,
    ].join("");
  }

  // ------------------------------------------------------------------ log
  function whyChips(a) { const w = E.hasWhy(a); return `<span class="www"><i>what</i><i>when</i><i class="${w ? "" : "miss"}">${w ? "why" : "no why"}</i></span>`; }
  function outcome(a) { const rv = S.reviews[a.id]; if (a.outcome === "reversed") return `<span class="out rev">Reversed · ${dur(a.restore_min)}</span>`; if (rv) return `<span class="out ${rv.decision === "reversed" ? "rev" : ""}">${rv.decision === "reversed" ? "Reversed on review" : "Upheld on review"}</span>`; return `<span class="out stands">Stands</span>`; }
  function renderLogView() {
    const F = FILTERS.find((f) => f.id === S.filter), rows = A.filter(F.f);
    $("filters").innerHTML = FILTERS.map((f) => `<button data-filter="${f.id}" class="${f.id === S.filter ? "on" : ""}">${f.label} <span class="mono">${A.filter(f.f).length}</span></button>`).join("");
    $("logSub").textContent = `${D.bot}, ${D.period}: ${pl(rows.length, "action", "actions")} shown. Click a row for what, when, and why.`;
    const cols = `<colgroup><col style="width:82px"><col style="width:112px"><col><col class="col-dept" style="width:148px"><col class="col-trig" style="width:140px"><col style="width:102px"><col style="width:162px"><col style="width:150px"></colgroup>`;
    $("tblHead").innerHTML = `<table class="log-t">${cols}<thead><tr><th>ID</th><th>When</th><th>Account</th><th class="col-dept">Department</th><th class="col-trig">Rule</th><th>Decided by</th><th>Recorded</th><th>Outcome</th></tr></thead></table>`;
    $("tbl").innerHTML = `<table class="log-t">${cols}<tbody>
      ${rows.map((a) => `<tr class="r ${a.id === S.sel ? "on" : ""}" data-act="${a.id}" tabindex="0"><td class="mono">${a.id}</td><td class="mono">${fmt(a.acted_at)}</td><td>${esc(a.account)} <span class="kind">${esc(a.kind)}</span></td><td class="col-dept">${esc(a.dept)}</td><td class="col-trig">${esc(R[a.rule].short)}</td><td>${R[a.rule].decider === "rule" ? "Rule" : '<span class="sim-tag" data-tip="Simulated AI: a scripted score. No model is called.">sim. AI</span>'}</td><td>${whyChips(a)}</td><td>${outcome(a)}</td></tr>`).join("")}</tbody></table>`;
    const on = $("tbl").querySelector("tr.on"); if (on) { const w = $("tbl"), top = on.offsetTop; if (top < w.scrollTop || on.offsetTop + on.offsetHeight > w.scrollTop + w.clientHeight) w.scrollTop = Math.max(0, top - w.clientHeight / 3); }
    renderDetail();
  }
  function renderDetail() {
    const a = E.ACT[S.sel], r = R[a.rule], w = E.hasWhy(a), rv = S.reviews[a.id];
    $("detail").innerHTML = `<div class="card-h"><span class="mono">${a.id}</span><span class="sub">${esc(r.name)}</span><div class="spacer"></div><button class="why" data-why="act">Why?</button></div>
      <div class="det"><div><div class="acct">${esc(a.account)}</div><div style="display:flex;gap:5px;margin-top:4px"><span class="chip">${esc(a.kind)}</span><span class="chip">${esc(a.dept)}</span></div></div>
      <div class="sec"><h4>What</h4><p>${esc(r.action)}.</p><p class="note">Decided by ${r.decider === "rule" ? "a fixed rule" : 'a <span class="sim-tag">simulated AI</span> score'}, with no person in the loop.</p></div>
      <div class="sec"><h4>When</h4><p><span class="mono">${fmt(a.trigger_at)}</span> trigger · <span class="mono">${fmt(a.acted_at)}</span> disabled</p><p class="note">${dur(a.latency_min)} from trigger to action.</p></div>
      <div class="sec ${w ? "" : "miss"}"><h4>Why ${w ? "" : "· not recorded"}</h4><p class="note">Rule: ${esc(r.condition)}.</p><ul>${a.evidence.map((e) => `<li>${esc(e)}</li>`).join("")}${a.signals.map((e) => `<li>${esc(e)}</li>`).join("")}</ul>${w ? "" : `<p>The score was logged, but not the signals behind it. Nobody can check why this account crossed 0.85.</p>`}</div>
      ${a.outcome === "reversed" ? `<div class="sec rev"><h4>Reversed after ${dur(a.restore_min)}</h4><p>${esc(a.reason)}</p><p class="note">${esc(a.impact)}. Restored by ${esc(pName(a.reversed_by))}.</p></div>` : rv ? `<div class="sec"><h4>Reviewed</h4><p>${rv.decision === "reversed" ? "Reversed" : "Upheld"} by ${esc(pName(rv.by))}.</p></div>` : !w ? `<div class="sec"><h4>Outcome</h4><p>Still disabled. Not confirmed, just not challenged.</p><div><button class="btn sm" data-goview="review">Review it</button></div></div>` : `<div class="sec"><h4>Outcome</h4><p>Still disabled. The record shows why.</p></div>`}
      </div>`;
  }

  // ------------------------------------------------------------------ rules
  function renderRules() {
    $("rules").innerHTML = D.rules.map((r) => { const p = E.PER_RULE[r.id], ai = r.decider !== "rule";
      return `<div class="ru ${ai ? "ai" : ""}"><div class="nm">${esc(r.name)}${ai ? '<span class="sim-tag" data-tip="A scripted score that stands in for a sign-in behavior model.">simulated AI</span>' : ""}</div><div class="src">${esc(r.source)}</div>
        <div class="nums"><div><div class="v">${p.count}</div><div class="k">Actions</div></div><div data-tip="Median minutes from trigger to disablement."><div class="v">${p.median_latency_min}</div><div class="k">Median min</div></div><div data-tip="${esc(p.reversed + " of " + p.count + " reversed as wrong.")}"><div class="v" style="color:${p.reversed ? "var(--coral-ink)" : "var(--teal-ink)"}">${p.wrong_pct}%</div><div class="k">Wrong</div></div></div>
        <div class="bar" data-tip="${esc(p.with_why + " of " + p.count + " record a why.")}"><i style="width:${(100 * p.with_why) / p.count}%"></i></div>
        <div class="ft"><span>${p.with_why} of ${p.count} record a why</span><button class="why" data-why="rule:${r.id}">Why?</button></div></div>`; }).join("");
    timeline();
    $("finding").innerHTML = `<div class="k">The finding</div><h2>Fastest rule, least explained, most often wrong.</h2>
      <p>The anomaly rule acts in a median of 1 minute. It recorded a why on <b>1 of its 10</b> actions, because it logged a score and not the signals behind it.</p>
      <div class="cmp"><div class="bad"><div class="v">${SUM.wrong_pct_no_why}%</div><div class="l">wrong · no why · 4 of 9</div></div><div class="good"><div class="v">${SUM.wrong_pct_explained}%</div><div class="l">wrong · why · 1 of 37</div></div></div>
      <p>It disabled <b>${SUM.svc_exec} service and executive accounts</b>, and all ${SUM.svc_exec} were reversed. PAY-SFTP-01 was down ${dur(sftp.restore_min)}: payroll files to PayCadence missed two runs.</p>
      <p>5 of its no-why actions still stand. Standing isn't the same as confirmed.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" data-goview="review">Review the 5</button><button class="why" data-why="finding">Why?</button></div>`;
  }
  function timeline() {
    const el = $("tl"), W = Math.max(300, el.clientWidth), H = Math.max(120, el.clientHeight);
    const L = 130, Rr = 16, T = 10, B = 26, lane = (H - T - B) / D.rules.length, x = (d) => L + ((d - 1) / 29) * (W - L - Rr);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Disablements by day and rule">`;
    [1, 8, 15, 22, 29].forEach((d) => { s += `<line class="ax" x1="${x(d)}" x2="${x(d)}" y1="${T}" y2="${H - B}" stroke-dasharray="2 4"/><text x="${x(d)}" y="${H - 8}" text-anchor="middle">Nov ${d}</text>`; });
    D.rules.forEach((r, i) => {
      const cy = T + lane * (i + 0.5);
      s += `<text x="0" y="${cy + 4}">${esc(r.short)}</text><line class="ax" x1="${L}" x2="${W - Rr}" y1="${cy}" y2="${cy}"/>`;
      const used = {};
      A.filter((a) => a.rule === r.id).forEach((a) => {
        const d = +a.acted_at.slice(8, 10) + (+a.acted_at.slice(11, 13)) / 24, k = Math.round(d), off = (used[k] = (used[k] || 0) + 1) - 1;
        const w = E.hasWhy(a), cx = x(d), yy = cy + (off ? (off % 2 ? -1 : 1) * Math.min(lane / 3, 10) : 0);
        s += `<circle cx="${cx}" cy="${yy}" r="6.5" fill="${w ? "#34D399" : "#FBBF24"}" stroke="${a.outcome === "reversed" ? "#F87171" : "#0B0F1A"}" stroke-width="${a.outcome === "reversed" ? 3 : 1.5}" data-act="${a.id}" tabindex="0" role="button" style="cursor:pointer" aria-label="${esc(a.id + " " + a.account)}" data-tip="${esc(a.id + " · " + a.account + " · " + fmt(a.acted_at) + (w ? " · why recorded" : " · no why") + (a.outcome === "reversed" ? " · reversed after " + dur(a.restore_min) : ""))}"/>`;
      });
    });
    el.innerHTML = s + "</svg>";
  }

  // ------------------------------------------------------------------ review
  function renderReview() {
    const ids = A.filter((a) => !E.hasWhy(a)).map((a) => a.id);
    $("queue").innerHTML = `<div class="card-h"><span>Actions with no why</span><span class="sub">${left()} left to review · ${SUM.reversed_no_why} already reversed</span><div class="spacer"></div><button class="why" data-why="queue">Why?</button></div>
      <div class="ab">${ids.map((id) => { const a = E.ACT[id], rv = S.reviews[id], done = a.outcome === "reversed" || rv;
        return `<div class="q ${done ? "done" : ""}"><div class="t">${esc(a.account)} <span class="kind">${esc(a.kind)} · ${esc(a.dept)}</span></div><div class="s"><span class="mono">${id}</span> · ${fmt(a.acted_at)} · ${esc(a.evidence[0])}</div>
          <div class="b">${a.outcome === "reversed" ? `<span class="state no">Reversed · ${dur(a.restore_min)}</span>` : rv ? `<span class="state ${rv.decision === "upheld" ? "ok" : "no"}">${rv.decision === "upheld" ? "Upheld" : "Reversed"} · ${esc(pName(rv.by))}</span>` : `<button class="btn sm" data-review="${id}" data-dec="upheld">Uphold</button><button class="btn sm" data-review="${id}" data-dec="reversed">Reverse</button>`}</div></div>`; }).join("")}
        <div class="msg" id="qMsg"></div><p class="note">Uphold means IAM checked with the account owner's manager and the disablement was right. The reviewer's name goes on the record.</p></div>`;
    const c = S.change, cs = c ? c.state : null;
    $("change").innerHTML = `<div class="card-h"><span>Change what the bot may do</span><div class="spacer"></div><button class="why" data-why="change">Why?</button></div>
      <div class="ab"><div class="chg"><ol><li>The anomaly rule must log the signals behind every score, or it can't disable.</li><li>Service and executive accounts: the bot flags, a person disables (JA-08).</li><li>Every reversal records who, when, and why.</li></ol></div>
        <p class="note">${c ? `Requested by ${esc(pName(c.by))}${c.approver ? " · " + cs + " by " + esc(pName(c.approver)) : ""}.` : "IAM requests. The CISO approves."}</p></div>
      <div class="af"><button class="btn" id="btnReq" ${c ? "disabled" : ""}>Request</button><button class="btn" id="btnOk" ${cs !== "requested" ? "disabled" : ""}>Approve</button><button class="btn" id="btnNo" ${cs !== "requested" ? "disabled" : ""}>Reject</button><span class="state ${cs === "approved" ? "ok" : cs === "rejected" ? "no" : c ? "wait" : ""}">${changeState()}</span><div class="msg" id="chgMsg"></div></div>`;
    $("export").innerHTML = `<div class="card-h"><span>Export for audit</span></div><div class="ab"><p>All ${SUM.actions} actions as CSV: what, when, evidence, signals, a <span class="mono">why_recorded</span> column, and the outcome.</p></div><div class="af"><button class="btn primary" id="btnCsv">Download CSV</button><span class="note">Any role can export.</span></div>`;
  }
  function review(id, dec) {
    const why = E.canReview(S, id, S.persona);
    if (why) { if ($("qMsg")) $("qMsg").textContent = why; toast(why); log("Blocked: review " + id + ". " + why, "block"); return; }
    S.reviews[id] = { decision: dec, by: S.persona };
    log((dec === "upheld" ? "Upheld " : "Reversed ") + id + " (" + E.ACT[id].account + ") after review", dec === "upheld" ? "approve" : "block"); toast(id + (dec === "upheld" ? " upheld" : " reversed")); renderView();
  }
  function requestChange() {
    const why = E.canRequestChange(S, S.persona);
    if (why) { if ($("chgMsg")) $("chgMsg").textContent = why; toast(why); log("Blocked: request rule change. " + why, "block"); return; }
    S.change = { state: "requested", by: S.persona }; log("Requested a change to what the bot may do", "req"); toast("Requested. The CISO approves."); renderView();
  }
  function decideChange(ok) {
    const why = E.canDecideChange(S, S.persona);
    if (why) { if ($("chgMsg")) $("chgMsg").textContent = why; toast(why); log("Blocked: " + (ok ? "approve" : "reject") + " rule change. " + why, "block"); return; }
    S.change.state = ok ? "approved" : "rejected"; S.change.approver = S.persona;
    log((ok ? "Approved" : "Rejected") + " the rule change", ok ? "approve" : "block"); toast(ok ? "Rule change approved" : "Rule change rejected"); renderView();
  }
  function exportCsv() {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([E.csv()], { type: "text/csv" })); a.download = "gatekeeper-disablements-2026-11.csv";
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    log("Exported " + SUM.actions + " actions as CSV");
  }

  // ------------------------------------------------------------------ Why?
  const tbl = (head, rows) => `<table><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td class="${i ? "n" : ""}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const WHY = {
    act: () => { const a = E.ACT[S.sel], w = E.hasWhy(a); return [a.id + " · " + a.account, `<p>An action records its why when it keeps both the <b>evidence</b> (what the bot looked at) and the <b>signals</b> (what met the rule). With both, a person can check the decision afterward.</p><p>This one ${w ? "has both." : "has evidence (a score of " + esc(a.evidence[0].split(" ").pop()) + ") but no signals. The rule fired, and the record can't say why."}</p><p>Latency: trigger ${fmt(a.trigger_at)}, disabled ${fmt(a.acted_at)}, ${dur(a.latency_min)}.</p>`]; },
    finding: () => ["Wrong with and without a why", tbl(["", "Actions", "Reversed", "Wrong"], [["No why recorded", SUM.no_why, SUM.reversed_no_why, SUM.wrong_pct_no_why + "%"], ["Why recorded", SUM.with_why, SUM.reversed - SUM.reversed_no_why, SUM.wrong_pct_explained + "%"]]) + `<p>Wrong = reversed ÷ actions, rounded half-up to one decimal. Time locked out is the minutes from disablement to restore, summed over reversals: ${dur(SUM.disrupted_min)} in all, ${dur(SUM.disrupted_min_no_why)} from actions with no why.</p><p>The one wrong action with a why (Priya Nair, inactive 90 days) was easy to fix because the record showed the rule didn't know about parental leave.</p>`],
    queue: () => ["Why these need a person", `<p>An action with no why can't be audited. If it still stands, nobody has said it was right; nobody has challenged it either.</p><p>The IAM lead reviews each one and puts a name on the decision. Internal audit, HR, and the CISO can read but not review.</p>`],
    change: () => ["Why the CISO approves", `<p>The change limits what an automated system may do on its own. That's a risk decision, so the CISO makes it. IAM requests and can't approve its own request.</p><p>Point 2 is the human approval step in JA-08: all ${SUM.svc_exec} service and executive disablements this month were wrong.</p>`],
  };
  function why(k) {
    let t, h;
    if (k.startsWith("rule:")) { const r = R[k.slice(5)], p = E.PER_RULE[r.id], xs = A.filter((a) => a.rule === r.id).map((a) => a.latency_min).sort((x, y) => x - y);
      t = r.name; h = `<p><b>Condition:</b> ${esc(r.condition)}. <b>Source:</b> ${esc(r.source)}.</p>${tbl(["Measure", "Value"], [["Actions", p.count], ["Record a why", p.with_why + " of " + p.count], ["Reversed", p.reversed], ["Wrong", p.wrong_pct + "%"], ["Median minutes to act", p.median_latency_min]])}<p>Minutes to act, sorted: ${xs.join(", ")}. The median is the middle value, or the average of the two middle values.</p>`; }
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
  function renderView() { renderStrip(); ({ log: renderLogView, rules: renderRules, review: renderReview })[S.view](); }
  function select(id) { S.sel = id; const F = FILTERS.find((f) => f.id === S.filter); if (!F.f(E.ACT[id])) S.filter = "all"; log("Opened " + id + " (" + E.ACT[id].account + ")"); setView("log"); }
  function setFilter(f) { S.filter = f; const F = FILTERS.find((x) => x.id === f), first = A.find(F.f); if (!F.f(E.ACT[S.sel]) && first) S.sel = first.id; log("Filter: " + F.label.toLowerCase()); renderView(); }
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
      const fl = el.closest("[data-filter]"); if (fl) { setFilter(fl.dataset.filter); return; }
      const rv = el.closest("[data-review]"); if (rv) { review(rv.dataset.review, rv.dataset.dec); return; }
      const ac = el.closest("[data-act]"); if (ac) { select(ac.dataset.act); return; }
      if (el.closest("#btnReq")) return requestChange();
      if (el.closest("#btnOk")) return decideChange(true);
      if (el.closest("#btnNo")) return decideChange(false);
      if (el.closest("#btnCsv")) return exportCsv();
    });
    document.addEventListener("keydown", (e) => {
      const el = e.target;
      if (e.key === "Escape") { closeAll(); return; }
      if ((e.key === "Enter" || e.key === " ") && el.matches && el.matches("[data-act]")) { e.preventDefault(); select(el.getAttribute("data-act")); return; }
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
  function reset() { const p = S.persona; S = fresh(); S.persona = p; $("persona").value = p; closeAll(); renderLog(); setView("log"); log("Reset: reviews, rule change, and activity cleared"); toast("Reset"); }

  bind(); renderLog();
  const rc = renderChecks();
  setView("log");
  log(`Opened Disable Log; ${rc.filter((x) => x.ok).length} of ${rc.length} checks pass`);
  window.JA07App = { state: () => S, setView, persona: (p) => { S.persona = p; $("persona").value = p; renderView(); }, select, filter: setFilter, review, requestChange, decideChange, why, reset, csv: () => E.csv() };
})();
