/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* BC-09 Phish Report · app. All people, departments, and results are fictional. Next steps are drafted by a simulated AI. */
(function () {
  "use strict";
  const E = window.BC09Engine.build(window.BC09);
  const D = E.D, SUM = E.SUM;
  const { pl, fmtPct } = window.BC09Engine;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const now = () => new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const n = (x) => x.toLocaleString("en-US");
  const PERSONAS = [{ id: "aware", label: "Awareness lead · Mia Chen" }, { id: "hr", label: "HR business partner · Jordan Ellis" }, { id: "ciso", label: "CISO · Dev Mehta" }, { id: "fin", label: "VP Finance · Carla Ortiz" }];
  const pLabel = (id) => PERSONAS.find((p) => p.id === id).label;
  const pName = (id) => pLabel(id).split(" · ")[1];
  const TCOL = { approver: "#FF5A1F", admin: "#8E5BA8", executive: "#3B6E8F", standard: "#C9C2B3" };
  const C = SUM.company, st = (id) => E.stat(id), dept = (id) => E.DEPT[id];
  const VIEWS = ["overview", "depts", "dept", "steps", "report"];

  // ------------------------------------------------------------------ state
  const fresh = () => ({ view: "overview", persona: "aware", dept: "FIN", rank: "click", steps: {}, released: {}, page: "FIN", log: [] });
  let S = fresh();
  function log(what, kind) { S.log.unshift({ t: now(), who: pLabel(S.persona), what, kind: kind || "" }); renderLog(); }
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }
  const approvedCount = () => D.steps.filter((s) => E.stepStatus(s, S.steps) === "approved").length;

  // ------------------------------------------------------------------ strip
  function renderStrip() {
    const priv = SUM.depts.reduce((t, p) => t + p.privileged_creds, 0);
    $("strip").innerHTML = [
      `<div class="st" data-tip="4 campaigns × 4,200 employees. Everyone got every campaign."><span class="v">${n(C.sent)}</span><span class="l">Emails sent</span><span class="s">4 campaigns, Oct–Nov</span></div>`,
      `<div class="st" data-tip="${esc(n(C.clicked) + " clicks out of " + n(C.sent) + " emails.")}"><span class="v">${fmtPct(C.click_pct)}</span><span class="l">Clicked</span><span class="s">${n(C.clicked)} clicks</span></div>`,
      `<div class="st hot" data-tip="${esc("Typed a password into the fake sign-in page. " + priv + " of them were payment approvers, IT admins, or executives.")}"><span class="v">${C.creds}</span><span class="l">Passwords entered</span><span class="s">${priv} from privileged people</span></div>`,
      `<div class="st blue" data-tip="${esc(n(C.reported) + " reports with the report button. Median time to report: " + D.company_median_report_min + " minutes.")}"><span class="v">${fmtPct(C.report_pct)}</span><span class="l">Reported</span><span class="s">median ${D.company_median_report_min} min</span></div>`,
      `<div class="st" data-tip="Clicked in 3 or more of the 4 campaigns. Leaders see the count; only HR sees IDs."><span class="v">${C.repeat}</span><span class="l">Repeat clickers</span><span class="s">3+ of 4 campaigns</span></div>`,
      `<div class="st" data-tip="Next steps approved, and one-pagers released to department leaders."><span class="v">${approvedCount()}/${D.steps.length}</span><span class="l">Steps approved</span><span class="s">${Object.keys(S.released).length} of ${D.depts.length} reports released</span></div>`,
    ].join("");
  }

  // ------------------------------------------------------------------ overview
  function renderOverview() {
    const fin = st("FIN"), fd = dept("FIN");
    $("lead").innerHTML = `<div class="kick">Q4 2026 · ${n(D.depts.reduce((t, d) => t + d.headcount, 0))} employees · 4 campaigns</div>
      <h2>Finance clicks least. It lost the passwords that matter most.</h2>
      <p>Finance clicked ${fmtPct(fin.click_pct)} of the time, against ${fmtPct(C.click_pct)} company-wide: ${ordinal(fin.click_rank)} of ${D.depts.length}. But ${fd.cred_tiers.approver} of its ${fin.creds} password entries came from <b>payment approvers</b>, the people who can release money. Weighted by what each account can do, Finance ranks first.</p>
      <div class="cmp2"><div><div class="ch">By click rate</div><ol>${SUM.by_click.slice(0, 5).map((id) => `<li class="${id === "FIN" ? "fin" : ""}"><span>${esc(dept(id).name)}</span><span class="num">${fmtPct(st(id).click_pct)}</span></li>`).join("")}<li class="fin more"><span>Finance</span><span class="num">7th</span></li></ol></div>
      <div><div class="ch">By password risk</div><ol>${SUM.by_risk.slice(0, 5).map((id) => `<li class="${id === "FIN" ? "fin" : ""}"><span>${esc(dept(id).name)}</span><span class="num">${st(id).risk} pts</span></li>`).join("")}</ol></div></div>
      <div class="pair"><div class="box"><div class="k">Finance click rate</div><div class="v">${fmtPct(fin.click_pct)}</div><div class="s">company ${fmtPct(C.click_pct)} · ${ordinal(fin.click_rank)} of 9</div></div>
      <div class="box hot" data-tip="Payment approvers who typed their password into a fake sign-in page this quarter."><div class="k">Payment approvers who entered a password</div><div class="v">${fd.cred_tiers.approver} of ${fd.tier_headcount.approver}</div><div class="s">password risk: ${ordinal(fin.risk_rank)} of 9</div></div></div>
      <div><button class="btn primary" data-goview="depts" data-rankto="risk">See the ranking</button> <button class="why" data-why="fin">Why?</button></div>`;
    const sal = st("SAL"), K = SUM.campaigns, sup = dept("SUP");
    const F = [
      [`<b>Finance</b>: ${fmtPct(fin.click_pct)} clicked, but ${fd.cred_tiers.approver} of ${fin.creds} passwords came from payment approvers.`, "fin"],
      [`<b>Sales</b> clicks most (${fmtPct(sal.click_pct)}) and reports most (${fmtPct(sal.report_pct)}).`, "sales"],
      [`The <b>MFA-reset</b> lure collected ${K[1].creds} passwords: ${SUM.mfa_multiple.toFixed(1)}× each other lure's average.`, "mfa"],
      [`<b>${C.repeat} people</b> clicked in 3 or more of the 4 campaigns.`, "repeat"],
      [`<b>Customer Support</b> reports fastest: median ${pl(sup.median_report_min, "minute", "minutes")}.`, "sup"],
    ];
    $("finds").innerHTML = F.map((f, i) => `<li><span class="n">0${i + 1}</span><span>${f[0]}</span><button class="why" data-why="${f[1]}">Why?</button></li>`).join("");
    lureChart();
  }
  const ordinal = (k) => k + (k % 10 === 1 && k !== 11 ? "st" : k % 10 === 2 && k !== 12 ? "nd" : k % 10 === 3 && k !== 13 ? "rd" : "th");
  function lureChart() {
    const g = $("lureChart"); g.innerHTML = "";
    const W = Math.max(380, g.clientWidth - 24), H = Math.max(180, g.clientHeight - 10), L = 150, Rr = 110, top = 10;
    const K = SUM.campaigns, max = 25, rowH = (H - top - 18) / K.length, bh = Math.min(16, rowH * 0.26);
    const x = (v) => L + (v / max) * (W - L - Rr);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Click and report rates by lure">`;
    [0, 5, 10, 15, 20, 25].forEach((t) => { s += `<line class="grid" x1="${x(t)}" x2="${x(t)}" y1="${top}" y2="${H - 18}"/><text x="${x(t)}" y="${H - 4}" text-anchor="middle">${t}%</text>`; });
    K.forEach((k, i) => {
      const c = D.campaigns[i], y = top + i * rowH + rowH / 2, hot = i === 1;
      s += `<text class="lbl" x="0" y="${y - 3}">${esc(c.name)}</text><text x="0" y="${y + 13}">${esc(c.date.slice(5).replace("-", "/"))}</text>`;
      s += `<rect x="${L}" y="${y - bh - 1}" width="${x(k.click_pct) - L}" height="${bh}" fill="#1A1A1A" data-tip="${esc(c.name + ": " + n(k.clicked) + " clicks, " + fmtPct(k.click_pct) + " of " + n(k.sent))}"/><text class="val" x="${x(k.click_pct) + 5}" y="${y - 4}">${fmtPct(k.click_pct)}</text>`;
      s += `<rect x="${L}" y="${y + 1}" width="${x(k.report_pct) - L}" height="${bh}" fill="#3B6E8F" data-tip="${esc(c.name + ": " + n(k.reported) + " reports, " + fmtPct(k.report_pct))}"/><text class="val" x="${x(k.report_pct) + 5}" y="${y + bh - 2}" style="fill:#3B6E8F">${fmtPct(k.report_pct)}</text>`;
      s += `<text x="${W - 4}" y="${y + 5}" text-anchor="end" class="val" style="fill:${hot ? "#C63D0B" : "#1A1A1A"};font-weight:${hot ? 600 : 400}" data-tip="${esc(pl(k.creds, "password entered", "passwords entered") + " on the fake sign-in page")}">${pl(k.creds, "password", "passwords")}</text>`;
    });
    g.innerHTML = s + "</svg>";
  }

  // ------------------------------------------------------------------ departments
  function renderDepts() {
    document.querySelectorAll("[data-rank]").forEach((b) => b.classList.toggle("on", b.dataset.rank === S.rank));
    $("dSub").textContent = S.rank === "click" ? "Ranked by click rate. Switch to password risk to weight by what each account can do." : "Ranked by password risk: each entry counts by access. Finance jumps from 7th to 1st.";
    const order = S.rank === "click" ? SUM.by_click : SUM.by_risk;
    const maxV = S.rank === "click" ? 15 : 25;
    $("rank").className = "rank" + (S.rank === "risk" ? " risk" : "");
    $("rank").innerHTML = order.map((id, i) => {
      const p = st(id), d = dept(id), v = S.rank === "click" ? p.click_pct : p.risk;
      const mv = S.rank === "risk" ? p.click_rank - p.risk_rank : 0;
      return `<li class="${id === "FIN" ? "fin" : ""}" data-dept="${id}" tabindex="0" data-tip="${esc(d.name + ": " + fmtPct(p.click_pct) + " clicked, " + pl(p.creds, "password", "passwords") + " entered (" + pl(p.privileged_creds, "privileged", "privileged") + "), risk " + p.risk + ". Click for the department.")}"><span class="r">${i + 1}</span><span class="nm">${esc(d.name)}</span><span class="bar"><i style="width:${(v / maxV) * 100}%"></i></span><span class="v">${S.rank === "click" ? fmtPct(v) : v + (v === 1 ? " pt" : " pts")}</span><span class="mv ${mv > 0 ? "up" : mv < 0 ? "down" : ""}">${S.rank === "risk" && mv ? (mv > 0 ? "↑" : "↓") + Math.abs(mv) : ""}</span></li>`;
    }).join("") + `<li class="key" aria-hidden="true">Password risk points per entry: payment approver 5 · IT admin 4 · executive 3 · other staff 1</li>`;
    scatter();
  }
  function scatter() {
    const g = $("scatter"); g.innerHTML = "";
    const W = Math.max(420, g.clientWidth - 24), H = Math.max(260, g.clientHeight - 10), L = 46, B = H - 38, T = 14, Rr = 20;
    const x = (v) => L + ((v - 4) / 12) * (W - L - Rr), y = (v) => B - ((v - 8) / 26) * (B - T);
    const maxR = Math.min(34, H / 12), r = (hc) => Math.max(6, Math.sqrt(hc / 1100) * maxR);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Click rate against report rate by department">`;
    [4, 6, 8, 10, 12, 14, 16].forEach((t) => { s += `<line class="grid" x1="${x(t)}" x2="${x(t)}" y1="${T}" y2="${B}"/><text x="${x(t)}" y="${B + 16}" text-anchor="middle">${t}%</text>`; });
    [10, 15, 20, 25, 30].forEach((t) => { s += `<line class="grid" x1="${L}" x2="${W - Rr}" y1="${y(t)}" y2="${y(t)}"/><text x="${L - 8}" y="${y(t) + 4}" text-anchor="end">${t}%</text>`; });
    s += `<line class="avg" x1="${x(C.click_pct)}" x2="${x(C.click_pct)}" y1="${T}" y2="${B}"/><line class="avg" x1="${L}" x2="${W - Rr}" y1="${y(C.report_pct)}" y2="${y(C.report_pct)}"/>`;
    s += `<text x="${W - Rr}" y="${H - 6}" text-anchor="end">clicked →</text><text x="${L}" y="${T - 2}" >↑ reported</text>`;
    s += `<text x="${x(C.click_pct) + 5}" y="${T + 10}">company ${fmtPct(C.click_pct)}</text><text x="${W - Rr - 4}" y="${y(C.report_pct) - 5}" text-anchor="end">company ${fmtPct(C.report_pct)}</text>`;
    const maxRisk = Math.max(...SUM.depts.map((p) => p.risk));
    D.depts.slice().sort((a, b) => b.headcount - a.headcount).forEach((d) => {
      const p = st(d.id), cx = x(p.click_pct), cy = y(p.report_pct), rr = r(d.headcount);
      const fill = S.rank === "risk" ? `rgba(255,90,31,${(0.15 + 0.85 * p.risk / maxRisk).toFixed(2)})` : d.id === "FIN" ? "#FF5A1F" : "rgba(26,26,26,.72)";
      s += `<circle class="bub" cx="${cx}" cy="${cy}" r="${rr}" fill="${fill}" data-dept="${d.id}" tabindex="0" role="button" aria-label="${esc(d.name)}" data-tip="${esc(d.name + " (" + n(d.headcount) + " people): " + fmtPct(p.click_pct) + " clicked, " + fmtPct(p.report_pct) + " reported, password risk " + p.risk + ".")}"/>`;
      const right = d.id !== "FIN" && cx + rr + 4 + d.name.length * 7 < W - Rr;
      s += `<text class="lbl" x="${right ? cx + rr + 5 : cx - rr - 5}" y="${cy + 4}" text-anchor="${right ? "start" : "end"}" style="${d.id === "FIN" ? "fill:#C63D0B" : ""}">${esc(d.name)}</text>`;
    });
    g.innerHTML = s + "</svg>";
  }

  // ------------------------------------------------------------------ department
  function renderDept() {
    const d = dept(S.dept), p = st(S.dept);
    $("deptTab").textContent = d.name;
    $("dTitle").textContent = d.name;
    const th = Object.entries(d.tier_headcount).map(([t, v]) => pl(v, D.tiers.find((x) => x.id === t).label.toLowerCase(), D.tiers.find((x) => x.id === t).label.toLowerCase() + "s"));
    $("dLead").textContent = n(d.headcount) + " people · " + d.leader + ", " + d.leader_title + (th.length ? " · " + th.join(", ") : "");
    $("dChips").innerHTML = D.depts.map((x) => `<button class="${x.id === S.dept ? "on" : ""}" data-dept="${x.id}">${esc(x.name)}</button>`).join("");
    const best = E.worstLure(S.dept).id;
    $("funSub").textContent = n(d.headcount) + " people got each campaign";
    const bar = (v, max, cls) => `<span class="cell-bar ${cls || ""}" style="width:${Math.round((v / max) * 46)}px"></span>`;
    const rows = d.cells.map((c, i) => { const k = D.campaigns[i]; return `<tr class="${k.id === best ? "best" : ""}"><td><span class="ln">${esc(k.name)}</span><span class="lu">${esc(k.lure)}</span></td><td>${n(c.sent)}</td><td>${n(c.opened)}<span class="pc">${fmtPct(Math.floor((1000 * c.opened) / c.sent + 0.5) / 10)}</span></td><td>${c.clicked === 0 ? "No clicks" : n(c.clicked)}${c.clicked ? bar(c.clicked / c.sent, 0.2) : ""}<span class="pc">${fmtPct(Math.floor((1000 * c.clicked) / c.sent + 0.5) / 10)}</span></td><td class="cr ${c.creds ? "has" : ""}">${c.creds === 0 ? "none" : c.creds}</td><td>${n(c.reported)}${bar(c.reported / c.sent, 0.4, "b")}<span class="pc">${fmtPct(Math.floor((1000 * c.reported) / c.sent + 0.5) / 10)}</span></td></tr>`; }).join("");
    $("funnel").innerHTML = `<table class="fn"><thead><tr><th>Lure</th><th>Sent</th><th>Opened</th><th>Clicked</th><th>Passwords</th><th>Reported</th></tr></thead><tbody>${rows}<tr class="tot"><td><span class="ln">All four</span></td><td>${n(p.sent)}</td><td>${n(p.opened)}</td><td>${n(p.clicked)}<span class="pc">${fmtPct(p.click_pct)}</span></td><td class="cr ${p.creds ? "has" : ""}">${p.creds}</td><td>${n(p.reported)}<span class="pc">${fmtPct(p.report_pct)}</span></td></tr></tbody></table>`;
    const tiers = D.tiers.filter((t) => d.cred_tiers[t.id]);
    $("tiers").innerHTML = `<div class="tierbar">${tiers.map((t) => `<span style="flex:${d.cred_tiers[t.id]};background:${TCOL[t.id]}" data-tip="${esc(t.label + ": " + d.cred_tiers[t.id])}"></span>`).join("")}</div>
      <ul class="tierlist">${tiers.map((t) => `<li><i style="background:${TCOL[t.id]}"></i><span>${esc(t.label)}${d.tier_headcount[t.id] ? ` <span class="muted">(of ${d.tier_headcount[t.id]})</span>` : ""}</span><span class="num">${d.cred_tiers[t.id]} × ${t.weight} = ${d.cred_tiers[t.id] * t.weight}</span></li>`).join("")}<li><i></i><b>Password risk</b><span class="num"><b>${p.risk} pts · ${ordinal(p.risk_rank)} of 9</b></span></li></ul>`;
    const cmp = (label, v, cv, unit, lowerBetter, sub, dp) => { const worse = lowerBetter ? v > cv : v < cv; return `<div><div class="k">${label}</div><div class="v ${v === cv ? "" : worse ? "worse" : "better"}">${dp ? v.toFixed(1) : v}${unit}</div><div class="s">${sub}</div></div>`; };
    $("vs").innerHTML = cmp("Clicked", p.click_pct, C.click_pct, "%", true, "company " + fmtPct(C.click_pct), 1) + cmp("Reported", p.report_pct, C.report_pct, "%", false, "company " + fmtPct(C.report_pct), 1) +
      cmp("To report", d.median_report_min, D.company_median_report_min, " min", true, "company " + D.company_median_report_min + " min") + cmp("Training done", d.training_pct, 90, "%", false, "target 90%");
    const reps = D.repeaters.filter((r) => r.dept === S.dept);
    $("repSub").textContent = reps.length === 0 ? "nobody" : pl(reps.length, "person", "people") + " clicked in 3+ of 4";
    $("repeat").innerHTML = reps.length === 0 ? `<div class="note">Nobody in ${esc(d.name)} clicked in 3 or more campaigns.</div>` : S.persona === "hr" ? `<div class="reps">${reps.map((r) => `<span class="id" data-tip="${esc("Clicked: " + r.campaigns.map((c) => D.campaigns.find((x) => x.id === c).name).join(", ") + (r.creds ? ". Entered a password once." : ""))}">${r.id}</span>`).join("")}</div><div class="note">Employee IDs, visible to HR only. Managers get names from HR for 1:1 coaching (step N4).</div>` : `<div class="note">${pl(reps.length, "person", "people")}. IDs are visible to the HR business partner only; leaders see the count. Switch to HR to see them.</div>`;
  }

  // ------------------------------------------------------------------ next steps
  const deptShort = (ids) => ids.length === D.depts.length ? ["All departments"] : ids.map((id) => dept(id).name);
  function renderSteps() {
    $("steps").innerHTML = D.steps.map((s) => {
      const x = S.steps[s.id] || {}, status = E.stepStatus(s, S.steps);
      const row = (k, label) => `<span class="row"><span class="dot ${x.rejected ? "no" : x[k] ? "ok" : ""}"></span>${label}${x[k] ? ": " + esc(pName(x[k].who)) : ""}</span>`;
      const decided = status === "approved" || status === "rejected";
      return `<li class="step ${status}" id="step-${s.id}"><span class="id">${s.id}</span>
        <div><div class="t">${esc(s.title)}</div><div class="d">${esc(s.detail)}</div><div class="tags">${deptShort(E.stepDepts(s)).map((t) => `<span class="chip">${esc(t)}</span>`).join("")}${s.hr ? `<span class="chip sig" data-tip="This step involves named individuals, so HR approves it too.">HR approval</span>` : ""}<span class="chip blue">Owner: ${esc(s.owner)}</span></div></div>
        <div class="appr">${row("aware", "Awareness lead")}${s.hr ? row("hr", "HR") : ""}${x.rejected ? `<span class="row muted">Rejected by ${esc(pName(x.rejected.who))}</span>` : ""}</div>
        <div class="acts">${decided ? `<span class="state ${status === "approved" ? "ok" : "wait"}">${status === "approved" ? "Approved" : "Rejected"}</span>` : `<button class="btn sm" data-rej="${s.id}">Reject</button><button class="btn sm primary" data-appr="${s.id}">Approve</button>`}<span class="msg" id="msg-${s.id}"></span></div></li>`;
    }).join("");
  }
  function approve(id) {
    const s = D.steps.find((x) => x.id === id), why = E.canApprove(s, S.persona, S.steps);
    if (why) { if ($("msg-" + id)) $("msg-" + id).textContent = why; toast(why); log("Blocked: approve " + id + ". " + why, "block"); return; }
    const x = (S.steps[id] = S.steps[id] || {}); x[S.persona] = { who: S.persona, at: now() };
    const status = E.stepStatus(s, S.steps);
    log((status === "approved" ? "Approved " : "Approved (HR still needed) ") + id + ": " + s.title, "approve"); toast(status === "approved" ? id + " approved" : id + ": HR approval still needed");
    renderView();
  }
  function reject(id) {
    const s = D.steps.find((x) => x.id === id);
    if (!(S.persona === "aware" || (S.persona === "hr" && s.hr))) { const why = S.persona === "hr" ? "HR only decides steps that involve individuals." : "Only the awareness lead and HR decide next steps."; $("msg-" + id).textContent = why; toast(why); log("Blocked: reject " + id + ". " + why, "block"); return; }
    (S.steps[id] = S.steps[id] || {}).rejected = { who: S.persona, at: now() };
    log("Rejected " + id + ": " + s.title, "block"); renderView();
  }

  // ------------------------------------------------------------------ leader reports
  function md2html(t) {
    const out = []; let inList = false;
    t.split("\n").forEach((line) => {
      const b = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
      if (line.startsWith("- ")) { if (!inList) { out.push("<ul>"); inList = true; } out.push("<li>" + b(line.slice(2)) + "</li>"); return; }
      if (inList) { out.push("</ul>"); inList = false; }
      if (line.startsWith("## ")) out.push("<h3>" + b(line.slice(3)) + "</h3>");
      else if (line.startsWith("# ")) out.push("<h2>" + b(line.slice(2)) + "</h2>");
      else if (line.startsWith("To: ")) out.push(`<div class="to">${b(line)}</div>`);
      else if (line.trim()) out.push(`<div class="foot">${b(line)}</div>`);
    });
    if (inList) out.push("</ul>");
    return out.join("");
  }
  const canSee = (id) => S.persona !== "fin" || (id === "FIN" && S.released.FIN);
  function renderReport() {
    if (S.persona === "fin") S.page = "FIN";
    const relN = Object.keys(S.released).length;
    $("relSub").textContent = relN + " of " + D.depts.length + " released";
    $("rel").innerHTML = D.depts.map((d) => {
      const open = E.stepsFor(d.id).filter((s) => !["approved", "rejected"].includes(E.stepStatus(s, S.steps))).length;
      const locked = S.persona === "fin" && d.id !== "FIN";
      const chip = S.released[d.id] ? `<span class="state ok">Released</span>` : open ? `<span class="state wait">${pl(open, "step open", "steps open")}</span>` : `<span class="state">Ready</span>`;
      return `<li class="${S.page === d.id ? "on" : ""} ${locked ? "locked" : ""}" data-page="${d.id}" tabindex="0" data-tip="${esc(locked ? "Leaders see only their own department's report." : d.leader + ", " + d.leader_title + ". " + pl(E.stepsFor(d.id).length, "next step applies", "next steps apply") + ".")}"><span class="nm">${esc(d.name)}</span><span class="ld">${esc(d.leader)}</span><span class="stt">${chip}</span></li>`;
    }).join("");
    const d = dept(S.page), rel = S.released[S.page];
    $("pgTitle").textContent = d.name + " · for " + d.leader;
    $("pgState").className = "state " + (rel ? "ok" : "wait"); $("pgState").textContent = rel ? "Released by " + pName(rel.who) + " at " + rel.at : "Draft";
    $("relBtn").classList.toggle("hidden", !!rel || S.persona === "fin");
    $("dlPage").disabled = !canSee(S.page);
    $("pgMsg").textContent = "";
    if (!canSee(S.page)) { $("paper").className = "paper"; $("paper").innerHTML = `<div class="locked-msg"><div><b>Not released yet.</b><br>The awareness lead releases your one-pager once its next steps are decided.</div></div>`; return; }
    $("paper").className = "paper" + (rel ? "" : " draft");
    $("paper").innerHTML = md2html(E.onePager(S.page, S.steps));
  }
  function release(id) {
    id = id || S.page;
    const why = E.canRelease(id, S.persona, S.steps);
    if (why) { $("pgMsg").textContent = why; toast(why); log("Blocked: release " + dept(id).name + " one-pager. " + why, "block"); return; }
    S.released[id] = { who: S.persona, at: now() };
    log("Released the " + dept(id).name + " one-pager to " + dept(id).leader, "rel"); toast("Released to " + dept(id).leader); renderView();
  }

  // ------------------------------------------------------------------ why
  const tbl = (head, rows) => `<table><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((c, i) => `<td class="${i ? "n" : ""}">${c}</td>`).join("")}</tr>`).join("")}</table>`;
  const WHY = {
    fin: () => { const d = dept("FIN"), p = st("FIN"); return ["Why Finance ranks first", `<p>Finance clicked ${p.clicked} times out of ${n(p.sent)} (${fmtPct(p.click_pct)}), ${ordinal(p.click_rank)} of 9. Click rate treats every click the same.</p><p>But ${d.cred_tiers.approver} of the ${d.tier_headcount.approver} payment approvers typed their password into the fake sign-in page, on the invoice and MFA-reset lures. A payment approver's password can release money; most staff passwords can't.</p>${tbl(["Who entered a password", "Count", "Weight", "Points"], D.tiers.filter((t) => d.cred_tiers[t.id]).map((t) => [t.label, d.cred_tiers[t.id], t.weight, d.cred_tiers[t.id] * t.weight]))}<p>${p.risk} points: the most of any department. Sales, with 17 entries from standard accounts, has 17.</p>`]; },
    risk: () => ["How password risk is scored", `<p>Each password entered on the fake sign-in page counts by what that account can do: payment approver 5, IT admin 4, executive 3, everyone else 1. Click rate stays in the report; it just isn't the only ranking.</p>${tbl(["Department", "Clicked", "Passwords", "Privileged", "Risk"], SUM.by_risk.map((id) => { const p = st(id); return [dept(id).name, fmtPct(p.click_pct), p.creds, p.privileged_creds, p.risk]; }))}`],
    tiers: () => WHY.risk(),
    sales: () => { const p = st("SAL"); return ["Sales: most clicks, most reports", `<p>Sales clicked ${n(p.clicked)} times (${fmtPct(p.click_pct)}), the most of any department. It also reported ${n(p.reported)} times (${fmtPct(p.report_pct)}), the most of any department, with a median of ${pl(dept("SAL").median_report_min, "minute", "minutes")}.</p><p>Fast reports shrink the window an attacker gets. The next step for Sales keeps what works (N7) rather than adding training for everyone.</p>`]; },
    mfa: () => ["The MFA-reset lure", `<p>"IT says your multi-factor sign-in expires today." It asks for exactly what people expect IT to ask for.</p>${tbl(["Lure", "Clicked", "Passwords", "Reported"], SUM.campaigns.map((k, i) => [D.campaigns[i].name, fmtPct(k.click_pct), k.creds, fmtPct(k.report_pct)]))}<p>${SUM.campaigns[1].creds} passwords against an average of ${(SUM.campaigns.filter((x, j) => j !== 1).reduce((t, x) => t + x.creds, 0) / 3).toFixed(0)} for the other three: ${SUM.mfa_multiple.toFixed(1)}×. It was also the least reported (${fmtPct(SUM.campaigns[1].report_pct)}).</p>`],
    repeat: () => ["Repeat clickers", `<p>${C.repeat} people clicked in 3 or more of the 4 campaigns. Leaders see counts; only HR sees employee IDs, and managers coach 1:1 with HR (N4).</p>${tbl(["Department", "Repeat clickers"], D.depts.filter((d) => d.repeat).sort((a, b) => b.repeat - a.repeat).map((d) => [d.name, d.repeat]))}`],
    sup: () => ["Who reports fastest", `<p>Median minutes from the email landing to the report button, across all four campaigns.</p>${tbl(["Department", "Median minutes", "Reported"], D.depts.slice().sort((a, b) => a.median_report_min - b.median_report_min).map((d) => [d.name, d.median_report_min, fmtPct(st(d.id).report_pct)]))}<p>Customer Support lives in the inbox and reports in ${pl(dept("SUP").median_report_min, "minute", "minutes")}, but reports less often (${fmtPct(st("SUP").report_pct)}). Company median: ${D.company_median_report_min} minutes.</p>`],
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
  function renderView() { renderStrip(); $("deptTab").textContent = dept(S.dept).name; ({ overview: renderOverview, depts: renderDepts, dept: renderDept, steps: renderSteps, report: renderReport })[S.view](); }
  function download() {
    if (!canSee(S.page)) return;
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([E.onePager(S.page, S.steps)], { type: "text/markdown" })); a.download = "phishing-q4-2026-" + dept(S.page).name.toLowerCase().replace(/\s+/g, "-") + ".md";
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    log("Downloaded the " + dept(S.page).name + " one-pager" + (S.released[S.page] ? "" : " (draft)"));
  }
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
      const gv = el.closest("[data-goview]"); if (gv) { if (gv.dataset.rankto) S.rank = gv.dataset.rankto; setView(gv.dataset.goview); return; }
      const rk = el.closest("[data-rank]"); if (rk) { S.rank = rk.dataset.rank; log("Ranked departments by " + (S.rank === "click" ? "click rate" : "password risk")); renderView(); return; }
      const dp = el.closest("[data-dept]"); if (dp) { S.dept = dp.dataset.dept; setView("dept"); return; }
      const ap = el.closest("[data-appr]"); if (ap) { approve(ap.dataset.appr); return; }
      const rj = el.closest("[data-rej]"); if (rj) { reject(rj.dataset.rej); return; }
      const pg = el.closest("[data-page]"); if (pg) { if (S.persona === "fin" && pg.dataset.page !== "FIN") { toast("Leaders see only their own department's report."); return; } S.page = pg.dataset.page; renderView(); return; }
      if (el.closest("#relBtn")) { release(); return; }
      if (el.closest("#dlPage")) { download(); return; }
    });
    document.addEventListener("keydown", (e) => {
      const el = e.target;
      if (e.key === "Escape") { closeAll(); return; }
      if ((e.key === "Enter" || e.key === " ") && el.matches && el.matches("[data-dept], [data-page]")) { e.preventDefault(); el.dispatchEvent(new MouseEvent("click", { bubbles: true })); return; }
      if (/input|textarea|select/i.test(el.tagName)) return;
      if (e.key >= "1" && e.key <= "5") setView(VIEWS[+e.key - 1]);
      if (e.key === "p" || e.key === "P") togglePresenter();
    });
    document.addEventListener("mouseover", (e) => { const el = e.target.closest("[data-tip]"); if (el) showTipFor(el); });
    document.addEventListener("mouseout", (e) => { const el = e.target.closest("[data-tip]"); if (el && !el.contains(e.relatedTarget)) hideTip(); });
    document.addEventListener("focusin", (e) => { const el = e.target.closest("[data-tip]"); if (el) showTipFor(el); else hideTip(); });
    document.addEventListener("focusout", hideTip);
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(renderView, 120); });
  }
  function togglePresenter() { document.body.classList.toggle("presenter"); log("Presenter mode " + (document.body.classList.contains("presenter") ? "on" : "off")); setTimeout(renderView, 60); }
  function reset() { const p = S.persona; S = fresh(); S.persona = p; $("persona").value = p; closeAll(); renderLog(); setView("overview"); log("Reset: approvals and releases cleared"); toast("Reset"); }

  bind(); renderLog();
  const rc = renderChecks();
  setView("overview");
  log(`Opened Phish Report; ${rc.filter((x) => x.ok).length} of ${rc.length} checks pass`);
  window.BC09App = { state: () => S, setView, persona: (p) => { S.persona = p; $("persona").value = p; renderView(); }, dept: (id) => { S.dept = id; setView("dept"); }, rank: (r) => { S.rank = r; renderView(); }, approve, reject, release: (id) => { if (id) S.page = id; release(id); }, page: (id) => { S.page = id; renderView(); }, why, reset };
})();
