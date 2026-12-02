/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* BC-06 Leaver Watch · app. All people, departments, and accounts are fictional; accounts carry IDs, never names.
   Suggestions on the Root cause view are drafted by a simulated AI. Disabling is simulated. */
(function () {
  "use strict";
  const E = window.BC06Engine.build(window.BC06);
  const D = E.D, C = E.COMPANY;
  const { pl } = window.BC06Engine;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const now = () => new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const PERSONAS = [{ id: "iam", label: "IAM lead · Chris Yoon" }, { id: "hr", label: "HR business partner · Jordan Ellis" }, { id: "ciso", label: "CISO · Dev Mehta" }, { id: "eng", label: "VP Engineering · Ana Ruiz" }];
  const pLabel = (id) => PERSONAS.find((p) => p.id === id).label;
  const pName = (id) => pLabel(id).split(" · ")[1];
  const fmt1 = (x) => x.toFixed(1);

  const fresh = () => ({ view: "score", persona: "ciso", sort: "score", dept: "ENG", acc: {}, released: null, log: [] });
  let S = fresh();
  function log(what, kind) { S.log.unshift({ t: now(), who: pLabel(S.persona), what, kind: kind || "" }); renderLog(); }
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }
  const leader = () => S.persona === "eng";
  const disabledN = () => D.accounts.filter((a) => (S.acc[a.id] || {}).disabled).length;

  function renderStrip() {
    const left = C.departed_active - disabledN(), privLeft = D.accounts.filter((a) => a.tier !== "standard" && !(S.acc[a.id] || {}).disabled).length;
    $("strip").innerHTML = [
      `<div class="st" data-tip="People who left in the last 90 days, from the HR system."><span class="v">${C.departures}</span><span class="l">Departures</span><span class="s">last 90 days, ${C.headcount.toLocaleString("en-US")} staff</span></div>`,
      `<div class="st ${left ? "bad" : "good"}" data-tip="Departed users whose accounts are still active today (OC-05's orphaned account finder)."><span class="v">${left}</span><span class="l">Still active</span><span class="s">${disabledN() ? disabledN() + " disabled today" : "of " + C.departures + " departures"}</span></div>`,
      `<div class="st pink" data-tip="Departed accounts with admin, payment, production, or executive access."><span class="v">${privLeft}</span><span class="l">Privileged, still active</span><span class="s">oldest ${Math.max(...D.accounts.filter((a) => a.tier !== "standard").map((a) => a.days))} days</span></div>`,
      `<div class="st" data-tip="Terminations entered in the HR system after the person's last day."><span class="v">${fmt1(C.late_pct)}%</span><span class="l">Late HR entries</span><span class="s">after the last day</span></div>`,
      `<div class="st" data-tip="Privileged access holders whose access hasn't been reviewed in 90 days."><span class="v">${C.unreviewed}</span><span class="l">Unreviewed privileged</span><span class="s">of ${C.privileged} holders</span></div>`,
      `<div class="st ${S.released ? "ind" : ""}" data-tip="Department scorecards go to leaders only when the CISO releases them."><span class="v">${S.released ? "Sent" : "Draft"}</span><span class="l">Leader scorecards</span><span class="s">${S.released ? "released by " + pName(S.released.who) : "CISO releases"}</span></div>`,
    ].join("");
  }

  // ------------------------------------------------------------------ scorecard
  const heat = (k, v) => { const T = { departed_active: [1, 3, 6, 10], points: [1, 5, 10, 15], privileged_departed: [1, 1, 2, 2], unreviewed_pct: [5, 15, 25, 40], movers: [1, 2, 4, 6], late_pct: [1, 20, 35, 45], days: [1, 3, 6, 10] }[k]; let h = 0; T.forEach((t) => { if (v >= t) h++; }); return "h" + h; };
  function renderScore() {
    document.querySelectorAll("[data-sort]").forEach((b) => b.classList.toggle("on", b.dataset.sort === S.sort));
    const order = S.sort === "score" ? E.byScore : E.byCount;
    const head = `<tr><th></th><th>Department</th><th>Grade</th><th>Score</th><th data-tip="Departed users whose accounts are still active.">Departed, active</th><th data-tip="Each departed account counts by its access: admin 10, payment approver 8, production 6, executive 4, standard 1.">Risk points</th><th data-tip="Privileged accounts among the departed ones.">Privileged</th><th data-tip="Share of privileged holders not reviewed in 90 days.">Unreviewed</th><th data-tip="People who changed departments and kept their old access.">Movers</th><th data-tip="Terminations entered after the last day.">Late HR</th><th data-tip="Median days from the last day to the account being disabled. Target: 1.">Days to disable</th></tr>`;
    const rows = order.map((id, i) => {
      const d = E.DEPT[id], r = E.RES[id];
      if (leader() && !E.leaderCanSee("eng", id, S.released)) return `<tr class="locked"><td class="rk">${i + 1}</td><td class="nm">${esc(d.name)}<small>visible to its own leader</small></td><td colspan="9" style="text-align:left">–</td></tr>`;
      return `<tr class="row" data-dept="${id}" tabindex="0"><td class="rk">${i + 1}</td><td class="nm">${esc(d.name)}<small>${d.headcount.toLocaleString("en-US")} people · ${esc(d.leader)}</small></td><td style="text-align:left"><span class="grade ${r.grade}">${r.grade}</span></td><td>${r.score}</td>
        <td class="${heat("departed_active", r.departed_active)}">${r.departed_active}</td><td class="${heat("points", r.points)}">${r.points}</td><td class="${heat("privileged_departed", r.privileged_departed)}">${r.privileged_departed}</td><td class="${heat("unreviewed_pct", r.unreviewed_pct)}">${fmt1(r.unreviewed_pct)}%</td><td class="${heat("movers", d.movers)}">${d.movers}</td><td class="${heat("late_pct", r.late_pct)}">${fmt1(r.late_pct)}%</td><td class="${heat("days", d.median_days_to_disable)}">${d.median_days_to_disable}</td></tr>`;
    }).join("");
    $("hm").innerHTML = leader() && !S.released ? `<div class="locked-msg"><div><b>Not released yet.</b><br>The CISO releases each leader's scorecard. You'll see Engineering only.</div></div>` : `<table>${head}${rows}</table>`;
    const e = E.RES.ENG, s = E.RES.SAL, dom = D.accounts.find((a) => a.dept === "ENG" && a.tier === "admin");
    $("callout").innerHTML = `<div class="k">What the count hides</div><h2>Sales has the most departed accounts. Engineering has the dangerous one.</h2>
      <p>Sales has ${s.departed_active} departed users still active, all standard CRM accounts. Engineering has ${e.departed_active}, and one is a <b>domain admin, still active ${dom.days} days</b> after the person left.</p>
      <div class="pair"><div class="box"><div class="l">Sales</div><div class="v">${s.departed_active}</div><div class="l">accounts · ${s.points} points</div></div><div class="box hot"><div class="l">Engineering</div><div class="v">${e.departed_active}</div><div class="l">accounts · ${e.points} points</div></div></div>
      <p>Sorted by count, Sales is 1st. Sorted by score, Engineering is 1st (grade ${e.grade}).</p>
      <div style="display:flex;gap:8px"><button class="btn primary" data-dept="ENG">Open Engineering</button><button class="why" data-why="points">Why?</button></div>`;
  }

  // ------------------------------------------------------------------ department
  function renderDept() {
    if (leader()) S.dept = "ENG";
    const d = E.DEPT[S.dept], r = E.RES[S.dept];
    $("deptTab").textContent = d.name; $("dTitle").textContent = d.name;
    $("dLead").textContent = d.headcount.toLocaleString("en-US") + " people · " + d.leader + ", " + d.leader_title + " · " + pl(d.departures, "departure", "departures") + " in 90 days";
    $("dChips").innerHTML = D.depts.map((x) => `<button class="${x.id === S.dept ? "on" : ""}" data-dept="${x.id}" ${leader() && x.id !== "ENG" ? "disabled" : ""}>${esc(x.name)}</button>`).join("");
    if (leader() && !S.released) { $("ddBody").classList.add("hidden"); $("dLead").textContent = "Not released yet. The CISO releases your scorecard."; return; }
    $("ddBody").classList.remove("hidden");
    const parts = [["Departed accounts", r.parts.departed, r.points + " pts × " + D.weights.departed_points], ["Unreviewed privileged", r.parts.unreviewed, fmt1(r.unreviewed_pct) + "% × " + D.weights.unreviewed_pct], ["Movers kept access", r.parts.movers, d.movers + " × " + D.weights.movers], ["Days to disable", r.parts.days, d.median_days_to_disable + " × " + D.weights.median_days]];
    $("wf").innerHTML = `<span class="grade xl ${r.grade}">${r.grade}</span><div class="bars"><div class="b"><span class="lab">Start</span><span class="track"><i class="base" style="width:100%"></i></span><span class="val">100</span></div>${parts.map((p) => `<div class="b" data-tip="${esc(p[2])}"><span class="lab">− ${esc(p[0])}</span><span class="track"><i style="width:${Math.min(100, p[1])}%"></i></span><span class="val">−${fmt1(p[1])}</span></div>`).join("")}<div class="b tot"><span class="lab">Score</span><span class="track"><i class="base" style="width:${r.score}%"></i></span><span class="val">${r.score}</span></div></div>`;
    const cmp = (k, v, cv, unit, sub) => `<div><div class="k">${k}</div><div class="v ${v > cv ? "worse" : v < cv ? "better" : ""}">${v}${unit}</div><div class="s">${sub}</div></div>`;
    const cDays = 5;
    $("vs").innerHTML = cmp("Late HR entries", fmt1(r.late_pct) * 1, C.late_pct, "%", "company " + fmt1(C.late_pct) + "%") + cmp("Days to disable", d.median_days_to_disable, D.disable_target_days, "", "target " + D.disable_target_days) + cmp("Unreviewed privileged", d.unreviewed, Math.round((C.unreviewed / C.privileged) * d.privileged), "", "of " + d.privileged + " holders");
    const accs = D.accounts.filter((a) => a.dept === S.dept).sort((a, b) => E.TIER[b.tier].weight - E.TIER[a.tier].weight || b.days - a.days);
    $("accSub").textContent = E.acctText(accs.length);
    $("accs").innerHTML = accs.length ? `<table><tr><th>Account</th><th>Access</th><th>System</th><th>Days since leaving</th><th>Status</th></tr>${accs.map((a) => { const x = S.acc[a.id] || {}; return `<tr class="${a.tier !== "standard" ? "priv" : ""}"><td class="mono">${a.id}</td><td>${esc(E.TIER[a.tier].label)}</td><td>${esc(a.system)}</td><td class="mono">${a.days}<span class="bar" style="width:${Math.round(a.days * 1.2)}px"></span></td><td>${x.disabled ? '<span class="state ok">Disabled</span>' : x.confirmed ? '<span class="state">Confirmed</span>' : '<span class="state">Active</span>'}</td></tr>`; }).join("")}</table>` : `<div class="note">${E.acctText(0)} in ${esc(d.name)}. Everyone who left in the last 90 days was disabled.</div>`;
    void cDays;
  }

  // ------------------------------------------------------------------ root cause
  function renderCause() {
    const g = $("scatter"); g.innerHTML = "";
    const W = Math.max(420, g.clientWidth - 28), H = Math.max(260, g.clientHeight - 8), L = 48, B = H - 36, T = 16, R = 24;
    const x = (v) => L + (v / 60) * (W - L - R), y = (v) => B - (v / 16) * (B - T);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Late HR entries against days to disable">`;
    [0, 10, 20, 30, 40, 50, 60].forEach((t) => { s += `<line class="grid" x1="${x(t)}" x2="${x(t)}" y1="${T}" y2="${B}"/><text x="${x(t)}" y="${B + 16}" text-anchor="middle">${t}%</text>`; });
    [0, 4, 8, 12, 16].forEach((t) => { s += `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}"/><text x="${L - 8}" y="${y(t) + 4}" text-anchor="end">${t}</text>`; });
    s += `<line class="target" x1="${L}" x2="${W - R}" y1="${y(D.disable_target_days)}" y2="${y(D.disable_target_days)}"/><text x="${W - R}" y="${y(D.disable_target_days) - 6}" text-anchor="end" style="fill:var(--gA)">target: disabled within ${D.disable_target_days} day</text>`;
    s += `<text x="${W - R}" y="${H - 4}" text-anchor="end">terminations entered late →</text><text x="${L}" y="${T - 4}">↑ median days to disable</text>`;
    const placed = [];
    D.depts.slice().sort((a, b) => b.departures - a.departures).forEach((d) => {
      const r = E.RES[d.id], cx = x(r.late_pct), cy = y(d.median_days_to_disable), rr = Math.max(6, Math.sqrt(d.departures) * 3.4);
      const col = { A: "#15803D", B: "#0E8F8E", C: "#F5A524", D: "#B45309", F: "#DC2626" }[r.grade];
      s += `<circle class="bub" cx="${cx}" cy="${cy}" r="${rr}" fill="${col}" fill-opacity=".8" data-dept="${d.id}" tabindex="0" role="button" aria-label="${esc(d.name)}" data-tip="${esc(d.name + ": " + fmt1(r.late_pct) + "% entered late, median " + d.median_days_to_disable + " days to disable, " + pl(d.departures, "departure", "departures") + ".")}"/>`;
      if (d.id === "LEG") return;
      const name = d.id === "HR" ? "HR and Legal" : d.name;
      let ly = d.id === "HR" ? cy - 12 : cy + 4, lx = cx + rr + 5, anchor = "start";
      if (lx + name.length * 7 > W - R) { lx = cx - rr - 5; anchor = "end"; }
      while (placed.some((p) => Math.abs(p.y - ly) < 14 && Math.abs(p.x - lx) < 90)) ly += 14;
      placed.push({ x: lx, y: ly });
      s += `<text class="lbl" x="${lx}" y="${ly}" text-anchor="${anchor}">${esc(name)}</text>`;
    });
    g.innerHTML = s + "</svg>";
    $("lateCard").innerHTML = `<div class="k">Terminations entered after the last day</div><div class="v">${fmt1(C.late_pct)}%</div><p>Where HR enters them on time (${E.onTime.map((id) => E.DEPT[id].name).join(" and ")}), accounts are disabled the same day. Where half are late (${["SAL", "SUP", "EXE"].map((id) => E.DEPT[id].name).join(", ")}), it takes 9 to 14 days.</p>`;
    const eng = E.DEPT.ENG;
    const fixes = [["Enter terminations on or before the last day", "Managers in Sales, Customer Support, and Executive enter about half of them late. A required HR step at resignation fixes most of it."],
      ["Disable on the HR event, not a ticket", "When HR marks someone as left, the identity provider disables sign-in automatically. Today a ticket waits in a queue."],
      ["Review Engineering's " + eng.privileged + " privileged holders", eng.unreviewed + " haven't been reviewed in 90 days. A quarterly review would have caught the domain admin."],
      ["Remove old access when people move", C.movers + " people changed departments and kept their old access. Transfers should trigger a review, not just new access."]];
    $("fixes").innerHTML = fixes.map((f) => `<li><b>${esc(f[0])}</b>${esc(f[1])}</li>`).join("");
  }

  // ------------------------------------------------------------------ actions
  function renderAct() {
    if (leader()) { $("acBody").innerHTML = `<div class="card"><div class="locked-msg"><div><b>Leaders see the scorecard, not the disable queue.</b><br>HR, the CISO, and IAM work this list.</div></div></div>`; return; }
    if (!$("queue")) { $("acBody").innerHTML = `<div class="card"><div class="card-h">Departed accounts still active <span class="sub" id="queueSub"></span></div><div class="queue" id="queue"></div></div><div class="card" id="release"></div>`; }
    const list = D.accounts.slice().sort((a, b) => E.TIER[b.tier].weight - E.TIER[a.tier].weight || b.days - a.days);
    $("queueSub").textContent = (C.departed_active - disabledN()) + " of " + C.departed_active + " still active · highest risk first";
    $("queue").innerHTML = list.map((a) => {
      const x = S.acc[a.id] || {}, priv = a.tier !== "standard", ciso = E.needsCiso(a);
      let acts = "";
      if (!x.disabled) {
        if (!x.confirmed) acts = `<button class="btn sm" data-confirm="${a.id}">Confirm departure</button>`;
        else if (ciso && !x.ciso) acts = `<button class="btn sm" data-ciso="${a.id}">CISO approve</button>`;
        acts += `<button class="btn sm ${priv ? "pink" : "primary"}" data-disable="${a.id}">Disable</button>`;
      }
      return `<div class="q ${priv ? "priv" : ""} ${x.disabled ? "done" : ""}" id="q-${a.id}"><span class="id">${a.id}</span><span class="t">${esc(E.TIER[a.tier].label)} · ${esc(E.DEPT[a.dept].name)}<small>${esc(a.system)} · active ${a.days} days after leaving</small></span><span class="acts">${acts}</span>
        <span class="steps"><span class="step ${x.confirmed ? "ok" : ""}">HR confirmed${x.confirmed ? ": " + esc(pName(x.confirmed.who)) : ""}</span>${ciso ? `<span class="step ${x.ciso ? "ok" : ""}">CISO approved${x.ciso ? ": " + esc(pName(x.ciso.who)) : ""}</span>` : ""}<span class="step ${x.disabled ? "ok" : ""}">Disabled${x.disabled ? ": " + esc(pName(x.disabled.who)) : ""}</span></span><span class="msg" id="m-${a.id}"></span></div>`;
    }).join("");
    $("release").innerHTML = `<div class="card-h">Leader scorecards</div><div class="rel"><p>Each leader gets one page: their grade, the four deductions, and counts. Account IDs stay with HR, IAM, and the CISO.</p>${S.released ? `<span class="state ok">Released to 9 leaders by ${esc(pName(S.released.who))} at ${S.released.at}</span>` : `<button class="btn primary" id="relBtn">Release to 9 leaders</button>`}<span class="msg" id="relMsg"></span><p class="muted" style="font-size:12.5px">Switch to <b>VP Engineering</b> to see what a leader gets.</p></div>`;
  }
  function acct(id) { return D.accounts.find((a) => a.id === id); }
  function blocked(id, why, what) { const m = $("m-" + id); if (m) m.textContent = why; toast(why); log("Blocked: " + what + " " + id + ". " + why, "block"); }
  function confirm(id) { const a = acct(id), why = E.canConfirm(a, S.acc, S.persona); if (why) return blocked(id, why, "confirm"); (S.acc[id] = S.acc[id] || {}).confirmed = { who: S.persona }; log("Confirmed departure for " + id + " (" + E.DEPT[a.dept].name + ")", "approve"); renderView(); }
  function cisoOk(id) { const a = acct(id), why = E.canCisoApprove(a, S.acc, S.persona); if (why) return blocked(id, why, "approve"); S.acc[id].ciso = { who: S.persona }; log("Approved disabling " + id + " (" + E.TIER[a.tier].label.toLowerCase() + ")", "approve"); renderView(); }
  function disable(id) { const a = acct(id), why = E.canDisable(a, S.acc, S.persona); if (why) return blocked(id, why, "disable"); S.acc[id].disabled = { who: S.persona }; log("Disabled " + id + ": " + a.system + " (simulated)", "approve"); toast(id + " disabled"); renderView(); }
  function release() { const why = E.canRelease(S.persona); if (why) { $("relMsg").textContent = why; toast(why); log("Blocked: release scorecards. " + why, "block"); return; } S.released = { who: S.persona, at: now() }; log("Released scorecards to 9 department leaders", "rel"); toast("Released to 9 leaders"); renderView(); }

  // ------------------------------------------------------------------ why
  function why(k) {
    if (k === "points") {
      openDialog("Why Engineering outranks Sales", `<p>Counting departed accounts treats a CRM login like a domain admin. Risk points weight each account by what it can do.</p><table><tr><th>Access</th><th>Points each</th><th>Sales</th><th>Engineering</th></tr>${D.tiers.map((t) => { const c = (id) => D.accounts.filter((a) => a.dept === id && a.tier === t.id).length; return `<tr><td>${esc(t.label)}</td><td class="n">${t.weight}</td><td class="n">${c("SAL")}</td><td class="n">${c("ENG")}</td></tr>`; }).join("")}<tr><td><b>Risk points</b></td><td></td><td class="n"><b>${E.RES.SAL.points}</b></td><td class="n"><b>${E.RES.ENG.points}</b></td></tr></table><p>Engineering also has ${fmt1(E.RES.ENG.unreviewed_pct)}% of its privileged holders unreviewed and ${E.DEPT.ENG.movers} movers who kept old access.</p>`);
    } else {
      const d = E.DEPT[S.dept], r = E.RES[S.dept];
      openDialog("How " + d.name + "'s score is built", `<p>Start at 100 and take off four things. Higher is better.</p><table><tr><th>Deduction</th><th>Input</th><th>Weight</th><th>Points</th></tr><tr><td>Departed accounts</td><td class="n">${r.points} risk pts</td><td class="n">× ${D.weights.departed_points}</td><td class="n">${fmt1(r.parts.departed)}</td></tr><tr><td>Unreviewed privileged</td><td class="n">${fmt1(r.unreviewed_pct)}%</td><td class="n">× ${D.weights.unreviewed_pct}</td><td class="n">${fmt1(r.parts.unreviewed)}</td></tr><tr><td>Movers who kept access</td><td class="n">${d.movers}</td><td class="n">× ${D.weights.movers}</td><td class="n">${fmt1(r.parts.movers)}</td></tr><tr><td>Median days to disable</td><td class="n">${d.median_days_to_disable}</td><td class="n">× ${D.weights.median_days}</td><td class="n">${fmt1(r.parts.days)}</td></tr></table><p>100 − ${fmt1(r.parts.departed + r.parts.unreviewed + r.parts.movers + r.parts.days)} = ${fmt1(E.R1(r.raw))}, rounded to <b>${r.score}</b>: grade <b>${r.grade}</b> (A 90+, B 75+, C 60+, D 50+, F below 50).</p>`);
    }
    log("Opened Why? (" + (k === "points" ? "risk points" : "score") + ")");
  }

  // ------------------------------------------------------------------ shared
  function openSheet(id) { document.querySelectorAll(".sheet.open").forEach((s) => s.classList.remove("open")); $(id).classList.add("open"); $(id).setAttribute("aria-hidden", "false"); }
  function openDialog(title, html) { $("dlgTitle").textContent = title; $("dlgBody").innerHTML = html; $("dlgWrap").classList.add("open"); $("dlgWrap").setAttribute("aria-hidden", "false"); }
  function closeAll() { document.querySelectorAll(".sheet.open").forEach((s) => { s.classList.remove("open"); s.setAttribute("aria-hidden", "true"); }); $("dlgWrap").classList.remove("open"); $("dlgWrap").setAttribute("aria-hidden", "true"); hideTip(); }
  function renderLog() { $("logCount").textContent = S.log.length; $("logList").innerHTML = S.log.map((l) => `<li class="${l.kind}"><div class="w">${l.t} · ${esc(l.who)}</div>${esc(l.what)}</li>`).join("") || '<li class="muted">Nothing yet.</li>'; }
  function renderChecks() { const r = E.checks(), ok = r.filter((c) => c.ok).length; $("checkCount").textContent = ok + "/" + r.length; $("checkCount").classList.toggle("bad", ok !== r.length); $("checksSub").textContent = ok + " of " + r.length + " pass"; $("checksList").innerHTML = r.map((c) => `<div class="ck"><span class="id">${c.id}</span><span class="nm">${esc(c.name)}</span><span class="res">${c.ok ? '<span class="pass">Pass</span>' : '<span class="fail">Fail</span>'}</span><span class="ex">Expected: ${esc(c.expect)}</span><span class="gt">Got: ${esc(c.got)}</span></div>`).join(""); return r; }
  const tip = $("tip");
  function showTipFor(el) { const t = el.getAttribute("data-tip"); if (!t) return; tip.textContent = t; tip.classList.add("show"); const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight; const x = Math.min(innerWidth - w - 8, Math.max(8, r.left + r.width / 2 - w / 2)); let y = r.bottom + 8; if (y + h > innerHeight - 40) y = r.top - h - 8; tip.style.left = x + "px"; tip.style.top = Math.max(8, y) + "px"; }
  function hideTip() { tip.classList.remove("show"); }
  const VIEWS = ["score", "dept", "cause", "act"];
  function setView(v) { S.view = v; document.querySelectorAll(".tab").forEach((t) => { const on = t.dataset.view === v; t.classList.toggle("active", on); t.setAttribute("aria-selected", on); }); document.querySelectorAll(".view").forEach((s) => s.classList.toggle("active", s.id === "view-" + v)); hideTip(); renderView(); }
  function renderView() { renderStrip(); $("deptTab").textContent = E.DEPT[leader() ? "ENG" : S.dept].name; ({ score: renderScore, dept: renderDept, cause: renderCause, act: renderAct })[S.view](); }
  function bind() {
    $("persona").innerHTML = PERSONAS.map((p) => `<option value="${p.id}">${p.label}</option>`).join("");
    $("persona").value = S.persona;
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
      const so = el.closest("[data-sort]"); if (so) { S.sort = so.dataset.sort; log("Sorted by " + (S.sort === "score" ? "score" : "departed accounts")); renderView(); return; }
      const w = el.closest("[data-why]"); if (w) { why(w.dataset.why); return; }
      const dp = el.closest("[data-dept]"); if (dp && !dp.disabled) { if (leader() && dp.dataset.dept !== "ENG") return; S.dept = dp.dataset.dept; setView("dept"); return; }
      const cf = el.closest("[data-confirm]"); if (cf) { confirm(cf.dataset.confirm); return; }
      const cs = el.closest("[data-ciso]"); if (cs) { cisoOk(cs.dataset.ciso); return; }
      const ds = el.closest("[data-disable]"); if (ds) { disable(ds.dataset.disable); return; }
      if (el.closest("#relBtn")) { release(); return; }
    });
    document.addEventListener("keydown", (e) => {
      const el = e.target;
      if (e.key === "Escape") { closeAll(); return; }
      if ((e.key === "Enter" || e.key === " ") && el.matches && el.matches("[data-dept]")) { e.preventDefault(); el.dispatchEvent(new MouseEvent("click", { bubbles: true })); return; }
      if (/input|textarea|select/i.test(el.tagName)) return;
      if (e.key >= "1" && e.key <= "4") setView(VIEWS[+e.key - 1]);
      if (e.key === "p" || e.key === "P") togglePresenter();
    });
    document.addEventListener("mouseover", (e) => { const el = e.target.closest("[data-tip]"); if (el) showTipFor(el); });
    document.addEventListener("mouseout", (e) => { const el = e.target.closest("[data-tip]"); if (el && !el.contains(e.relatedTarget)) hideTip(); });
    document.addEventListener("focusin", (e) => { const el = e.target.closest("[data-tip]"); if (el) showTipFor(el); else hideTip(); });
    document.addEventListener("focusout", hideTip);
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(renderView, 120); });
  }
  function togglePresenter() { document.body.classList.toggle("presenter"); log("Presenter mode " + (document.body.classList.contains("presenter") ? "on" : "off")); setTimeout(renderView, 60); }
  function reset() { const p = S.persona; S = fresh(); S.persona = p; $("persona").value = p; closeAll(); renderLog(); setView("score"); log("Reset: approvals, disables, and the release cleared"); toast("Reset"); }

  bind(); renderLog();
  const rc0 = renderChecks();
  setView("score");
  log(`Opened Leaver Watch; ${rc0.filter((x) => x.ok).length} of ${rc0.length} checks pass`);
  window.BC06App = { state: () => S, setView, sort: (s) => { S.sort = s; renderView(); }, dept: (id) => { S.dept = id; setView("dept"); }, why, confirm, cisoOk, disable, release, persona: (p) => { S.persona = p; $("persona").value = p; renderView(); }, reset };
})();
