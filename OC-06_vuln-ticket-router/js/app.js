/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* OC-06 Dispatch · app. All hosts, CVE numbers, people, and teams are fictional. Fix guidance is drafted by a simulated AI. */
(function () {
  "use strict";
  const E = window.OC06Engine.build(window.OC06);
  const D = E.D;
  const { pl } = window.OC06Engine;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const now = () => new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const PERSONAS = [{ id: "triage", label: "Vulnerability triage lead · Nadia Cole" }, { id: "plat", label: "Platform lead · Kenji Mori" }, { id: "infra", label: "Infrastructure lead · Marcus Lee" }, { id: "secops", label: "Head of security operations · Lena Fischer" }];
  const pLabel = (id) => PERSONAS.find((p) => p.id === id).label;
  const pName = (id) => pLabel(id).split(" · ")[1];
  const REASONS = ["We don't patch this host", "Another team owns the code", "Covered by an existing change"];
  const TCOL = { PLAT: "#B5F23D", WEB: "#7DD3FC", PAY: "#C4B5FD", DATA: "#FDE68A", NET: "#FCA5A5", INFRA: "#B4BCC2", EUC: "#86EFAC", TRIAGE: "#FDBA74" };
  const fmtDate = (iso) => { const [y, m, d] = iso.split("-").map(Number); return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1] + " " + d + (y !== 2026 ? ", " + y : ""); };

  const fresh = () => ({ view: "inbox", persona: "triage", fam: "F1", find: "V-001", queue: "PLAT", tkey: null, created: false, tk: {}, rcs: [], log: [] });
  let S = fresh();
  function log(what, kind) { S.log.unshift({ t: now(), who: pLabel(S.persona), what, kind: kind || "" }); renderLog(); }
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }
  const tState = (k) => S.tk[k.key] || { team: k.team, status: S.created ? "open" : "draft" };
  const curTeam = (k) => tState(k).team;

  function renderStrip() {
    const p1 = E.T.filter((t) => t.priority === "P1"), acc = E.T.filter((t) => tState(t).status === "accepted").length;
    $("strip").innerHTML = [
      `<div class="st" data-tip="This week's scanner findings, after OC-03's enrichment."><span class="v">${E.SUM.findings}</span><span class="l">Findings</span><span class="s">9 fixes, ${D.assets.length} assets</span></div>`,
      `<div class="st good" data-tip="One ticket per team and fix, instead of one per finding."><span class="v">${E.SUM.tickets}</span><span class="l">Tickets</span><span class="s">in ${E.SUM.queues} queues</span></div>`,
      `<div class="st bad" data-tip="Findings the scanner's default rule (subnet owner) would send to a team that can't fix them."><span class="v">${E.SUM.misrouted}</span><span class="l">Misrouted by default</span><span class="s">${E.SUM.days_lost} days lost</span></div>`,
      `<div class="st bad" data-tip="${esc(p1.map((t) => t.key + ": " + E.FAM[t.family].title).join(" · "))}"><span class="v">${p1.length}</span><span class="l">P1 tickets</span><span class="s">due ${fmtDate(p1[0].due)}</span></div>`,
      `<div class="st amber" data-tip="Findings with no owner: the owner left. Triage finds the new owner."><span class="v">${E.SUM.per_team.TRIAGE.router}</span><span class="l">To triage</span><span class="s">owner left</span></div>`,
      `<div class="st ${S.created ? "sky" : ""}" data-tip="Tickets are created only when the triage lead approves the batch. Teams then accept or reassign."><span class="v">${S.created ? acc + "/" + E.T.length : "Draft"}</span><span class="l">${S.created ? "Accepted" : "Batch"}</span><span class="s">${S.created ? "tickets created" : "waiting for triage lead"}</span></div>`,
    ].join("");
  }

  // ------------------------------------------------------------------ findings
  function renderInbox() {
    $("fams").innerHTML = D.families.map((f) => { const fs = E.F.filter((x) => x.family === f.id), teams = [...new Set(fs.map((x) => x.team))], wrong = fs.filter((x) => x.team !== x.default).length;
      return `<li class="${S.fam === f.id ? "on" : ""}" data-fam="${f.id}" tabindex="0"><span class="t">${esc(f.title)}</span><span class="n">${fs.length}</span><span class="m">${teams.map((t) => `<span class="chip" style="color:${TCOL[t]}">${esc(E.TEAM[t].name)}</span>`).join("")}${wrong ? `<span class="chip rose">${wrong} misrouted by default</span>` : ""}</span></li>`; }).join("");
    const fam = E.FAM[S.fam], fs = E.F.filter((x) => x.family === S.fam);
    $("famTitle").textContent = fam.title;
    $("famSub").textContent = [fam.cve, fam.severity, fam.kev ? "known exploited" : ""].filter(Boolean).join(" · ");
    $("ftable").innerHTML = `<table class="ft"><thead><tr><th>Finding</th><th>Asset</th><th>Routed to</th><th>Rule</th><th>Scanner default</th></tr></thead><tbody>${fs.map((f) => { const a = E.ASSET[f.asset], wrong = f.team !== f.default;
      return `<tr class="${S.find === f.id ? "on" : ""}" data-find="${f.id}" tabindex="0"><td class="h">${f.id}</td><td class="h">${esc(a.host)}${a.internet ? ' <span class="chip rose" data-tip="Internet-facing">internet</span>' : ""}</td><td class="to">${esc(E.TEAM[f.team].name)}</td><td><span class="chip lav" data-tip="${esc(E.RULE[f.rule].title)}">${f.rule}</span></td><td class="${wrong ? "was" : "same"}">${esc(E.TEAM[f.default].name)}</td></tr>`; }).join("")}</tbody></table>`;
    renderExplain();
  }
  function renderExplain() {
    const f = E.FIND[S.find]; if (!f) { $("explain").innerHTML = ""; return; }
    const x = E.explainRoute(f), a = E.ASSET[f.asset], tk = E.T.find((t) => t.findings.includes(f.id));
    $("explain").innerHTML = `<div class="card-h">Why this team <div class="spacer"></div><button class="why" data-whyf="${f.id}">Why?</button></div><div class="ex-b">
      <div class="tbig">${esc(E.TEAM[f.team].name)}</div>
      <p>${esc(x.why)}</p>
      <div class="route"><span class="k">Finding</span><span class="mono">${f.id} · ${esc(a.host)}</span><span class="k">Rule</span><span>${x.rule.id}: ${esc(x.rule.title)}</span><span class="k">Ticket</span><span class="mono">${tk.key} · <span class="pr ${tk.priority}">${tk.priority}</span> · due ${fmtDate(tk.due)}</span><span class="k">Default</span><span class="${x.wrongBefore ? "bad" : ""}">${esc(x.before)}${x.wrongBefore ? ": can't fix it" : ": right team"}</span></div>
      ${x.wrongBefore ? `<p class="note">Last quarter, a misrouted ticket waited a median ${D.median_days_lost} days before the right team picked it up.</p>` : ""}
      <button class="btn sm" style="align-self:flex-start" data-goticket="${tk.key}">Open ${tk.key}</button></div>`;
  }
  function whyFinding(id) {
    const f = E.FIND[id], x = E.explainRoute(f), a = E.ASSET[f.asset];
    const steps = D.rules.map((r) => { const hit = r.id === f.rule, before = D.rules.findIndex((y) => y.id === r.id) < D.rules.findIndex((y) => y.id === f.rule); return `<li style="color:${hit ? "var(--lime)" : before ? "var(--dim)" : "var(--dim)"}">${r.id} ${esc(r.title)}${hit ? " ← matches" : before ? " · doesn't apply" : ""}</li>`; }).join("");
    openDialog("Why " + E.TEAM[f.team].name, `<p><b>${f.id}</b> on <span class="mono">${esc(a.host)}</span>: ${esc(x.fam.title)}.</p><ol style="margin:0;padding-left:20px">${steps}</ol><p>${esc(x.rule.text)}</p><p>${esc(x.why)}</p><p class="note">The scanner's default would send it to ${esc(x.before)}${x.wrongBefore ? ", which can't make this change." : ", which is right this time."}</p>`);
    log("Opened Why? for " + f.id);
  }

  // ------------------------------------------------------------------ before vs after
  function renderFlow() {
    const g = $("sankey"); g.innerHTML = "";
    const W = Math.max(480, g.clientWidth - 28), H = Math.max(300, g.clientHeight - 8), nw = 14, gap = 10, L = 150, R = 190;
    const left = ["INFRA", "EUC", "NET"], right = ["PLAT", "WEB", "PAY", "DATA", "NET", "INFRA", "EUC", "TRIAGE"];
    const lc = (t) => E.F.filter((f) => f.default === t).length, rc = (t) => E.F.filter((f) => f.team === t).length;
    const top = 26, k = (H - top - gap * (right.length - 1) - 6) / E.F.length;
    let y = top; const LP = {}; const lgap = (H - top - 6 - E.F.length * k) / (left.length - 1);
    left.forEach((t) => { LP[t] = { y, h: lc(t) * k, off: 0 }; y += lc(t) * k + lgap; });
    y = top; const RP = {}; right.forEach((t) => { RP[t] = { y, h: rc(t) * k, off: 0 }; y += rc(t) * k + gap; });
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Scanner default team to router team">`;
    const x1 = L, x2 = W - R;
    left.forEach((lt) => right.forEach((rt) => {
      const n = E.F.filter((f) => f.default === lt && f.team === rt).length; if (!n) return;
      const h = n * k, ya = LP[lt].y + LP[lt].off + h / 2, yb = RP[rt].y + RP[rt].off + h / 2; LP[lt].off += h; RP[rt].off += h;
      const mx = (x1 + nw + x2) / 2, ok = lt === rt;
      s += `<path class="link" d="M${x1 + nw},${ya} C${mx},${ya} ${mx},${yb} ${x2},${yb}" stroke="${ok ? "#B5F23D" : "#FCA5A5"}" stroke-width="${Math.max(1.5, h)}" data-tip="${esc(pl(n, "finding", "findings") + ": scanner default " + E.TEAM[lt].name + " → " + E.TEAM[rt].name + (ok ? " (same team)" : " (misrouted by default)"))}"/>`;
    }));
    left.forEach((t) => { const p = LP[t]; s += `<rect x="${x1}" y="${p.y}" width="${nw}" height="${p.h}" rx="3" fill="#ECEFF1"/><text class="lbl" x="${x1 - 10}" y="${p.y + p.h / 2 - 2}" text-anchor="end">${esc(E.TEAM[t].name)}</text><text x="${x1 - 10}" y="${p.y + p.h / 2 + 14}" text-anchor="end" class="val">${lc(t)}</text>`; });
    right.forEach((t) => { const p = RP[t]; s += `<rect x="${x2}" y="${p.y}" width="${nw}" height="${p.h}" rx="3" fill="${TCOL[t]}"/><text class="lbl" x="${x2 + nw + 10}" y="${p.y + p.h / 2 + 4}">${esc(E.TEAM[t].name)} <tspan class="val" style="fill:var(--muted)">${rc(t)}</tspan></text>`; });
    s += `<text x="${x1 + nw}" y="14" text-anchor="end" style="font-size:11.5px">SCANNER DEFAULT</text><text x="${x2}" y="14" style="font-size:11.5px">ROUTER</text>`;
    g.innerHTML = s + "</svg>";
    $("lost").innerHTML = `<div class="k">Misrouted by the scanner's default</div><div class="v">${E.SUM.misrouted} of ${E.SUM.findings}</div><p>Infrastructure would get ${E.SUM.per_team.INFRA.default} findings and can fix ${E.SUM.per_team.INFRA.router}. At last quarter's median of ${D.median_days_lost} days per bounce, that's <b style="color:var(--rose)">${E.SUM.days_lost} days</b> of exposure before work starts.</p>`;
    $("teamTable").innerHTML = `<table><tr><th>Team</th><th>Default</th><th>Router</th><th>Tickets</th></tr>${right.map((t) => { const p = E.SUM.per_team[t]; return `<tr><td>${esc(E.TEAM[t].name)}</td><td class="${p.default > p.router ? "over" : p.default < p.router ? "under" : ""}">${p.default}</td><td>${p.router}</td><td>${p.tickets}</td></tr>`; }).join("")}</table>`;
  }

  // ------------------------------------------------------------------ tickets
  function renderTickets() {
    const acc = E.T.filter((t) => tState(t).status === "accepted").length;
    $("batch").innerHTML = S.created ? `<span class="state ok">Created by ${esc(pName("triage"))}</span><span class="note">${acc} of ${E.T.length} accepted</span>` : `<span class="msg" id="batchMsg"></span><button class="btn primary" id="createBtn" data-tip="Creates all ${E.T.length} tickets in the team queues (simulated). Triage lead only.">Create ${E.T.length} tickets</button>`;
    $("tkSub").textContent = S.created ? "Tickets are live in each team's queue. The owning lead accepts or reassigns." : "Draft: nothing is in any queue until the triage lead creates the batch.";
    const teams = ["PLAT", "WEB", "PAY", "DATA", "NET", "INFRA", "EUC", "TRIAGE"];
    $("queues").innerHTML = teams.map((t) => { const n = E.T.filter((k) => curTeam(k) === t).length; return `<li class="${S.queue === t ? "on" : ""}" data-queue="${t}" tabindex="0"><span class="nm" style="color:${TCOL[t]}">${esc(E.TEAM[t].name)}</span><span class="q">${E.TEAM[t].queue} · ${esc(E.TEAM[t].lead)}</span><span class="n">${n}</span></li>`; }).join("");
    const list = E.T.filter((k) => curTeam(k) === S.queue).sort((a, b) => a.priority.localeCompare(b.priority));
    $("qTitle").textContent = E.TEAM[S.queue].name + " · " + pl(list.length, "ticket", "tickets");
    if (!S.tkey || !list.find((k) => k.key === S.tkey)) S.tkey = list[0] ? list[0].key : null;
    $("tks").innerHTML = list.map((k) => { const st = tState(k); return `<li class="${S.tkey === k.key ? "on" : ""}" data-tkey="${k.key}" tabindex="0"><span class="k">${k.key}</span><span></span><span class="pr ${k.priority}">${k.priority}</span><span class="t">${esc(E.FAM[k.family].title)}</span><span class="m"><span>${E.assetText(k.findings.length)}</span><span>due ${fmtDate(k.due)}</span>${stateChip(st)}</span></li>`; }).join("") || `<li style="cursor:default"><span class="t muted">No tickets.</span></li>`;
    renderTicket();
  }
  function stateChip(st) { return st.status === "draft" ? `<span class="state">Draft</span>` : st.status === "accepted" ? `<span class="state ok">Accepted</span>` : st.status === "moved" ? `<span class="state moved">Reassigned</span>` : `<span class="state wait">Waiting</span>`; }
  function renderTicket() {
    const k = E.T.find((t) => t.key === S.tkey); if (!k) { $("ticket").innerHTML = `<div class="empty">Pick a ticket.</div>`; return; }
    const fam = E.FAM[k.family], st = tState(k), assets = k.findings.map((id) => E.ASSET[E.FIND[id].asset]), team = curTeam(k);
    const owner = assets.length === 1 ? assets[0].owner : null, left = owner && (D.people[owner] || {}).status === "Left the company";
    const others = ["PLAT", "WEB", "PAY", "DATA", "NET", "INFRA", "EUC", "TRIAGE"].filter((t) => t !== team);
    $("ticket").innerHTML = `<div class="card-h"><span class="mono" style="color:var(--sky)">${k.key}</span><span class="pr ${k.priority}">${k.priority}</span><div class="spacer"></div>${stateChip(st)}</div>
      <div class="tk-b"><p style="font-weight:700;font-size:15px">${esc(fam.title)}</p>
      <div class="meta"><span class="k">Queue</span><span>${esc(E.TEAM[team].name)} (${esc(E.TEAM[team].lead)})</span><span class="k">Due</span><span>${fmtDate(k.due)} · ${D.sla[k.priority]}-day SLA</span><span class="k">Why ${k.priority}</span><span>${esc(fam.severity + (fam.kev ? ", known exploited" : "") + (assets.some((a) => a.internet) ? ", internet-facing asset" : ", internal only"))}</span>${fam.cve ? `<span class="k">CVE</span><span class="mono">${fam.cve}</span>` : ""}${left ? `<span class="k">Owner</span><span style="color:var(--amber)">${esc(owner)} left; suggested ${esc(D.people[owner].manager)}</span>` : ""}</div>
      <div class="assets">${assets.map((a) => `<span class="a ${a.internet ? "net" : ""}" data-tip="${esc(a.owner + (a.internet ? " · internet-facing" : ""))}">${esc(a.host)}</span>`).join("")}</div>
      <div class="guide"><div style="display:flex;gap:8px;align-items:center;margin-bottom:4px"><b>How to fix</b><span class="sim-tag" data-tip="Drafted by a simulated AI from the scanner's fix data. No model is called.">drafted · simulated</span></div><ol>${fam.guide.map((g) => `<li>${esc(g)}</li>`).join("")}</ol></div></div>
      <div class="tk-f">${!S.created ? `<span class="note">Draft. The triage lead creates the batch first.</span>` : st.status === "accepted" ? `<span class="state ok">Accepted by ${esc(pName(st.by))}</span>` : `<button class="btn primary" id="acceptBtn">Accept</button><select class="sel" id="reTeam" aria-label="Reassign to">${others.map((t) => `<option value="${t}">${esc(E.TEAM[t].name)}</option>`).join("")}</select><select class="sel" id="reWhy" aria-label="Reason">${REASONS.map((r) => `<option>${esc(r)}</option>`).join("")}</select><button class="btn" id="reBtn">Reassign</button>`}<span class="msg" id="tkMsg"></span></div>`;
  }
  function createBatch() {
    const why = E.canCreate(S.persona);
    if (why) { if ($("batchMsg")) $("batchMsg").textContent = why; toast(why); log("Blocked: create tickets. " + why, "block"); return; }
    S.created = true; log("Created " + E.T.length + " tickets in " + E.SUM.queues + " queues (simulated)", "approve"); toast(E.T.length + " tickets created"); renderView();
  }
  function accept(key) {
    const k = E.T.find((t) => t.key === key), why = E.canAct(curTeam(k), S.persona);
    if (why) { $("tkMsg").textContent = why; toast(why); log("Blocked: accept " + key + ". " + why, "block"); return; }
    S.tk[key] = Object.assign(tState(k), { status: "accepted", by: S.persona }); log("Accepted " + key + " in " + E.TEAM[curTeam(k)].name, "approve"); toast(key + " accepted"); renderView();
  }
  function reassign(key, to, reason) {
    const k = E.T.find((t) => t.key === key), from = curTeam(k), why = E.canAct(from, S.persona);
    if (why) { $("tkMsg").textContent = why; toast(why); log("Blocked: reassign " + key + ". " + why, "block"); return; }
    S.tk[key] = { team: to, status: "moved", by: S.persona };
    const hosts = k.findings.map((id) => E.ASSET[E.FIND[id].asset].host);
    S.rcs.push({ id: "RC-" + (S.rcs.length + 1), text: "Route “" + E.FAM[k.family].title + "” on " + hosts.slice(0, 3).join(", ") + (hosts.length > 3 ? " and " + (hosts.length - 3) + " more" : "") + " to " + E.TEAM[to].name + ", not " + E.TEAM[from].name, reason, by: S.persona, state: "open" });
    log("Reassigned " + key + " from " + E.TEAM[from].name + " to " + E.TEAM[to].name + ": " + reason + ". Rule change RC-" + S.rcs.length + " suggested", "req");
    toast(key + " → " + E.TEAM[to].name); S.queue = to; S.tkey = key; renderView();
  }

  // ------------------------------------------------------------------ rules
  function renderRules() {
    $("rules").innerHTML = D.rules.map((r) => `<li><span class="id">${r.id}</span><span class="t">${esc(r.title)}</span><span class="h">${E.SUM.rule_hits[r.id]}<small>${E.SUM.rule_hits[r.id] === 1 ? "finding" : "findings"}</small></span><span class="d">${esc(r.text)}</span></li>`).join("");
    const open = S.rcs.filter((r) => r.state === "open").length;
    $("rcSub").textContent = S.rcs.length ? pl(open, "waiting", "waiting") : "none yet";
    $("rcs").innerHTML = S.rcs.length ? S.rcs.map((r) => `<li><div style="display:flex;gap:8px;align-items:center"><span class="mono" style="color:var(--lav)">${r.id}</span><div class="spacer"></div>${r.state === "open" ? `<span class="state wait">Waiting</span>` : r.state === "approved" ? `<span class="state ok">Approved by ${esc(pName(r.decidedBy))}</span>` : `<span class="state">Rejected by ${esc(pName(r.decidedBy))}</span>`}</div><span class="t">${esc(r.text)}</span><span class="by">Reason: ${esc(r.reason)} · suggested by ${esc(pLabel(r.by))}</span>${r.state === "open" ? `<span class="ra"><button class="btn sm" data-rc="${r.id}" data-ok="0">Reject</button><button class="btn sm primary" data-rc="${r.id}" data-ok="1">Approve</button><span class="msg" id="rcm-${r.id}"></span></span>` : ""}</li>`).join("") : `<li><span class="note">When a team lead reassigns a ticket, the router suggests a rule change here. The head of security operations approves it; the person who suggested it can't.</span></li>`;
  }
  function decideRc(id, ok) {
    const r = S.rcs.find((x) => x.id === id), why = E.canApproveRule(r, S.persona);
    if (why) { const m = $("rcm-" + id); if (m) m.textContent = why; toast(why); log("Blocked: decide " + id + ". " + why, "block"); return; }
    r.state = ok ? "approved" : "rejected"; r.decidedBy = S.persona; log((ok ? "Approved " : "Rejected ") + id + ": " + r.text, ok ? "approve" : "block"); renderView();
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
  const VIEWS = ["inbox", "flow", "tickets", "rules"];
  function setView(v) { S.view = v; document.querySelectorAll(".tab").forEach((t) => { const on = t.dataset.view === v; t.classList.toggle("active", on); t.setAttribute("aria-selected", on); }); document.querySelectorAll(".view").forEach((s) => s.classList.toggle("active", s.id === "view-" + v)); hideTip(); renderView(); }
  function renderView() { renderStrip(); ({ inbox: renderInbox, flow: renderFlow, tickets: renderTickets, rules: renderRules })[S.view](); }
  function openTicket(key) { const k = E.T.find((t) => t.key === key); S.queue = curTeam(k); S.tkey = key; setView("tickets"); }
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
      const fm = el.closest("[data-fam]"); if (fm) { S.fam = fm.dataset.fam; S.find = E.F.find((f) => f.family === S.fam).id; renderView(); return; }
      const wf = el.closest("[data-whyf]"); if (wf) { whyFinding(wf.dataset.whyf); return; }
      const fd = el.closest("[data-find]"); if (fd) { S.find = fd.dataset.find; renderView(); return; }
      const gt = el.closest("[data-goticket]"); if (gt) { openTicket(gt.dataset.goticket); return; }
      const qu = el.closest("[data-queue]"); if (qu) { S.queue = qu.dataset.queue; S.tkey = null; renderView(); return; }
      const tk = el.closest("[data-tkey]"); if (tk) { S.tkey = tk.dataset.tkey; renderView(); return; }
      if (el.closest("#createBtn")) { createBatch(); return; }
      if (el.closest("#acceptBtn")) { accept(S.tkey); return; }
      if (el.closest("#reBtn")) { reassign(S.tkey, $("reTeam").value, $("reWhy").value); return; }
      const rc = el.closest("[data-rc]"); if (rc) { decideRc(rc.dataset.rc, rc.dataset.ok === "1"); return; }
    });
    document.addEventListener("keydown", (e) => {
      const el = e.target;
      if (e.key === "Escape") { closeAll(); return; }
      if ((e.key === "Enter" || e.key === " ") && el.matches && el.matches("[data-fam], [data-find], [data-queue], [data-tkey]")) { e.preventDefault(); el.click(); return; }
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
  function reset() { const p = S.persona; S = fresh(); S.persona = p; $("persona").value = p; closeAll(); renderLog(); setView("inbox"); log("Reset: batch, decisions, and rule changes cleared"); toast("Reset"); }

  bind(); renderLog();
  const rc0 = renderChecks();
  setView("inbox");
  log(`Opened Dispatch; ${rc0.filter((x) => x.ok).length} of ${rc0.length} checks pass`);
  window.OC06App = { state: () => S, setView, fam: (f) => { S.fam = f; S.find = E.F.find((x) => x.family === f).id; renderView(); }, find: (id) => { S.find = id; renderView(); }, whyFinding, openTicket, queue: (q) => { S.queue = q; S.tkey = null; renderView(); }, createBatch, accept, reassign, decideRc, persona: (p) => { S.persona = p; $("persona").value = p; renderView(); }, reset };
})();
