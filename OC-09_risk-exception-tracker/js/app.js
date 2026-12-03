/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* OC-09 Exceptions · app. Every person, system, and number is fictional. Renewal briefs are drafted by a simulated AI. */
(function () {
  "use strict";
  const E = window.OC09Engine.build(window.OC09);
  const D = E.D, SUM = E.SUM, pl = window.OC09Engine.pl;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const now = () => new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const PERSONAS = [{ id: "grc", label: "GRC analyst · Sofia Grant" }, { id: "owner", label: "Infrastructure lead · Marcus Lee" }, { id: "arch", label: "Security architect · Priya Nair" }, { id: "ciso", label: "CISO · Dev Mehta" }];
  const pLabel = (id) => PERSONAS.find((p) => p.id === id).label;
  const pName = (id) => pLabel(id).split(" · ")[1];
  const VIEWS = ["list", "age", "rem"];
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const fmt = (s) => MON[+s.slice(5, 7) - 1] + " " + +s.slice(8, 10) + ", " + s.slice(0, 4);
  const fmtS = (s) => MON[+s.slice(5, 7) - 1] + " " + +s.slice(8, 10);
  const STATUS = { expired: "Expired", due: "Due ≤ 14 days", soon: "Due ≤ 30 days", ok: "In date", closed: "Closed" };
  const EX = E.EX;
  const DALE = "Dale Whitford";
  const ACTIVE = Object.keys(E.P).filter((n) => E.P[n].active);

  // ------------------------------------------------------------------ state
  const fresh = () => ({ view: "list", persona: "grc", filter: "all", sel: "EX-302", req: {}, renewed: {}, closed: {}, owner: {}, brief: {}, log: [] });
  let S = fresh();
  function log(what, kind) { S.log.unshift({ t: now(), who: pLabel(S.persona), what, kind: kind || "" }); renderLog(); }
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }
  const cur = (e) => E.current(e, S);
  const FILTERS = [
    { id: "all", label: "All", f: () => true },
    { id: "expired", label: "Expired", f: (e) => cur(e).status === "expired" },
    { id: "due", label: "Due ≤ 30 days", f: (e) => ["due", "soon"].includes(cur(e).status) },
    { id: "perm", label: "Renewed 3+", f: (e) => e.renewals >= 3 },
    { id: "left", label: "Owner left", f: (e) => !E.active(cur(e).owner) },
  ];
  const liveCount = (s) => EX.filter((e) => cur(e).status === s).length;
  const changed = () => Object.keys(S.renewed).length + Object.keys(S.closed).length + Object.keys(S.owner).length;

  // ------------------------------------------------------------------ strip
  function renderStrip() {
    const left = EX.filter((e) => !E.active(cur(e).owner)).length;
    $("strip").innerHTML = [
      `<div class="st" data-tip="${esc(SUM.open + " open exceptions; " + SUM.high + " are high risk. Each is approved for 90 days at a time.")}"><span class="v">${SUM.open}</span><span class="l">Open exceptions</span><span class="s">${SUM.high} high risk</span></div>`,
      `<div class="st coral" data-tip="${esc("Past expiry and still in force: nobody renewed or closed them. " + SUM.expired_high + " are high risk.")}"><span class="v">${liveCount("expired")}</span><span class="l">Expired, still in force</span><span class="s">${SUM.expired_high} high risk at start</span></div>`,
      `<div class="st gold" data-tip="Expiring within 14 days, including today."><span class="v">${liveCount("due")}</span><span class="l">Due in 14 days</span><span class="s">${liveCount("soon")} more within 30</span></div>`,
      `<div class="st" data-tip="${esc("Renewed three or more times. Average age " + SUM.renewed_3plus_avg_age_days + " days, about " + SUM.renewed_3plus_avg_age_months + " months.")}"><span class="v">${SUM.renewed_3plus}</span><span class="l">Renewed 3+ times</span><span class="s">avg ${SUM.renewed_3plus_avg_age_months} months old</span></div>`,
      `<div class="st coral" data-tip="${esc(DALE + " left on Aug 3, 2026. " + SUM.reminders_bounced + " of " + SUM.reminders_sent + " reminders bounced off his mailbox.")}"><span class="v">${left}</span><span class="l">Owner has left</span><span class="s">${SUM.reminders_bounced} reminders bounced</span></div>`,
      `<div class="st plum" data-tip="Renewals approved, exceptions closed, and owners reassigned in this session."><span class="v">${changed()}</span><span class="l">Decisions made</span><span class="s">${Object.keys(S.req).filter((k) => !S.renewed[k]).length} renewals waiting</span></div>`,
    ].join("");
  }

  // ------------------------------------------------------------------ list
  function statusChip(e) { const c = cur(e); return `<span class="cnt ${c.status}">${c.status === "closed" ? "Closed" : esc(E.dayText(c.days_left))}</span>`; }
  function ownerCell(e) { const o = cur(e).owner; return esc(o) + (E.active(o) ? "" : '<span class="left-tag" data-tip="Left the company on Aug 3, 2026. Reminders to this owner bounce.">left</span>'); }
  function renderList() {
    const F = FILTERS.find((f) => f.id === S.filter), rows = EX.filter(F.f).slice().sort((a, b) => (cur(a).days_left ?? 999) - (cur(b).days_left ?? 999));
    $("filters").innerHTML = FILTERS.map((f) => `<button data-filter="${f.id}" class="${f.id === S.filter ? "on" : ""}">${f.label} <span class="mono">${EX.filter(f.f).length}</span></button>`).join("");
    $("listSub").textContent = `As of ${fmt(D.as_of)}: ${E.exText(rows.length).toLowerCase()} shown, soonest expiry first.`;
    const cols = `<colgroup><col style="width:74px"><col><col style="width:74px"><col style="width:160px"><col style="width:86px"><col style="width:104px"><col style="width:150px"></colgroup>`;
    $("tblHead").innerHTML = `<table class="log-t">${cols}<thead><tr><th>ID</th><th>Exception</th><th>Risk</th><th>Owner</th><th>Renewals</th><th>Expires</th><th>Status</th></tr></thead></table>`;
    $("tbl").innerHTML = `<table class="log-t">${cols}<tbody>${rows.map((e) => { const c = cur(e); return `<tr class="r ${e.id === S.sel ? "on" : ""}" data-ex="${e.id}" tabindex="0"><td class="mono">${e.id}</td><td class="wr">${esc(e.title)}<span class="kind blk">${esc(e.system)}</span></td><td><span class="risk ${e.risk}">${e.risk}</span></td><td>${ownerCell(e)}</td><td><span class="ren ${c.renewals >= 3 ? "hi" : ""}">${c.renewals}</span></td><td class="mono">${fmtS(c.expiry)}</td><td>${statusChip(e)}</td></tr>`; }).join("") || '<tr><td colspan="7" class="muted">No exceptions match.</td></tr>'}</tbody></table>`;
    const on = $("tbl").querySelector("tr.on"); if (on) { const w = $("tbl"); if (on.offsetTop < w.scrollTop || on.offsetTop + on.offsetHeight > w.scrollTop + w.clientHeight) w.scrollTop = Math.max(0, on.offsetTop - w.clientHeight / 3); }
    renderDetail();
  }
  function renderDetail() {
    const e = E.BY[S.sel], c = cur(e), dv = E.DV[e.id], r = S.req[e.id];
    const cycles = c.renewals + 1;
    const rem = dv.reminders, bnc = rem.filter((x) => !x.delivered).length;
    const stepState = c.status === "closed" ? "Closed" : S.renewed[e.id] ? "Renewed to " + fmtS(c.expiry) : r ? "Renewal requested by " + pName(r.by) : STATUS[c.status];
    $("detail").innerHTML = `<div class="card-h"><span class="mono">${e.id}</span><span class="sub">${esc(e.category)}</span><div class="spacer"></div><button class="why" data-why="ex">Why?</button></div>
      <div class="det"><div><div class="acct" style="font-size:17px;line-height:1.25">${esc(e.title)}</div><div style="display:flex;gap:5px;margin-top:6px;flex-wrap:wrap"><span class="chip">${esc(e.system)}</span><span class="chip"><span class="risk ${e.risk}">${e.risk} risk</span></span>${statusChip(e)}</div></div>
      <div class="sec"><h4>Cycles</h4><div class="cyc">${Array.from({ length: cycles }, (_, i) => `<i class="${i < cycles - 1 ? "past" : "cur " + c.status}" data-tip="${esc(i < cycles - 1 ? "Cycle " + (i + 1) + ": 90 days" : "Current cycle, expires " + fmt(c.expiry))}"></i>`).join("")}</div>
        <p class="note">First approved ${fmt(e.opened)} · ${pl(c.renewals, "renewal", "renewals")} · ${e.age_days} days open · expires ${fmt(c.expiry)}</p></div>
      <div class="sec"><h4>Owner and control</h4><p>${ownerCell(e)} <span class="note">· approver ${esc(e.approver)}</span></p><p class="note">Compensating control: ${esc(e.compensating || "none recorded")}.</p></div>
      <div class="sec ${bnc ? "rev" : ""}"><h4>Reminders this cycle${bnc ? " · " + bnc + " bounced" : ""}</h4>${rem.length ? `<ul class="rems">${rem.map((x) => `<li><span class="d">${fmtS(x.date)}</span><span>${x.kind === "owner" ? "To " + esc(e.owner) : "Escalation to " + esc(e.approver)}</span>${x.delivered ? '<span class="dlv">delivered</span>' : '<span class="bnc">bounced</span>'}</li>`).join("")}</ul>` : '<p class="note">None yet: the first reminder goes out 30 days before expiry.</p>'}</div>
      <div class="sec"><h4>Renewal brief <span class="sim-tag" data-tip="A fixed template filled with this exception's facts. No model is called.">simulated AI</span></h4>${S.brief[e.id] ? `<div class="brief">${esc(S.brief[e.id])}</div>` : `<div><button class="btn sm" id="btnBrief">Draft brief</button></div>`}</div>
      <div class="sec"><h4>Decision · ${esc(stepState)}</h4><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm" id="btnReq">Request renewal</button><button class="btn sm" id="btnAppr">Approve renewal</button><button class="btn sm" id="btnClose">Close</button></div><div class="msg" id="exMsg"></div><p class="note">${E.needsCiso(e) ? "This would be renewal " + (e.renewals + 1) + ": only the CISO approves it." : "The owner or GRC requests; the security architect or CISO approves."}</p></div>
      </div>`;
  }
  function brief(e) {
    const c = cur(e), dv = E.DV[e.id], b = dv.reminders.filter((x) => !x.delivered).length, months = (e.age_days / 30.4).toFixed(1);
    const rec = c.renewals >= 3 ? `Don't renew without a fix date. A 90-day exception has lasted ${months} months.` : c.status === "expired" ? "Renew or close now. It's running past its approval." : !E.active(c.owner) ? "Reassign the owner before renewing." : "Renew only with a fix date.";
    return `${e.id} · ${e.title}\nOpen ${e.age_days} days across ${pl(c.renewals + 1, "cycle", "cycles")}. ${c.status === "expired" ? "Expired " + -c.days_left + " days ago." : "Expires " + fmt(c.expiry) + "."}\nOwner: ${c.owner}${E.active(c.owner) ? "" : " (left the company)"}. Control: ${e.compensating || "none recorded"}.\nReminders this cycle: ${dv.reminders.length}${b ? ", " + b + " bounced" : ""}.\nSuggested: ${rec}`;
  }
  function act(kind) {
    const e = E.BY[S.sel];
    const fn = { req: E.canRequest, appr: E.canApprove, close: E.canClose }[kind];
    const why = fn(e, S, S.persona), label = { req: "request renewal of", appr: "approve renewal of", close: "close" }[kind];
    if (why) { if ($("exMsg")) $("exMsg").textContent = why; toast(why); log("Blocked: " + label + " " + e.id + ". " + why, "block"); return; }
    if (kind === "req") { S.req[e.id] = { by: S.persona }; log("Requested renewal of " + e.id, "req"); toast("Renewal requested"); }
    if (kind === "appr") { S.renewed[e.id] = { by: S.persona }; log("Approved renewal " + (e.renewals + 1) + " of " + e.id + ", to " + fmt(E.addDays(D.as_of, D.cycle_days)), "approve"); toast(e.id + " renewed for 90 days"); }
    if (kind === "close") { S.closed[e.id] = { by: S.persona }; log("Closed " + e.id + ": " + e.title, "approve"); toast(e.id + " closed"); }
    renderView();
  }

  // ------------------------------------------------------------------ age chart
  function renderAge() {
    const el = $("ageChart"), W = Math.max(400, el.clientWidth - 20), H = Math.max(300, el.clientHeight - 12);
    const rows = EX.slice().sort((a, b) => b.age_days - a.age_days), L = 200, Rr = 70, T = 22, B = 8, rh = (H - T - B) / rows.length, max = 540, x = (d) => L + (d / max) * (W - L - Rr);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Age of each exception in days">`;
    for (let d = 0; d <= max; d += 90) s += `<line class="ax" x1="${x(d)}" x2="${x(d)}" y1="${T - 4}" y2="${H - B}" stroke-dasharray="${d === 90 ? "0" : "2 4"}" ${d === 90 ? 'stroke="#B5F23D" stroke-opacity=".6"' : ""}/><text x="${x(d)}" y="${T - 9}" text-anchor="middle">${d === 90 ? "90 days" : d}</text>`;
    rows.forEach((e, i) => {
      const y = T + i * rh, h = Math.max(4, rh - 4), c = cur(e), dv = E.DV[e.id], col = { expired: "#FCA5A5", due: "#FDE68A", soon: "#7DD3FC", ok: "#B5F23D", closed: "#838D94" }[c.status];
      const tip = `${e.id} · ${e.title}: ${e.age_days} days open, ${pl(e.renewals, "renewal", "renewals")}, ${c.status === "closed" ? "closed" : E.dayText(c.days_left)}.`;
      s += `<text class="lbl" x="0" y="${y + h / 2 + 4}" font-family="JetBrains Mono" font-size="10.5">${e.id}</text><text x="52" y="${y + h / 2 + 4}">${esc(e.system.length > 18 ? e.system.slice(0, 17) + "…" : e.system)}</text>`;
      for (let k = 0; k <= e.renewals; k++) {
        const a = k * 90, b = Math.min(e.age_days, (k + 1) * 90); if (a >= e.age_days) break;
        const last = k === e.renewals;
        s += `<rect x="${x(a) + 1}" y="${y}" width="${Math.max(1, x(b) - x(a) - 2)}" height="${h}" rx="3" fill="${last ? col : "#C4B5FD"}" fill-opacity="${last ? 1 : 0.5}" data-ex="${e.id}" data-tip="${esc(tip)}" style="cursor:pointer"/>`;
      }
      if (dv.days_left < 0 && c.status === "expired") s += `<rect x="${x(e.age_days + dv.days_left)}" y="${y}" width="${x(e.age_days) - x(e.age_days + dv.days_left)}" height="${h}" fill="none" stroke="#FCA5A5" stroke-width="1.5" stroke-dasharray="3 2" rx="3"/>`;
      s += `<text x="${x(e.age_days) + 6}" y="${y + h / 2 + 4}" font-family="JetBrains Mono" font-size="10.5" ${e.renewals >= 3 ? 'fill="#FCA5A5"' : ""}>${e.age_days}d</text>`;
    });
    el.innerHTML = s + "</svg>";
    $("finding").innerHTML = `<div class="k">The finding</div><h2>Reminders went out. Decisions didn't.</h2>
      <p><b>${SUM.expired} exceptions</b> expired and are still in force, ${SUM.expired_high} of them high risk. Between them they got <b>${SUM.reminders_on_expired} reminders and escalations</b>. Nobody renewed or closed them.</p>
      <div class="cmp"><div class="bad"><div class="v">${SUM.renewed_3plus_avg_age_months}</div><div class="l">months, avg · renewed 3+ times</div></div><div class="good"><div class="v">${SUM.median_age_days}</div><div class="l">days, median · all 28</div></div></div>
      <p>${SUM.renewed_3plus} exceptions were renewed 3 or more times. The oldest, ${SUM.oldest_id} (Oracle 11g), is ${SUM.oldest_age_days} days old: its sixth 90-day cycle.</p>
      <p>${DALE} left in August and still owns ${SUM.owner_left} exceptions; ${SUM.reminders_bounced} reminders bounced off his mailbox.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" data-goview="rem">See the reminders</button><button class="why" data-why="finding">Why?</button></div>`;
  }

  // ------------------------------------------------------------------ reminders
  function renderRem() {
    const all = EX.flatMap((e) => E.DV[e.id].reminders.map((r) => ({ ...r, e }))).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.e.id.localeCompare(b.e.id)));
    $("remLog").innerHTML = `<div class="card-h"><span>Reminders sent this cycle</span><span class="sub">${SUM.reminders_sent} sent · ${SUM.reminders_bounced} bounced · ${SUM.escalations} escalations</span><div class="spacer"></div><button class="why" data-why="rem">Why?</button></div>
      <div class="ab"><ul class="rems">${all.map((r) => `<li data-ex="${r.e.id}" style="cursor:pointer" tabindex="0" data-tip="${esc(r.e.title)}"><span class="d">${fmtS(r.date)}</span><span><span class="mono">${r.e.id}</span> · ${r.kind === "owner" ? "to " + esc(r.e.owner) : "escalation to " + esc(r.e.approver)}</span>${r.delivered ? '<span class="dlv">delivered</span>' : '<span class="bnc">bounced</span>'}</li>`).join("")}</ul></div>`;
    const dale = EX.filter((e) => e.owner === DALE);
    $("leftCard").innerHTML = `<div class="card-h"><span>Owner left: ${DALE}</span><span class="sub">left Aug 3, 2026</span></div>
      <div class="ab">${dale.map((e) => { const c = cur(e); return `<div class="q ${E.active(c.owner) ? "done" : ""}"><div class="t">${e.id} · ${esc(e.title)}</div><div class="s">${statusChip(e)} · owner ${ownerCell(e)}</div><div class="b">${E.active(c.owner) ? `<span class="state ok">Reassigned</span>` : `<select class="sel" id="to-${e.id}" aria-label="New owner for ${e.id}">${ACTIVE.map((n) => `<option ${n === "Marcus Lee" ? "selected" : ""}>${esc(n)}</option>`).join("")}</select><button class="btn sm" data-reassign="${e.id}">Reassign</button>`}</div></div>`; }).join("")}<div class="msg" id="raMsg"></div></div>`;
    const next = [];
    EX.forEach((e) => { const c = cur(e); if (c.status === "closed") return; D.remind_days.forEach((d) => { const dt = E.addDays(c.expiry, -d); const k = E.diff(dt, D.as_of); if (k > 0 && k <= 14) next.push({ dt, e, d, c }); }); });
    next.sort((a, b) => (a.dt < b.dt ? -1 : 1));
    $("upcoming").innerHTML = `<div class="card-h"><span>Next 14 days</span><span class="sub">${pl(next.length, "reminder", "reminders")} scheduled</span></div>
      <div class="ab"><ul class="rems">${next.map((n) => `<li><span class="d">${fmtS(n.dt)}</span><span><span class="mono">${n.e.id}</span> · ${n.d ? n.d + " days before" : "expiry day"} · ${esc(n.c.owner)}</span>${E.active(n.c.owner) ? '<span class="dlv">owner</span>' : '<span class="bnc">will bounce</span>'}</li>`).join("") || '<li class="muted">Nothing scheduled.</li>'}</ul></div>`;
  }
  function reassign(id) {
    const e = E.BY[id], to = $("to-" + id) ? $("to-" + id).value : "Marcus Lee";
    const why = E.canReassign(e, S, S.persona, to);
    if (why) { if ($("raMsg")) $("raMsg").textContent = why; toast(why); log("Blocked: reassign " + id + ". " + why, "block"); return; }
    S.owner[id] = to; log("Reassigned " + id + " from " + DALE + " to " + to, "approve"); toast(id + " now owned by " + to); renderView();
  }

  // ------------------------------------------------------------------ Why?
  const tbl = (head, rows) => `<table><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td class="${i ? "n" : ""}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const WHY = {
    ex: () => { const e = E.BY[S.sel], dv = E.DV[e.id]; return [e.id + " · status", `<p>Expiry = first approval (${fmt(e.opened)}) + 90 days × (${e.renewals} renewals + 1) = <b>${fmt(dv.expiry)}</b>.</p><p>Days left on ${fmt(D.as_of)}: ${dv.days_left}. Below 0 is expired; 0 to 14 is due; 15 to 30 is due soon; over 30 is in date.</p><p>Owner reminders go out 30, 14, 7, and 0 days before expiry within the current cycle. After expiry, a weekly escalation goes to the approver. A reminder to someone who has left bounces.</p><p>From the third renewal on, only the CISO approves.</p>`]; },
    finding: () => ["How the finding adds up", tbl(["Renewed 3+ times", "Days open", "Renewals"], EX.filter((e) => e.renewals >= 3).map((e) => [e.id + " " + e.system, e.age_days, e.renewals])) + `<p>Average: ${SUM.renewed_3plus_avg_age_days} days ÷ 30.4 = ${SUM.renewed_3plus_avg_age_months} months. Median age of all 28: ${SUM.median_age_days} days.</p><p>Reminders and escalations on the ${SUM.expired} expired exceptions: ${SUM.reminders_on_expired}.</p>`],
    rem: () => ["Reminders and escalations", `<p>${SUM.reminders_sent} messages this cycle: ${SUM.reminders_sent - SUM.escalations} to owners and ${SUM.escalations} escalations to the approver. ${SUM.reminders_bounced} bounced, all addressed to ${DALE}.</p><p>A reminder only asks. The tracker counts a decision when someone renews, closes, or reassigns, and puts their name on it.</p>`],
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
  function renderView() { renderStrip(); ({ list: renderList, age: renderAge, rem: renderRem })[S.view](); }
  function select(id) { S.sel = id; if (!FILTERS.find((f) => f.id === S.filter).f(E.BY[id])) S.filter = "all"; log("Opened " + id); setView("list"); }
  function setFilter(f) { S.filter = f; const F = FILTERS.find((x) => x.id === f), first = EX.filter(F.f).sort((a, b) => (cur(a).days_left ?? 999) - (cur(b).days_left ?? 999))[0]; if (!F.f(E.BY[S.sel]) && first) S.sel = first.id; log("Filter: " + F.label); renderView(); }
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
      const ra = el.closest("[data-reassign]"); if (ra) { reassign(ra.dataset.reassign); return; }
      if (el.closest("select")) return;
      const ex = el.closest("[data-ex]"); if (ex) { select(ex.dataset.ex); return; }
      if (el.closest("#btnReq")) return act("req");
      if (el.closest("#btnAppr")) return act("appr");
      if (el.closest("#btnClose")) return act("close");
      if (el.closest("#btnBrief")) { const x = E.BY[S.sel]; S.brief[x.id] = brief(x); log("Drafted a renewal brief for " + x.id + " (simulated AI)"); renderView(); return; }
    });
    document.addEventListener("keydown", (e) => {
      const el = e.target;
      if (e.key === "Escape") { closeAll(); return; }
      if ((e.key === "Enter" || e.key === " ") && el.matches && el.matches("[data-ex]")) { e.preventDefault(); select(el.getAttribute("data-ex")); return; }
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
  function reset() { const p = S.persona; S = fresh(); S.persona = p; $("persona").value = p; closeAll(); renderLog(); setView("list"); log("Reset: renewals, closures, reassignments, and log cleared"); toast("Reset"); }

  bind(); renderLog();
  const rc = renderChecks();
  setView("list");
  log(`Opened Exceptions; ${rc.filter((x) => x.ok).length} of ${rc.length} checks pass`);
  window.OC09App = { state: () => S, setView, persona: (p) => { S.persona = p; $("persona").value = p; renderView(); }, select, filter: setFilter, request: () => act("req"), approve: () => act("appr"), close: () => act("close"), brief: () => document.getElementById("btnBrief") && document.getElementById("btnBrief").click(), reassign: (id, to) => { if (to && $("to-" + id)) $("to-" + id).value = to; reassign(id); }, why, reset };
})();
