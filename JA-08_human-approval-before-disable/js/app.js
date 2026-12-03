/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* JA-08 Hold · app. Every person, account, and number is fictional. Context summaries are written by a simulated AI. */
(function () {
  "use strict";
  const E = window.JA08Engine.build(window.JA08);
  const D = E.D, SUM = E.SUM, pl = window.JA08Engine.pl;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const now = () => new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const PERSONAS = [{ id: "owner", label: "Infrastructure lead · Marcus Lee" }, { id: "iam", label: "IAM lead · Chris Yoon" }, { id: "ciso", label: "CISO · Dev Mehta" }, { id: "ceo", label: "CEO · Morgan Hale" }];
  const pLabel = (id) => PERSONAS.find((p) => p.id === id).label;
  const pName = (id) => E.PNAME[id];
  const VIEWS = ["queue", "replay", "list"];
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const fmt = (s) => { const [d, t] = s.split(" "), [, m, dd] = d.split("-"); return MON[+m - 1] + " " + +dd + " " + t; };
  const hm = (m) => Math.floor(m / 60) + "h " + (m % 60) + "m";
  const OWNERS = ["Marcus Lee", "Daniel Cho", "Kenji Mori", "Felix Wagner", "Ruth Adler", "Leo Grant", "Ivy Chen", "Hugo Lam", "Owen Price", "Jordan Ellis"];
  const RFIL = [{ id: "all", label: "All", f: () => true }, { id: "hold", label: "Held", f: (r) => r.policy === "hold" }, { id: "rev", label: "Reversed", f: (r) => r.outcome === "reversed" }];

  // ------------------------------------------------------------------ state
  const fresh = () => ({ view: "queue", persona: "owner", sel: "H-01", decided: {}, owners: {}, rf: "all", log: [] });
  let S = fresh();
  function log(what, kind) { S.log.unshift({ t: now(), who: pLabel(S.persona), what, kind: kind || "" }); renderLog(); }
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }
  const decidedN = () => Object.keys(S.decided).length;
  const rightN = () => Object.entries(S.decided).filter(([id, d]) => (d.decision === "disable") === (E.QBY[id].truth === "compromise")).length;
  const ownerless = () => D.services.filter((s) => !s.owner && !S.owners[s.account]).length;

  // ------------------------------------------------------------------ strip
  function renderStrip() {
    const open = E.Q.filter((q) => !S.decided[q.id]);
    $("strip").innerHTML = [
      `<div class="st plum" data-tip="Requests the bot has contained and is holding for a person right now."><span class="v">${open.length}</span><span class="l">Waiting on a person</span><span class="s">${open.filter((q) => q.overdue).length} past the time limit</span></div>`,
      `<div class="st" data-tip="${esc(SUM.execs + " executives and " + SUM.services + " business-critical service accounts. The bot can't disable these on its own.")}"><span class="v">${SUM.protected}</span><span class="l">Protected accounts</span><span class="s">${SUM.execs} people, ${SUM.services} services</span></div>`,
      `<div class="st gold" data-tip="Service accounts with no owner of record. Holds for these go to the IAM lead, who doesn't know the system."><span class="v">${ownerless()}</span><span class="l">Services, no owner</span><span class="s">go to the IAM lead</span></div>`,
      `<div class="st coral" data-tip="In November the bot disabled 3 protected accounts on its own. All 3 were wrong and reversed."><span class="v">${SUM.nov_held_reversed} of ${SUM.nov_held}</span><span class="l">Nov holds: wrong</span><span class="s">${SUM.nov_held_true} real threats</span></div>`,
      `<div class="st teal" data-tip="${esc("Lockout time from those 3 reversals, which a hold would have prevented: " + E.minText(SUM.nov_min_avoided) + ".")}"><span class="v">${hm(SUM.nov_min_avoided)}</span><span class="l">Lockout saved</span><span class="s">of ${hm(SUM.nov_min_avoided + SUM.nov_min_remaining)}</span></div>`,
      `<div class="st" data-tip="Decisions made in this session, and how many matched what the investigation later found."><span class="v">${decidedN()} of ${SUM.queue}</span><span class="l">Decided</span><span class="s">${rightN()} held up</span></div>`,
    ].join("");
  }

  // ------------------------------------------------------------------ queue
  function timer(q) { return `<span class="timer ${q.overdue ? "late" : ""}" data-tip="${esc("Flagged " + E.minText(q.flagged_min_ago) + " ago. Limit for " + (q.rule === "R3" ? "a leaked credential" : "an anomaly") + ": " + q.sla_min + " min.")}">${q.overdue ? E.minText(q.flagged_min_ago) + " · over " + q.sla_min : q.flagged_min_ago + " of " + q.sla_min + " min"}</span>`; }
  function verdict(q) { const d = S.decided[q.id]; return d ? `<span class="verd ${d.decision === "disable" ? "dis" : "keep"}">${d.decision === "disable" ? "Disabled" : "Kept enabled"}</span>` : timer(q); }
  function renderQueue() {
    $("qSub").textContent = `${E.reqText(E.Q.filter((q) => !S.decided[q.id]).length).toLowerCase()} open`;
    $("qList").innerHTML = E.Q.map((q) => `<div class="qcard ${q.id === S.sel ? "on" : ""}" data-q="${q.id}" tabindex="0"><div class="t">${esc(q.account)} <span class="kind">${q.kind === "Service" ? "Service" : "Executive"} · ${esc(q.title)}</span></div>${verdict(q)}<div class="s">${esc(q.signal)}</div><div class="s route">Decides: <span class="who ${q.approver === pName(S.persona) ? "me" : ""}">${esc(q.approver)}</span>${q.overdue && q.escalation ? `<span class="arr">→ over time:</span> <span class="who ${q.escalation === pName(S.persona) ? "me" : ""}">${esc(q.escalation)}</span>` : ""}${q.kind === "Service" && !q.owner ? '<span class="left-tag" style="color:var(--gold-ink);border-color:var(--gold)">no owner</span>' : ""}</div></div>`).join("");
    const q = E.QBY[S.sel], d = S.decided[q.id];
    $("qDet").innerHTML = `<div class="card-h"><span class="mono">${q.id}</span><span class="sub">${q.rule === "R3" ? "Leaked credential" : "Anomaly score"}</span><div class="spacer"></div><button class="why" data-why="q">Why?</button></div>
      <div class="det"><div><div class="acct">${esc(q.account)}</div><div style="display:flex;gap:5px;margin-top:4px;flex-wrap:wrap"><span class="chip">${q.kind}</span><span class="chip">${esc(q.title)}</span>${timer(q)}</div></div>
        <div class="sec"><h4>What the bot saw</h4><p>${esc(q.signal)}.</p></div>
        <div class="sec"><h4>Contained, not disabled</h4><p>${esc(q.contain)}.</p><p class="note">The bot does this on its own. Disabling waits for a person.</p></div>
        <div class="sec"><h4>Context <span class="sim-tag" data-tip="A fixed summary written for this demo from calendar, change, and ticket records. No model is called.">simulated AI</span></h4><p>${esc(q.context)}</p></div>
        <div class="sec"><h4>Who decides</h4><p class="route"><span class="who">${esc(q.approver)}</span><span class="note">${q.kind === "Service" ? (q.owner ? "service owner" : "IAM lead: no owner of record") : q.approver === "Morgan Hale" ? "CEO: it's the CISO's own account" : "CISO"}</span>${q.escalation ? `<span class="arr">→</span><span class="who">${esc(q.escalation)}</span><span class="note">if over ${q.sla_min} min${q.overdue ? " (it is)" : ""}</span>` : ""}</p></div>
        ${d ? `<div class="sec ${(d.decision === "disable") === (q.truth === "compromise") ? "" : "rev"}"><h4>${d.decision === "disable" ? "Disabled" : "Kept enabled"} by ${esc(d.by)}</h4><p>Investigation later found: <b>${q.truth === "compromise" ? "a real compromise" : "legitimate activity"}</b>. ${(d.decision === "disable") === (q.truth === "compromise") ? "The decision held up." : "The decision didn't hold up."}</p></div>`
        : `<div class="sec"><h4>Decision</h4><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm" id="bDis">Disable</button><button class="btn sm" id="bKeep">Keep enabled</button></div><div class="msg" id="qMsg"></div></div>`}
      </div>`;
  }
  function decide(dec) {
    const q = E.QBY[S.sel], why = E.canDecide(q, S, S.persona);
    if (why) { if ($("qMsg")) $("qMsg").textContent = why; toast(why); log("Blocked: decide " + q.id + " (" + q.account + "). " + why, "block"); return; }
    S.decided[q.id] = { decision: dec, by: pName(S.persona) };
    const right = (dec === "disable") === (q.truth === "compromise");
    log((dec === "disable" ? "Disabled " : "Kept enabled ") + q.account + " (" + q.id + "); investigation: " + (q.truth === "compromise" ? "compromise" : "legitimate"), right ? "approve" : "block");
    toast((dec === "disable" ? "Disabled " : "Kept ") + q.account + (right ? " · held up" : " · didn't hold up"));
    renderView();
  }

  // ------------------------------------------------------------------ replay
  function renderReplay() {
    const F = RFIL.find((f) => f.id === S.rf), rows = E.R.filter(F.f);
    $("rpFilters").innerHTML = RFIL.map((f) => `<button data-rf="${f.id}" class="${f.id === S.rf ? "on" : ""}">${f.label} <span class="mono">${E.R.filter(f.f).length}</span></button>`).join("");
    const cols = `<colgroup><col style="width:84px"><col style="width:116px"><col><col class="col-rule" style="width:120px"><col style="width:150px"><col style="width:170px"></colgroup>`;
    $("rpHead").innerHTML = `<table class="log-t">${cols}<thead><tr><th>ID</th><th>When</th><th>Account</th><th class="col-rule">Kind</th><th>Under the hold rule</th><th>What happened</th></tr></thead></table>`;
    $("rpTbl").innerHTML = `<table class="log-t">${cols}<tbody>${rows.map((r) => `<tr class="${r.policy === "hold" ? "on" : ""}"><td class="mono">${r.id}</td><td class="mono">${fmt(r.acted_at)}</td><td>${esc(r.account)}</td><td class="col-rule">${esc(r.kind)}</td><td>${r.policy === "hold" ? '<span class="timer" data-tip="Held for a person: contained, then a person decides.">Held</span>' : '<span class="kind">Automatic</span>'}</td><td>${r.outcome === "reversed" ? `<span class="out rev">Reversed · ${E.minText(r.restore_min)}</span>` : '<span class="out stands">Stood</span>'}</td></tr>`).join("")}</tbody></table>`;
    $("finding").innerHTML = `<div class="k">The finding</div><h2>Every protected account the bot disabled in November was a mistake.</h2>
      <p>Under the hold rule, <b>${SUM.nov_held} of ${SUM.nov_actions}</b> actions would have waited for a person: PAY-SFTP-01, Carla Ortiz, and svc-build-runner. All ${SUM.nov_held} were reversed. A person with the change ticket or the travel calendar would have said no.</p>
      <div class="cmp"><div class="good"><div class="v">${E.minText(SUM.nov_min_avoided)}</div><div class="l">lockout avoided</div></div><div class="bad"><div class="v">${SUM.nov_held_true}</div><div class="l">real threats delayed</div></div></div>
      <p>The hold rule doesn't fix everything. ${SUM.nov_reversed_remaining} wrong disablements (${E.minText(SUM.nov_min_remaining)}) hit ordinary accounts; JA-07's rule on recording signals is the fix for those.</p>
      <p>The catch: ${SUM.services_no_owner} of ${SUM.services} protected service accounts have no owner, so their holds go to someone who doesn't know the system.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" data-goview="list">See the protected list</button><button class="why" data-why="replay">Why?</button></div>`;
  }

  // ------------------------------------------------------------------ protected list
  function renderList() {
    $("svcSub").textContent = `${SUM.services} accounts · ${ownerless()} with no owner`;
    $("svcGrid").innerHTML = D.services.map((s) => { const o = s.owner || S.owners[s.account];
      return `<div class="acc ${!s.owner ? (S.owners[s.account] ? "fixed" : "none") : ""}" data-tip="${esc(s.system + ". " + (o ? "Owner: " + o + "." : "No owner: holds go to the IAM lead."))}"><b>${esc(s.account)}</b><span>${o ? esc(o) : "No owner"}</span>${!o ? `<div style="display:flex;gap:4px;margin-top:4px"><select class="sel" id="ow-${s.account}" aria-label="Owner for ${esc(s.account)}">${OWNERS.map((n) => `<option>${esc(n)}</option>`).join("")}</select><button class="btn sm" data-assign="${s.account}">Set</button></div>` : ""}</div>`; }).join("");
    $("exGrid").innerHTML = D.execs.map((n) => `<div class="acc"><b style="font-family:var(--sans)">${esc(n)}</b><span data-tip="${esc(n === "Dev Mehta" ? "The CEO decides for this account." : "The CISO decides.")}">${esc(D.titles[n] || "VP or above")}${n === "Dev Mehta" ? " · CEO decides" : ""}</span></div>`).join("");
    $("rules").innerHTML = `<div class="card-h"><span>The hold rule</span><div class="spacer"></div><button class="why" data-why="rule">Why?</button></div>
      <div class="ab"><ol class="conds" style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:4px"><li>On a protected account, the bot contains (revokes sessions, steps up MFA, or blocks the source) and holds.</li><li>Service account: its owner decides; no owner, the IAM lead.</li><li>Executive: the CISO decides; the CEO for the CISO's own account.</li><li>Nobody decides on their own account. The bot never approves itself.</li><li>Over 15 min (leaked credential) or 60 min (anomaly), the next person can decide too.</li></ol><div class="msg" id="owMsg"></div></div>`;
  }
  function assign(acct) {
    const to = $("ow-" + acct) ? $("ow-" + acct).value : "";
    const why = E.canAssignOwner(S, S.persona, acct, to);
    if (why) { if ($("owMsg")) $("owMsg").textContent = why; toast(why); log("Blocked: assign owner for " + acct + ". " + why, "block"); return; }
    S.owners[acct] = to; log("Assigned " + to + " as owner of " + acct, "approve"); toast(acct + " now owned by " + to); renderView();
  }

  // ------------------------------------------------------------------ Why?
  const tbl = (head, rows) => `<table><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td class="${i ? "n" : ""}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const WHY = {
    q: () => { const q = E.QBY[S.sel]; return [q.id + " · routing", `<p>${esc(q.account)} is on the protected list (${q.kind === "Service" ? "business-critical service account" : "executive"}), so the bot contained it and held the disablement.</p><p>${q.kind === "Service" ? (q.owner ? "A service account's owner decides: " + esc(q.owner) + "." : "This service account has no owner of record, so the IAM lead decides. If it runs past the limit, the CISO can decide too.") : q.account === "Dev Mehta" ? "Executives go to the CISO. This is the CISO's own account, so the CEO decides." : "Executives go to the CISO. Past the limit, the CEO can decide too."}</p><p>Time limit: ${q.sla_min} minutes for ${q.rule === "R3" ? "a leaked credential" : "an anomaly"}. Flagged ${E.minText(q.flagged_min_ago)} ago: ${q.overdue ? "over the limit." : "within the limit."}</p>`]; },
    replay: () => ["How the replay works", tbl(["Held in replay", "Nov outcome", "Lockout"], E.held.map((r) => [r.account, r.outcome, E.minText(r.restore_min)])) + `<p>Each of JA-07's ${SUM.nov_actions} actions is checked against today's protected list. Held actions would have waited for a person; we assume the reversed ones would have been declined, since the reversal reasons (a change ticket, travel, a release) were on record at the time.</p><p>Lockout avoided: ${E.held.map((r) => r.restore_min).join(" + ")} = ${SUM.nov_min_avoided} minutes.</p>`],
    owners: () => ["Why owners matter", `<p>A hold is only as good as the person it pages. The owner knows whether a new subnet is a planned change or an attacker.</p><p>${SUM.services_no_owner} of ${SUM.services} protected service accounts have no owner of record, so their holds go to the IAM lead. Only the IAM lead assigns owners.</p>`],
    rule: () => ["Where the rule came from", `<p>JA-07's log showed the bot disabled 3 service and executive accounts in November, and all 3 were reversed. The CISO approved a rule change: for protected accounts, the bot flags and contains; a person disables.</p><p>Containment still happens in seconds, so a real attacker loses their sessions while the person decides.</p>`],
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
  function renderView() { renderStrip(); ({ queue: renderQueue, replay: renderReplay, list: renderList })[S.view](); }
  function select(id) { S.sel = id; log("Opened " + id + " (" + E.QBY[id].account + ")"); setView("queue"); }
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
      const rf = el.closest("[data-rf]"); if (rf) { S.rf = rf.dataset.rf; log("Replay filter: " + rf.dataset.rf); renderView(); return; }
      const as = el.closest("[data-assign]"); if (as) { assign(as.dataset.assign); return; }
      if (el.closest("select")) return;
      const q = el.closest("[data-q]"); if (q) { select(q.dataset.q); return; }
      if (el.closest("#bDis")) return decide("disable");
      if (el.closest("#bKeep")) return decide("keep");
    });
    document.addEventListener("keydown", (e) => {
      const el = e.target;
      if (e.key === "Escape") { closeAll(); return; }
      if ((e.key === "Enter" || e.key === " ") && el.matches && el.matches("[data-q]")) { e.preventDefault(); select(el.getAttribute("data-q")); return; }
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
  function reset() { const p = S.persona; S = fresh(); S.persona = p; $("persona").value = p; closeAll(); renderLog(); setView("queue"); log("Reset: decisions, owners, and log cleared"); toast("Reset"); }

  bind(); renderLog();
  const rc = renderChecks();
  setView("queue");
  log(`Opened Hold; ${rc.filter((x) => x.ok).length} of ${rc.length} checks pass`);
  window.JA08App = { state: () => S, setView, persona: (p) => { S.persona = p; $("persona").value = p; renderView(); }, select, decide, assign: (a, to) => { if (to && $("ow-" + a)) $("ow-" + a).value = to; assign(a); }, rf: (f) => { S.rf = f; renderView(); }, why, reset };
})();
