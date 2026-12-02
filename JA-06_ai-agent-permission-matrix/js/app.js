/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* JA-06 Least · app. All identities, people, and numbers are fictional. Changes are simulated: nothing is revoked for real. */
(function () {
  "use strict";
  const E = window.JA06Engine.build(window.JA06);
  const D = E.D;
  const { pl } = window.JA06Engine;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const now = () => new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const PERSONAS = [{ id: "iam", label: "IAM lead · Chris Yoon" }, { id: "fin", label: "Finance automation owner · Marisol Vega" }, { id: "plat", label: "Platform lead · Kenji Mori" }, { id: "ciso", label: "CISO · Dev Mehta" }];
  const pLabel = (id) => PERSONAS.find((p) => p.id === id).label;
  const pName = (id) => pLabel(id).split(" · ")[1];
  const LV = { read: "R", write: "W", approve: "A" };
  const ORDER = { read: 0, write: 1, approve: 2 };
  const VIOL = { P1: "an AI agent holding approve", P2: "write and approve on the same system", P3: "unused for 90 days or never used", P4: "no current owner", P5: "not declared at intake" };
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const usage = (g) => (g.last_used === null ? "never used" : g.used30 ? pl(g.used30, "action", "actions") + " in 30 days" : "last used " + g.last_used + " days ago");
  const fmtDate = (iso) => { const [y, m, d] = iso.split("-").map(Number); return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1] + " " + d + ", " + y; };

  const fresh = () => ({ view: "matrix", persona: "iam", mode: "now", sel: "AG1", plan: "AG1", st: { accepted: {}, exceptions: [], applied: {}, owners: {} }, log: [] });
  let S = fresh();
  function log(what, kind) { S.log.unshift({ t: now(), who: pLabel(S.persona), what, kind: kind || "" }); renderLog(); }
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }
  const exOf = (gid) => S.st.exceptions.find((x) => x.grant === gid);
  const removedNow = (g) => { const a = S.st.applied[g.identity]; return a && a.removed.includes(g.id); };
  const keptByEx = (g) => { const x = exOf(g.id); return x && x.state === "approved"; };
  const ownerOf = (i) => (S.st.owners[i.id] || {}).name || i.owner;

  function renderStrip() {
    const applied = Object.keys(S.st.applied).length, removed = Object.values(S.st.applied).reduce((t, a) => t + a.removed.length, 0);
    const agentApprove = E.G.filter((g) => g.level === "approve" && E.ID[g.identity].kind === "agent" && !removedNow(g)).length;
    $("strip").innerHTML = [
      `<div class="st" data-tip="Non-human identities: AI agents and service accounts."><span class="v">${E.SUM.identities}</span><span class="l">Identities</span><span class="s">${E.SUM.agents} agents, ${E.SUM.services} services</span></div>`,
      `<div class="st" data-tip="Read, write, or approve on one system. Each level counts separately."><span class="v">${E.SUM.grants - removed}</span><span class="l">Grants</span><span class="s">${removed ? removed + " removed today" : "across " + E.SUM.systems + " systems"}</span></div>`,
      `<div class="st ${agentApprove ? "bad" : "good"}" data-tip="Policy P1: AI agents never hold approve."><span class="v">${agentApprove}</span><span class="l">Agents that can approve</span><span class="s">${agentApprove ? "policy says 0" : "none left"}</span></div>`,
      `<div class="st bad" data-tip="Policy P2: identities that can write and approve on the same system."><span class="v">${E.SUM.policy.P2}</span><span class="l">Write and approve</span><span class="s">same system</span></div>`,
      `<div class="st" data-tip="Grants the plan removes: unused, undeclared, or breaking P1 or P2."><span class="v">${E.SUM.remove.length}</span><span class="l">To remove</span><span class="s">${E.SUM.keep_count} grants stay</span></div>`,
      `<div class="st ${applied ? "good" : ""}" data-tip="Plans applied by the IAM lead after the owner accepted."><span class="v">${applied}</span><span class="l">Plans applied</span><span class="s">of ${Object.values(E.SUM.per_identity).filter((x) => x.remove).length} with changes</span></div>`,
    ].join("");
  }

  // ------------------------------------------------------------------ matrix
  function badge(g) {
    let cls = g.level === "approve" ? "A" : "", tip = E.SYS[g.system].name + " · " + g.level + " · " + usage(g) + (g.declared ? "" : " · not in intake");
    if (removedNow(g)) { cls = "gone"; tip += " · removed"; }
    else if (keptByEx(g)) { cls = "kept"; tip += " · kept by exception until " + fmtDate(E.exceptionUntil); }
    else if (g.rec === "remove") { cls = S.mode === "after" ? "gone" : "flag"; tip += " · breaks " + g.flags.join(", "); }
    return `<b class="lv ${cls}" data-tip="${esc(tip)}">${LV[g.level]}</b>`;
  }
  function renderMatrix() {
    document.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("on", b.dataset.mode === S.mode));
    const head = `<tr><th>Identity</th>${D.systems.map((s) => `<th>${esc(s.name)}</th>`).join("")}<th>Grants</th></tr>`;
    const row = (i) => {
      const gs = E.grantsOf(i.id), status = E.ownerStatus(i), after = gs.filter((g) => !(g.rec === "remove" && !keptByEx(g))).length, now_ = gs.filter((g) => !removedNow(g)).length;
      return `<tr class="row ${S.sel === i.id ? "on" : ""}" data-sel="${i.id}" tabindex="0"><td class="nm"><span class="n">${esc(i.name)}</span><span class="o ${status !== "Active" ? "left" : ""}">${esc(ownerOf(i) || "No owner")}${status === "Left the company" ? " · left" : status === "On leave" ? " · on leave" : ""}</span></td>${D.systems.map((s) => `<td><span class="cell">${gs.filter((g) => g.system === s.id).sort((a, b) => ORDER[a.level] - ORDER[b.level]).map(badge).join("")}</span></td>`).join("")}<td class="cnt">${S.mode === "after" ? gs.length + " → " + after : now_}</td></tr>`;
    };
    $("mx").innerHTML = `<table>${head}<tr class="grp"><td colspan="11">AI agents</td></tr>${D.identities.filter((i) => i.kind === "agent").map(row).join("")}<tr class="grp"><td colspan="11">Service accounts</td></tr>${D.identities.filter((i) => i.kind === "service").map(row).join("")}</table>`;
    renderId();
  }
  function renderId() {
    const i = E.ID[S.sel], gs = E.grantsOf(i.id).sort((a, b) => a.system.localeCompare(b.system) || ORDER[a.level] - ORDER[b.level]), status = E.ownerStatus(i);
    const ap = gs.find((g) => g.level === "approve" && g.approved_value);
    $("idCard").innerHTML = `<div class="card-h"><span>${esc(i.name)}</span><span class="chip ${i.kind === "agent" ? "plum" : "blue"}">${i.kind === "agent" ? "Agent" : "Service"}</span><div class="spacer"></div><button class="why" data-whyid="${i.id}">Why?</button></div><div class="id-b">
      <div class="meta"><span class="k">Does</span><span>${esc(i.purpose)}</span><span class="k">Owner</span><span>${esc(ownerOf(i) || "None")}${status !== "Active" ? ` <span class="chip rust">${esc(status)}</span>` : ""}</span><span class="k">Grants</span><span>${E.grantText(gs.length)}, ${E.SUM.per_identity[i.id].remove} to remove</span></div>
      ${ap ? `<div class="callout"><b>${ap.used30} payments approved, $${ap.approved_value.toLocaleString("en-US")}, in 30 days.</b> The same agent enters the invoices. No person approved them, and approve was never in its intake.</div>` : ""}
      ${E.ownerIssue.includes(i.id) ? `<div class="callout"><b>${i.owner ? esc(i.owner) + " left the company." : "No owner on record."}</b> ${D.suggested_owner[i.id] ? "Suggested owner: " + esc(D.suggested_owner[i.id]) + ". The access stays; the CISO assigns the owner." : "Nobody can answer for this access, and it hasn't been used in over a year."}</div>` : ""}
      <ul class="gl">${gs.map((g) => `<li class="${g.rec === "remove" ? "rm" : ""}"><b class="lv ${g.level === "approve" ? "A" : ""} ${g.rec === "remove" ? "flag" : ""}">${LV[g.level]}</b><span class="t">${esc(E.SYS[g.system].name)} · ${g.level}</span><span class="fl">${g.flags.map((f) => `<span class="chip rust" data-tip="${esc(f + ": " + cap(VIOL[f]))}">${f}</span>`).join("")}</span><span class="u">${esc(usage(g))}${g.declared ? "" : " · not in intake"}${g.rec === "remove" ? (keptByEx(g) ? " · kept by exception" : " · remove") : ""}</span></li>`).join("")}</ul></div>`;
  }
  function whyId(iid) {
    const i = E.ID[iid], gs = E.grantsOf(iid).filter((g) => g.rec === "remove");
    openDialog("Why: " + i.name, gs.length ? `<p>The plan removes ${pl(gs.length, "grant", "grants")}:</p><ul style="margin:0;padding-left:18px">${gs.map((g) => `<li><b>${esc(E.SYS[g.system].name)} · ${g.level}</b>: ${esc(g.flags.map((f) => VIOL[f]).join("; "))} (${esc(usage(g))})</li>`).join("")}</ul><p class="note">Everything else was declared at intake, has been used, and fits the policy, so it stays.</p>` : `<p>Every grant was declared at intake, is used, and fits the five policy checks. Nothing changes.</p>`);
    log("Opened Why? for " + i.name);
  }

  // ------------------------------------------------------------------ policy
  function renderPolicy() {
    $("pols").innerHTML = D.policies.map((p) => {
      let items, n;
      if (p.id === "P2") { items = E.SUM.sod_identities.map((iid) => { const sys = [...new Set(E.G.filter((g) => g.identity === iid && g.flags.includes("P2")).map((g) => E.SYS[g.system].name))]; return [iid, E.ID[iid].name, sys.join(", ")]; }); n = items.length; }
      else if (p.id === "P4") { items = E.ownerIssue.map((iid) => [iid, E.ID[iid].name, E.ID[iid].owner ? E.ID[iid].owner + " left" : "no owner"]); n = items.length; }
      else { const gs = E.G.filter((g) => g.flags.includes(p.id)); items = gs.map((g) => [g.identity, E.ID[g.identity].name, E.SYS[g.system].name + " · " + g.level + " · " + usage(g)]); n = gs.length; }
      return `<div class="pol"><span class="id">${p.id}</span><span class="t">${esc(p.title)}</span><span class="d">${esc(p.text)}</span><span class="n">${n} <small>${p.id === "P2" || p.id === "P4" ? (n === 1 ? "identity" : "identities") : n === 1 ? "grant" : "grants"}</small></span><ul>${items.map((x) => `<li data-sel="${x[0]}" tabindex="0">${esc(x[1])}<small>${esc(x[2])}</small></li>`).join("")}</ul></div>`;
    }).join("");
  }

  // ------------------------------------------------------------------ right-size
  function idStatus(i) {
    const n = E.SUM.per_identity[i.id].remove;
    if (S.st.applied[i.id]) return `<span class="state ok">Applied</span>`;
    if (E.ownerIssue.includes(i.id) && !S.st.owners[i.id]) return `<span class="state no">Needs owner</span>`;
    if (!n) return `<span class="state">No changes</span>`;
    if (S.st.accepted[i.id]) return `<span class="state wait">Accepted</span>`;
    return `<span class="state no">${n} to remove</span>`;
  }
  function renderPlan() {
    const withChanges = D.identities.filter((i) => E.SUM.per_identity[i.id].remove || E.ownerIssue.includes(i.id));
    $("plSub").textContent = withChanges.length + " need action";
    $("ids").innerHTML = D.identities.map((i) => `<li class="${S.plan === i.id ? "on" : ""}" data-plan="${i.id}" tabindex="0"><span class="n">${esc(i.name)}</span><span class="o">${esc(ownerOf(i) || "No owner")}</span><span class="s">${idStatus(i)}</span></li>`).join("");
    const i = E.ID[S.plan], gs = E.grantsOf(i.id), rm = gs.filter((g) => g.rec === "remove"), st = S.st, applied = st.applied[i.id];
    const owner = E.ownerOk(i.id, st);
    const chg = rm.map((g) => { const x = exOf(g.id), done = applied && applied.removed.includes(g.id);
      return `<li class="${done ? "done" : x && x.state === "approved" ? "keep" : ""}"><b class="lv ${g.level === "approve" ? "A" : ""} ${done ? "gone" : "flag"}">${LV[g.level]}</b><span class="t">Remove ${esc(E.SYS[g.system].name)} · ${g.level}</span>${!applied && !x && g.used30 ? `<button class="btn sm gold" data-exc="${g.id}" data-tip="Ask the CISO to keep this for ${D.exception_days} days. Owner only.">Ask to keep</button>` : x ? `<span class="state ${x.state === "approved" ? "ok" : x.state === "rejected" ? "no" : "wait"}">${x.state === "open" ? "Exception waiting" : x.state === "approved" ? "Kept until " + fmtDate(E.exceptionUntil) : "Exception rejected"}</span>` : "<span></span>"}<span class="w">${esc(cap(g.flags.map((f) => VIOL[f]).join("; ")))} · ${esc(usage(g))}</span></li>`; }).join("");
    const ownerBlock = E.ownerIssue.includes(i.id) ? `<div class="callout"><b>${i.owner ? esc(i.owner) + " left the company." : "No owner on record."}</b> ${st.owners[i.id] ? "New owner: " + esc(st.owners[i.id].name) + ", assigned by " + esc(pName(st.owners[i.id].by)) + "." : D.suggested_owner[i.id] ? "Suggested: " + esc(D.suggested_owner[i.id]) + ". Its payroll access keeps working; it just needs someone to answer for it." : "Nobody to answer for it. The plan retires it."}</div>${!st.owners[i.id] ? `<div><button class="btn" data-owner="${i.id}">${D.suggested_owner[i.id] ? "Assign " + esc(D.suggested_owner[i.id]) : "Assign IAM lead (to retire it)"}</button></div>` : ""}` : "";
    $("plan").innerHTML = `<div class="card-h"><span>${esc(i.name)}</span><span class="chip ${i.kind === "agent" ? "plum" : "blue"}">${i.kind === "agent" ? "Agent" : "Service"}</span><div class="spacer"></div>${idStatus(i)}</div>
      <div class="pl-b"><p class="note">${esc(i.purpose)}. Owner: ${esc(ownerOf(i) || "none")}. ${E.grantText(gs.length)}; ${rm.length ? pl(rm.length, "grant goes", "grants go") + ", " + (gs.length - rm.length) + " stay." : "all stay."}</p>${ownerBlock}
      ${rm.length ? `<ul class="chg">${chg}</ul>` : `<p>Nothing to change: every grant was declared, is used, and fits the policy.</p>`}</div>
      <div class="pl-f"><span class="steps"><span class="stp ${st.accepted[i.id] ? "ok" : ""}">Owner accepted${st.accepted[i.id] ? ": " + esc(pName(st.accepted[i.id])) : ""}</span><span class="stp ${st.exceptions.filter((x) => E.GR[x.grant].identity === i.id).every((x) => x.state !== "open") ? "ok" : ""}">Exceptions decided</span><span class="stp ${applied ? "ok" : ""}">Applied${applied ? ": " + esc(pName(applied.who)) : ""}</span></span><div class="spacer"></div>${rm.length && !applied ? (st.accepted[i.id] ? "" : `<button class="btn" id="acceptBtn">Accept plan</button>`) + `<button class="btn primary" id="applyBtn">Apply</button>` : ""}<span class="msg" id="plMsg"></span></div>`;
    renderCiso();
    void owner;
  }
  function renderCiso() {
    const open = S.st.exceptions.filter((x) => x.state === "open"), needOwner = E.ownerIssue.filter((iid) => !S.st.owners[iid]);
    $("cisoSub").textContent = open.length + needOwner.length ? pl(open.length + needOwner.length, "decision", "decisions") + " waiting" : "nothing waiting";
    $("exc").innerHTML = S.st.exceptions.map((x) => { const g = E.GR[x.grant]; return `<li><span class="t">Keep ${esc(E.ID[g.identity].name)} · ${esc(E.SYS[g.system].name)} ${g.level}</span><span>${esc(x.reason)}</span><span class="by">Asked by ${esc(pLabel(x.by))} · would expire ${fmtDate(E.exceptionUntil)}</span>${x.state === "open" ? `<span class="ra"><button class="btn sm" data-xd="${x.id}" data-ok="0">Reject</button><button class="btn sm primary" data-xd="${x.id}" data-ok="1">Approve</button><span class="msg" id="xm-${x.id}"></span></span>` : `<span class="state ${x.state === "approved" ? "ok" : "no"}">${x.state === "approved" ? "Approved" : "Rejected"} by ${esc(pName(x.decidedBy))}</span>`}</li>`; }).join("") +
      needOwner.map((iid) => `<li><span class="t">Assign an owner: ${esc(E.ID[iid].name)}</span><span>${E.ID[iid].owner ? esc(E.ID[iid].owner) + " left the company." : "No owner on record."}</span><span class="ra"><button class="btn sm" data-owner="${iid}">${D.suggested_owner[iid] ? "Assign " + esc(D.suggested_owner[iid]) : "Assign IAM lead"}</button><span class="msg" id="om-${iid}"></span></span></li>`).join("") ||
      `<li><span class="note">Exceptions and owner assignments land here.</span></li>`;
  }
  const REASON = { PAY: "Month-end close: the team can't approve 600 invoices by hand this week.", PROD: "Releases ship several times a day; a manual approval would slow every deploy.", CODE: "Keeps small dependency updates moving." };
  function accept() { const why = E.canAccept(S.plan, S.st, S.persona); if (why) return block(why, "accept the plan for " + E.ID[S.plan].name); S.st.accepted[S.plan] = S.persona; log("Accepted the right-size plan for " + E.ID[S.plan].name, "approve"); toast("Plan accepted"); renderView(); }
  function askKeep(gid) { const why = E.canRequestException(gid, S.st, S.persona); if (why) return block(why, "request an exception"); const g = E.GR[gid]; S.st.exceptions.push({ id: "X-" + (S.st.exceptions.length + 1), grant: gid, by: S.persona, reason: REASON[g.system] || "Needed for current work.", state: "open" }); log("Asked to keep " + E.ID[g.identity].name + " · " + E.SYS[g.system].name + " " + g.level + " for " + D.exception_days + " days", "req"); toast("Sent to the CISO"); renderView(); }
  function decideX(id, ok) { const x = S.st.exceptions.find((e) => e.id === id), why = E.canDecideException(x, S.persona); if (why) { const m = $("xm-" + id); if (m) m.textContent = why; toast(why); log("Blocked: decide " + id + ". " + why, "block"); return; } x.state = ok ? "approved" : "rejected"; x.decidedBy = S.persona; const g = E.GR[x.grant]; log((ok ? "Approved" : "Rejected") + " exception " + id + ": " + E.ID[g.identity].name + " · " + E.SYS[g.system].name + " " + g.level, ok ? "approve" : "block"); renderView(); }
  function apply() { const why = E.canApply(S.plan, S.st, S.persona); if (why) return block(why, "apply the plan for " + E.ID[S.plan].name); const rm = E.removedOnApply(S.plan, S.st); S.st.applied[S.plan] = { who: S.persona, removed: rm }; log("Applied the plan for " + E.ID[S.plan].name + ": removed " + pl(rm.length, "grant", "grants") + " (simulated)", "approve"); toast("Removed " + pl(rm.length, "grant", "grants")); renderView(); }
  function assignOwner(iid) { const why = E.canAssignOwner(iid, S.persona); if (why) { const m = $("om-" + iid) || $("plMsg"); if (m) m.textContent = why; toast(why); log("Blocked: assign owner for " + E.ID[iid].name + ". " + why, "block"); return; } S.st.owners[iid] = { name: D.suggested_owner[iid] || "Chris Yoon", by: S.persona }; log("Assigned " + S.st.owners[iid].name + " as owner of " + E.ID[iid].name, "approve"); renderView(); }
  function block(why, what) { const m = $("plMsg"); if (m) m.textContent = why; toast(why); log("Blocked: " + what + ". " + why, "block"); }

  // ------------------------------------------------------------------ shared
  function openSheet(id) { document.querySelectorAll(".sheet.open").forEach((s) => s.classList.remove("open")); $(id).classList.add("open"); $(id).setAttribute("aria-hidden", "false"); }
  function openDialog(title, html) { $("dlgTitle").textContent = title; $("dlgBody").innerHTML = html; $("dlgWrap").classList.add("open"); $("dlgWrap").setAttribute("aria-hidden", "false"); }
  function closeAll() { document.querySelectorAll(".sheet.open").forEach((s) => { s.classList.remove("open"); s.setAttribute("aria-hidden", "true"); }); $("dlgWrap").classList.remove("open"); $("dlgWrap").setAttribute("aria-hidden", "true"); hideTip(); }
  function renderLog() { $("logCount").textContent = S.log.length; $("logList").innerHTML = S.log.map((l) => `<li class="${l.kind}"><div class="w">${l.t} · ${esc(l.who)}</div>${esc(l.what)}</li>`).join("") || '<li class="muted">Nothing yet.</li>'; }
  function renderChecks() { const r = E.checks(), ok = r.filter((c) => c.ok).length; $("checkCount").textContent = ok + "/" + r.length; $("checkCount").classList.toggle("bad", ok !== r.length); $("checksSub").textContent = ok + " of " + r.length + " pass"; $("checksList").innerHTML = r.map((c) => `<div class="ck"><span class="id">${c.id}</span><span class="nm">${esc(c.name)}</span><span class="res">${c.ok ? '<span class="pass">Pass</span>' : '<span class="fail">Fail</span>'}</span><span class="ex">Expected: ${esc(c.expect)}</span><span class="gt">Got: ${esc(c.got)}</span></div>`).join(""); return r; }
  const tip = $("tip");
  function showTipFor(el) { const t = el.getAttribute("data-tip"); if (!t) return; tip.textContent = t; tip.classList.add("show"); const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight; const x = Math.min(innerWidth - w - 8, Math.max(8, r.left + r.width / 2 - w / 2)); let y = r.bottom + 8; if (y + h > innerHeight - 40) y = r.top - h - 8; tip.style.left = x + "px"; tip.style.top = Math.max(8, y) + "px"; }
  function hideTip() { tip.classList.remove("show"); }
  const VIEWS = ["matrix", "policy", "plan"];
  function setView(v) { S.view = v; document.querySelectorAll(".tab").forEach((t) => { const on = t.dataset.view === v; t.classList.toggle("active", on); t.setAttribute("aria-selected", on); }); document.querySelectorAll(".view").forEach((s) => s.classList.toggle("active", s.id === "view-" + v)); hideTip(); renderView(); }
  function renderView() { renderStrip(); ({ matrix: renderMatrix, policy: renderPolicy, plan: renderPlan })[S.view](); }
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
      const md = el.closest("[data-mode]"); if (md) { S.mode = md.dataset.mode; log("Showing " + (S.mode === "now" ? "today's grants" : "grants after right-sizing")); renderView(); return; }
      const wi = el.closest("[data-whyid]"); if (wi) { whyId(wi.dataset.whyid); return; }
      const sl = el.closest("[data-sel]"); if (sl) { S.sel = sl.dataset.sel; S.plan = sl.dataset.sel; if (S.view !== "matrix") setView("matrix"); else renderView(); return; }
      const pn = el.closest("[data-plan]"); if (pn) { S.plan = pn.dataset.plan; renderView(); return; }
      const ex = el.closest("[data-exc]"); if (ex) { askKeep(ex.dataset.exc); return; }
      const xd = el.closest("[data-xd]"); if (xd) { decideX(xd.dataset.xd, xd.dataset.ok === "1"); return; }
      const ow = el.closest("[data-owner]"); if (ow) { assignOwner(ow.dataset.owner); return; }
      if (el.closest("#acceptBtn")) { accept(); return; }
      if (el.closest("#applyBtn")) { apply(); return; }
    });
    document.addEventListener("keydown", (e) => {
      const el = e.target;
      if (e.key === "Escape") { closeAll(); return; }
      if ((e.key === "Enter" || e.key === " ") && el.matches && el.matches("[data-sel], [data-plan]")) { e.preventDefault(); el.click(); return; }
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
  function reset() { const p = S.persona; S = fresh(); S.persona = p; $("persona").value = p; closeAll(); renderLog(); setView("matrix"); log("Reset: acceptances, exceptions, owners, and applied plans cleared"); toast("Reset"); }

  bind(); renderLog();
  const rc0 = renderChecks();
  setView("matrix");
  log(`Opened Least; ${rc0.filter((x) => x.ok).length} of ${rc0.length} checks pass`);
  window.JA06App = { state: () => S, setView, mode: (m) => { S.mode = m; renderView(); }, sel: (id) => { S.sel = id; S.plan = id; renderView(); }, plan: (id) => { S.plan = id; setView("plan"); }, whyId, accept, askKeep, decideX, apply, assignOwner, persona: (p) => { S.persona = p; $("persona").value = p; renderView(); }, reset };
})();
