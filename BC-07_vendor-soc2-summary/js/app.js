/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* BC-07 SOC 2 Brief · app. All data is fictional; AI extraction and drafting are simulated. */
(function () {
  "use strict";
  const D = window.BC07;
  const E = window.BC07Engine.build(D.vendors, D.reports, D.controls);
  const $ = (id) => document.getElementById(id);
  const { pl, money, moneyK, fmtDate } = window.BC07Engine;
  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const clock = () => new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const V = E.V, R = E.R, REV = E.REV;
  const RIDS = Object.keys(R);
  const P = E.portfolio();
  const ROLES = [
    { id: "analyst", label: "Vendor risk analyst" },
    { id: "procurement", label: "Procurement manager" },
    { id: "owner", label: "Business owner" },
  ];
  const roleLabel = (id) => ROLES.find((r) => r.id === id).label;
  const COV = { reviewed: "Reviewed here", on_file: "On file, not reviewed", gap: "Gap", not_needed: "Not needed" };
  const COV_TIP = {
    reviewed: "A SOC 2 Type II report summarized in this app.",
    on_file: "A report is on file but nobody has read it against our use. (For moderate vendors, an ISO 27001 certificate counts.)",
    gap: "The tier needs a SOC 2 Type II report (moderate: SOC 2 or ISO 27001) and we don't have one. A Type I report doesn't count: it tests design, not operation.",
    not_needed: "Low tier: the vendor handles no company data.",
  };
  const REC_CLS = { Hold: "Hold", "Renew with conditions": "Conditions", "No conditions": "None" };
  const DECISION_OF = { Hold: "Hold", "Renew with conditions": "Renew with conditions", "No conditions": "Renew" };
  const recChip = (rec) => `<span class="rec ${REC_CLS[rec]}">${esc(rec)}</span>`;
  const tierChip = (t) => `<span class="tier ${t}" data-tip="${esc(t + " tier. " + D.vendors.tiers_rule)}">${t}</span>`;
  const daysTxt = (d) => d === 0 ? "today" : d === 1 ? "tomorrow" : "in " + pl(d, "day", "days");
  const oursGap = (rid) => REV[rid].findings.some((f) => f.side === "ours");

  // ------------------------------------------------------------------ state
  const fresh = () => ({ view: "calendar", persona: "analyst", sel: "R01", pcell: null, flow: {}, log: [] });
  let S = fresh();
  const flow = (rid) => (S.flow[rid] = S.flow[rid] || {});
  function log(what, kind) { S.log.unshift({ t: clock(), who: roleLabel(S.persona), what, kind: kind || "" }); renderLog(); }
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }
  function blocked(why, where, msgId) { if (msgId && $(msgId)) $(msgId).textContent = why; toast(why); log("Blocked: " + where + ". " + why, "block"); }

  // ------------------------------------------------------------------ strip
  function renderStrip() {
    const oursN = Object.values(REV).reduce((a, x) => a + x.actions.length, 0), oursV = Object.values(REV).filter((x) => x.actions.length).length;
    $("strip").innerHTML = [
      `<div class="st ctx" data-tip="Procurement system export, 6 SOC 2 reports (extracted by a simulated AI), and our identity provider and access review logs."><span class="v">${P.vendors} vendors · ${moneyK(P.total_spend)} a year</span><span class="s">As of ${fmtDate(E.AS_OF)}</span></div>`,
      `<div class="st" data-tip="Contracts that renew in the next 90 days."><span class="v">${P.next90.n}</span><span class="l">Renew in 90 days</span><span class="s">${moneyK(P.next90.spend)} in annual spend</span></div>`,
      `<div class="st" data-tip="SOC 2 Type II reports summarized in this app."><span class="v">${P.coverage.reviewed}</span><span class="l">Reports reviewed</span><span class="s">of ${P.vendors} vendors</span></div>`,
      `<div class="st" data-tip="Reviewed vendors whose renewal should wait until the vendor fixes something."><span class="v">${P.recs.Hold}</span><span class="l">Hold</span><span class="s">${pl(P.recs["Renew with conditions"], "renewal", "renewals")} with conditions</span></div>`,
      `<div class="st hl" data-tip="Controls a vendor's report says we must run, that we don't. The vendor passed; the gap is ours."><span class="v">${oursN}</span><span class="l">Gaps on our side</span><span class="s">across ${pl(oursV, "vendor", "vendors")}</span></div>`,
      `<div class="st" data-tip="Critical or high tier vendors with no SOC 2 Type II report at all."><span class="v">${P.gaps.length}</span><span class="l">Assurance gaps</span><span class="s">${moneyK(P.gap_spend)} critical or high</span></div>`,
    ].join("");
  }

  // ------------------------------------------------------------------ 1 calendar
  function renderCalendar() {
    $("calLegend").innerHTML = `<span><svg width="12" height="12"><circle cx="6" cy="6" r="5" fill="#111"/></svg>Reviewed</span><span><svg width="12" height="12"><circle cx="6" cy="6" r="4.5" fill="#fff" stroke="#111" stroke-width="1.6"/></svg>On file</span><span><svg width="12" height="12"><circle cx="6" cy="6" r="4.5" fill="url(#hatchL)" stroke="#111" stroke-width="1.6"/><defs><pattern id="hatchL" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.4" height="3" fill="#111"/></pattern></defs></svg>Gap</span><span><svg width="12" height="12"><circle cx="6" cy="6" r="5" fill="#D4D4D4"/></svg>Not needed</span><span><svg width="14" height="14"><circle cx="7" cy="7" r="5" fill="#111" stroke="#E10600" stroke-width="2"/></svg>Gap on our side</span>`;
    const box = $("timeline"), W = Math.max(500, box.clientWidth), H = Math.max(300, box.clientHeight);
    const L = 92, Rm = 16, T = 30, B = H - 10;
    const t0 = Date.parse(E.AS_OF + "T00:00:00Z") - 6 * 864e5, t1 = Date.parse("2027-12-12T00:00:00Z");
    const x = (d) => L + (Date.parse(d + "T00:00:00Z") - t0) / (t1 - t0) * (W - L - Rm);
    const tiers = ["Critical", "High", "Moderate", "Low"], laneH = (B - T) / 4;
    let s = `<defs><pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.6" height="4" fill="#111"/></pattern></defs>`;
    tiers.forEach((t, i) => { s += `<rect class="lane" x="${L - 6}" y="${T + i * laneH + 3}" width="${W - L - Rm + 12}" height="${laneH - 6}" rx="10"/><text class="lane-l" x="10" y="${T + i * laneH + laneH / 2 + 4}">${t}</text>`; });
    const end90 = new Date(Date.parse(E.AS_OF + "T00:00:00Z") + 90 * 864e5).toISOString().slice(0, 10);
    s += `<rect class="band" x="${x(E.AS_OF)}" y="${T - 4}" width="${x(end90) - x(E.AS_OF)}" height="${B - T + 4}" rx="6"/><text class="band-l" x="${x(E.AS_OF) + 6}" y="${T - 10}">next 90 days</text>`;
    for (let m = 0; m < 13; m++) {
      const d = new Date(Date.UTC(2027, m - 1, 1)).toISOString().slice(0, 10);
      if (Date.parse(d) < t0) continue;
      const xx = x(d); s += `<line class="grid" x1="${xx}" y1="${T}" x2="${xx}" y2="${B}"/><text class="mo" x="${xx + 3}" y="${B + 0}" dy="-4">${new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", timeZone: "UTC" })}</text>`;
    }
    s += `<line class="today" x1="${x(E.AS_OF)}" y1="${T - 4}" x2="${x(E.AS_OF)}" y2="${B}"/>`;
    const byLane = {};
    Object.values(V).sort((a, b) => a.days - b.days).forEach((v) => (byLane[v.tier] = byLane[v.tier] || []).push(v));
    let dots = "", labels = "";
    const placed = [], boxes = [], named = [];
    const offs = [0, -0.26, 0.26, -0.42, 0.42, -0.13, 0.13];
    tiers.forEach((t, i) => {
      (byLane[t] || []).forEach((v) => {
        const r = 5 + Math.sqrt(v.spend / 1240000) * 19;
        const cx = x(v.renewal);
        let off = 0;
        for (const o of offs) { const cy = T + i * laneH + laneH / 2 + o * laneH; if (!placed.some((p) => Math.hypot(p.x - cx, p.y - cy) < p.r + r + 3)) { off = o; break; } }
        const cy = T + i * laneH + laneH / 2 + off * laneH;
        placed.push({ x: cx, y: cy, r, v });
      });
    });
    placed.sort((a, b) => (a.v.coverage === "reviewed") - (b.v.coverage === "reviewed"));
    placed.forEach(({ x: cx, y: cy, r, v }) => {
      const rid = Object.keys(R).find((k) => R[k].vendor === v.id);
      const fill = v.coverage === "reviewed" ? "#111" : v.coverage === "on_file" ? "#fff" : v.coverage === "gap" ? "url(#hatch)" : "#D4D4D4";
      const stroke = rid && oursGap(rid) ? 'stroke="#E10600" stroke-width="3.5"' : v.coverage === "not_needed" ? "" : 'stroke="#111" stroke-width="1.8"';
      const tip = `${v.name} · ${v.service}. Renews ${fmtDate(v.renewal)} (${daysTxt(v.days)}). ${money(v.spend)} a year. ${v.tier} tier. Assurance: ${COV[v.coverage].toLowerCase()}.` + (rid ? " Recommendation: " + REV[rid].recommendation + "." : "");
      dots += `<circle class="dot" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}" ${stroke} data-tip="${esc(tip)}" ${rid ? `data-rid="${rid}" tabindex="0"` : ""}/>`;
      if (rid) named.push({ cx, cy, r, name: v.name });
    });
    const hit = (a) => boxes.some((b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y) || placed.some((p) => p.x + p.r > a.x && p.x - p.r < a.x + a.w && p.y + p.r > a.y && p.y - p.r < a.y + a.h) || a.x < L - 4 || a.x + a.w > W - 4 || a.y < T || a.y + a.h > B - 14;
    named.forEach((n) => {
      const w = n.name.length * 7 + 4, h = 15;
      const cands = [
        { x: n.cx + n.r + 4, y: n.cy - 8, a: "start" }, { x: n.cx - n.r - 4 - w, y: n.cy - 8, a: "end" },
        { x: n.cx - w / 2, y: n.cy - n.r - 19, a: "middle" }, { x: n.cx - w / 2, y: n.cy + n.r + 4, a: "middle" },
        { x: n.cx - w / 2, y: n.cy - n.r - 36, a: "middle", lead: true }, { x: n.cx - w / 2, y: n.cy + n.r + 21, a: "middle", lead: true },
        { x: n.cx + 2, y: n.cy - n.r - 36, a: "start", lead: true }, { x: n.cx - w - 2, y: n.cy + n.r + 21, a: "end", lead: true },
        { x: n.cx - w / 2, y: n.cy - n.r - 54, a: "middle", lead: true }, { x: n.cx - w / 2, y: n.cy + n.r + 38, a: "middle", lead: true },
      ];
      const c = cands.find((k) => !hit({ x: k.x, y: k.y, w, h })) || cands[0];
      boxes.push({ x: c.x, y: c.y, w, h });
      const tx = c.a === "start" ? c.x : c.a === "end" ? c.x + w : c.x + w / 2;
      if (c.lead) labels += `<line x1="${n.cx}" y1="${c.y < n.cy ? n.cy - n.r : n.cy + n.r}" x2="${n.cx}" y2="${c.y < n.cy ? c.y + h - 2 : c.y + 2}" stroke="#111" stroke-width="1"/>`;
      labels += `<text class="vl" x="${tx.toFixed(1)}" y="${(c.y + 11.5).toFixed(1)}" text-anchor="${c.a}">${esc(n.name)}</text>`;
    });
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Renewal calendar by tier">${s}${dots}${labels}</svg>`;
    $("nextSub").textContent = moneyK(P.next90.spend) + " · " + pl(P.next90.n, "vendor", "vendors");
    $("nextList").innerHTML = P.next90.ids.map((id) => {
      const v = V[id], rid = Object.keys(R).find((k) => R[k].vendor === id);
      return `<li class="${rid ? "go" : ""} ${rid && S.sel === rid ? "sel" : ""}" ${rid ? `data-rid="${rid}" tabindex="0"` : ""}>
        <span class="dleft">${v.days}<small>${v.days === 1 ? "day" : "days"}</small></span>
        <span class="vn">${esc(v.name)}</span>
        <span class="vs">${esc(v.service)} · ${moneyK(v.spend)}</span>
        <span class="vr">${tierChip(v.tier)}${rid ? recChip(REV[rid].recommendation) : `<span class="small faint" data-tip="${esc(COV_TIP[v.coverage])}">${COV[v.coverage]}</span>`}</span></li>`;
    }).join("");
  }

  // ------------------------------------------------------------------ vendor pickers
  function picker(id) {
    $(id).innerHTML = RIDS.map((rid) => `<button class="${S.sel === rid ? "on" : ""}" data-pick="${rid}">${esc(V[R[rid].vendor].name.replace(" Backup", ""))}</button>`).join("");
  }

  // ------------------------------------------------------------------ 2 summary
  function periodBar(r, x) {
    const start = Date.parse(r.start + "T00:00:00Z"), end = Date.parse(r.end + "T00:00:00Z"), now = Date.parse(E.AS_OF + "T00:00:00Z");
    const lo = start - 30 * 864e5, hi = now + 20 * 864e5, pos = (t) => ((t - lo) / (hi - lo)) * 100;
    const bridge = r.bridge ? Date.parse(r.bridge.through + "T00:00:00Z") : null;
    const covered = bridge || end;
    let h = `<div class="period"><div class="axis"></div><div class="seg-a" style="left:${pos(start)}%;width:${pos(end) - pos(start)}%" data-tip="Audit period: ${fmtDate(r.start)} to ${fmtDate(r.end)}"></div>`;
    if (bridge) h += `<div class="seg-b" style="left:${pos(end)}%;width:${pos(bridge) - pos(end)}%" data-tip="Bridge letter: the vendor's own statement that nothing material changed, through ${fmtDate(r.bridge.through)}. It isn't audited."></div>`;
    if (now - covered > 5 * 864e5) h += `<div class="seg-g" style="left:${pos(covered)}%;width:${pos(now) - pos(covered)}%" data-tip="${pl(x.gap_days, "day", "days")} with no report or bridge letter"></div>`;
    h += `<div class="tick" style="left:${pos(now)}%"></div><span class="lab" style="left:${Math.max(6, pos(start))}%">${fmtDate(r.start)}</span><span class="lab" style="left:${Math.min(Math.max(pos(end), pos(start) + 26), pos(now) - 18)}%">${fmtDate(r.end)}</span><span class="lab" style="left:${Math.min(94, pos(now))}%">today</span></div>`;
    return h;
  }
  function renderSummary() {
    picker("sumPick");
    const rid = S.sel, r = R[rid], x = REV[rid], v = V[x.vendor];
    const f = (k) => x.findings.filter((y) => y.kind === k);
    const mk = (cls, sym) => `<span class="mk ${cls}">${sym}</span>`;
    const rows = [];
    rows.push(`<div class="row">${r.opinion === "Unqualified" ? mk("ok", "✓") : mk("bad", "!")}<span class="rl">Opinion</span><span class="rv"><span class="big">${esc(r.opinion)}</span>${r.opinion === "Qualified" ? " on " + esc(r.qualified_on) : ""}<br><span class="muted small">${esc(r.type)} · ${esc(r.auditor)} · ${esc(r.criteria.join(", "))}</span></span><button class="why" data-why="opinion">Why?</button></div>`);
    const stale = f("stale")[0], aging = f("aging")[0];
    rows.push(`<div class="row">${stale ? mk("bad", "!") : aging ? mk("warn", "~") : mk("ok", "✓")}<span class="rl">Period</span><span class="rv"><span class="big">${stale ? esc(stale.title) : r.bridge ? "Current, with a bridge letter" : "Current"}</span>${periodBar(r, x)}</span><button class="why" data-why="period">Why?</button></div>`);
    const sc = f("scope")[0];
    rows.push(`<div class="row">${sc ? mk("bad", "!") : mk("ok", "✓")}<span class="rl">Scope</span><span class="rv">${sc ? `<span class="big">Doesn't cover what we buy</span><div class="scope"><div><b>Report covers</b>${esc(r.product)}</div><span class="neq">≠</span><div><b>We buy</b>${esc(r.we_buy)}</div></div>` : `<span class="big">Covers what we buy</span><br><span class="muted small">${esc(r.we_buy)}</span>`}</span><button class="why" data-why="scope">Why?</button></div>`);
    const ex = r.exceptions;
    rows.push(`<div class="row">${ex.length ? (r.opinion === "Qualified" ? mk("bad", "!") : mk("warn", "~")) : mk("ok", "✓")}<span class="rl">Exceptions</span><span class="rv"><span class="big">${ex.length ? pl(ex.length, "exception", "exceptions") : "None"}</span>${ex.length ? `<div class="exc">${ex.map((e) => `<div class="exc-row"><span class="mono small">${e.criterion}</span><span><span class="dots" data-tip="${esc(e.failed + " of " + e.tested + " samples failed: " + e.control)}">${Array.from({ length: e.tested }, (_, i) => `<i class="${i < e.failed ? "f" : ""}"></i>`).join("")}</span><span class="small muted">${e.failed} of ${e.tested} failed · ${esc(e.control)}</span></span></div>`).join("")}</div>` : ""}</span><button class="why" data-why="exceptions">Why?</button></div>`);
    const sub = f("subservice");
    rows.push(`<div class="row">${sub.length ? mk("warn", "~") : mk("ok", "✓")}<span class="rl">Subservice</span><span class="rv"><span class="big">${sub.length ? "Missing a report for " + esc(sub.map((s) => s.sub).join(", ")) : "Covered"}</span><br><span class="muted small">${r.subservice.map((s) => esc(s.name + " (" + s.service.toLowerCase() + ", " + s.method.toLowerCase() + (s.report_on_file ? ", report on file" : ", no report on file") + ")")).join("; ")}</span></span><button class="why" data-why="subservice">Why?</button></div>`);
    const out = x.cuec_total - x.cuec_in_place;
    rows.push(`<div class="row ${out ? "hot" : ""}">${out ? mk("ours", "!") : mk("ok", "✓")}<span class="rl">Our side</span><span class="rv"><span class="big ${out ? "red" : ""}">${x.cuec_in_place} of ${pl(x.cuec_total, "control", "controls")} in place</span><div class="cu-bar">${x.cuecs.map((c) => `<i class="${c.status === "in_place" ? "" : "no"}" data-tip="${esc(c.id + ": " + c.text)}"></i>`).join("")}</div>${out ? `<span class="small">The report assumes we run ${out === 1 ? "this control" : "these controls"}. We don't. <a href="#" data-goview="ours">See our side →</a></span>` : ""}</span><button class="why" data-why="cuec">Why?</button></div>`);
    const nF = x.findings.filter((y) => y.sev !== "Low").length;
    $("sumPaper").innerHTML = `<div class="paper-h"><h2>${esc(v.name)}</h2><div class="stamp ${REC_CLS[x.recommendation]}">${esc(x.recommendation)}<small>${pl(nF, "finding", "findings")} to act on</small></div>
      <div class="meta">${tierChip(v.tier)} ${esc(r.we_buy)} · ${money(v.spend)} a year · renews ${fmtDate(v.renewal)} <b>(${daysTxt(v.days)})</b></div></div><div class="rows">${rows.join("")}</div>`;
    const quotes = [`<div class="quote">“${esc(r.excerpt.text)}”<span class="pg">Opinion · page ${r.excerpt.page}</span></div>`]
      .concat(r.exceptions.map((e) => `<div class="quote">${esc(e.id)} · ${esc(e.criterion)}: “${esc(e.control)}” ${e.failed} of ${e.tested} samples failed. Management: “${esc(e.response)}”<span class="pg">Section 4 · page ${e.page}</span></div>`))
      .concat(x.cuecs.map((c) => `<div class="quote ${c.status === "in_place" ? "" : "ours"}">${esc(c.id)}: “${esc(c.text)}”<span class="pg">Complementary user entity control · page ${c.page}${c.status === "in_place" ? "" : " · not in place on our side"}</span></div>`));
    $("sumSource").innerHTML = `<div class="card-h">From the report <span class="sim-tag" data-tip="Extracted from the ${r.pages}-page PDF by a simulated AI. The analyst checks each quote against its page.">extracted · simulated</span><span class="sub">${r.pages} pages</span></div><div class="src">${quotes.join("")}</div>`;
  }

  // ------------------------------------------------------------------ 3 our side
  const CATS = ["mfa", "review", "offboard", "transfer"];
  function renderOurs() {
    picker("oursPick");
    const rid = S.sel, x = REV[rid], v = V[x.vendor], o = E.OURS[x.vendor];
    const out = x.cuecs.filter((c) => c.status !== "in_place").length;
    $("cuecCard").innerHTML = `<div class="card-h">${esc(v.name)}: controls we must run <span class="sub">${x.cuec_in_place} of ${x.cuec_total} in place</span></div>
      <div class="cuecs">${x.cuecs.map((c, i) => `<div class="cuec ${c.status === "in_place" ? "" : "no"}" style="animation-delay:${i * 70}ms"><span class="ct"><span class="mono">${c.id} · p. ${c.page}</span>${esc(c.text)}</span><span class="state ${c.status === "in_place" ? "in" : "out"}">${c.status === "in_place" ? "In place" : "Not in place"}</span>
        <span class="ev"><span>${c.status === "in_place" ? "✓" : "✕"}</span><span><b>${esc(E.CAT[c.cat])}.</b> ${esc(c.note)} <span class="faint" style="display:block">Source: ${esc(D.reports.sources[c.cat])}.</span></span></span></div>`).join("")}
        ${out ? "" : '<div class="small muted" style="padding:4px 2px">Every control this report relies on is in place on our side.</div>'}</div>`;
    let m = '<div class="h"></div>' + CATS.map((c) => `<div class="h">${esc(E.CAT[c])}</div>`).join("");
    RIDS.forEach((r2) => {
      const y = REV[r2];
      m += `<div class="vn ${r2 === rid ? "sel" : ""}" data-pick="${r2}" tabindex="0">${esc(V[y.vendor].name)}</div>`;
      CATS.forEach((c) => {
        const cs = y.cuecs.filter((z) => z.cat === c);
        if (!cs.length) { m += `<div class="c na" data-tip="Not required by this report">–</div>`; return; }
        const bad = cs.some((z) => z.status !== "in_place");
        m += `<div class="c ${bad ? "out" : "in"}" data-tip="${esc(cs.map((z) => z.id + ": " + z.note).join(" "))}">${bad ? "✕" : "✓"}</div>`;
      });
    });
    $("cmatrix").innerHTML = m;
    const memo = E.memo(rid), st = flow(rid);
    $("actionsCard").innerHTML = `<div class="card-h">Actions on our side <span class="sub">${pl(memo.actions.length, "action", "actions")}</span></div>
      <ul class="acts">${memo.actions.length ? memo.actions.map((a) => `<li><span>${esc(a.text)}</span><span class="o">Owner: ${esc(a.owner)} · before ${fmtDate(v.renewal)}</span>${st.ack ? `<span class="chip ink">Acknowledged</span>` : `<button class="btn sm" data-ack="${rid}">Acknowledge</button>`}</li>`).join("") : '<li style="border-style:dashed"><span class="muted">Nothing to do on our side for this vendor.</span></li>'}</ul><div class="msg" id="ackMsg"></div>`;
  }

  // ------------------------------------------------------------------ 4 memo
  function renderMemo() {
    picker("memoPick");
    const rid = S.sel, m = E.memo(rid), v = V[m.vendor], st = flow(rid), x = REV[rid];
    const oursOnly = m.clauses.length === 0 && m.actions.length > 0;
    $("memoPaper").innerHTML = `<div class="memo">
      <div class="memo-top"><span>To: Procurement · From: Vendor risk · Re: ${esc(v.name)} renewal, ${fmtDate(v.renewal)}</span><div class="spacer"></div><span class="sim-tag" data-tip="Drafted by a simulated AI from the report extract and our controls. Nothing goes out until the analyst approves it.">drafted · simulated</span></div>
      <div class="mh ${oursOnly ? "ours" : ""}">${esc(m.headline)}</div>
      <div>${esc(m.ask)}</div>
      <h3>What the report says</h3><ul>${m.says.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      <h3>What it means for us</h3><div>${esc(m.means)}</div>
      ${m.clauses.length ? `<h3>Contract conditions</h3><ol>${m.clauses.map((c) => `<li>${esc(c.text)}</li>`).join("")}</ol>` : ""}
      ${m.actions.length ? `<h3>What we must do on our side</h3><ul>${m.actions.map((a) => `<li>${esc(a.text)} <span class="owner">Owner: ${esc(a.owner)}.</span></li>`).join("")}</ul>` : ""}
      ${st.approved ? `<h3>Approval</h3><div class="small">Approved by the vendor risk analyst at ${esc(st.approved.at)}${st.sent ? "; sent to procurement at " + esc(st.sent.at) : ""}.</div>` : ""}
    </div>`;
    const rec = DECISION_OF[x.recommendation];
    const step = (n, done, now, t, d) => `<li class="step ${done ? "done" : now ? "now" : ""}"><span class="n">${done ? "✓" : n}</span><span class="t">${t}</span><div class="d">${d}</div></li>`;
    const s1 = step(1, true, false, "Drafted", `From the ${R[rid].pages}-page report and our controls. <span class="sim-tag">simulated</span>`);
    const s2 = step(2, !!st.approved, !st.approved, "Analyst approves", st.approved ? "Approved at " + esc(st.approved.at) + "." : `Checks each statement against the report. <div class="row2"><button class="btn sm primary" id="approve">Approve summary</button></div>`);
    const s3 = step(3, !!st.sent, st.approved && !st.sent, "Send to procurement", st.sent ? "Sent at " + esc(st.sent.at) + "." : `<div class="row2"><button class="btn sm" id="send" ${st.approved ? "" : "disabled"}>Send</button></div>`);
    const dec = st.decision;
    const s4 = step(4, !!dec, st.sent && !dec, "Procurement decides", dec ? `<span><b>${esc(dec.decision)}</b>, recorded by the procurement manager at ${esc(dec.at)}${dec.reason ? ". Reason: " + esc(dec.reason) : "."}</span>` :
      `Recommended: <b>${esc(rec)}</b>. <input type="text" id="decReason" placeholder="Reason (needed if you decide differently)" aria-label="Reason"><div class="row2">${["Renew", "Renew with conditions", "Hold"].map((d) => `<button class="btn sm ${d === rec ? "primary" : ""}" data-decide="${d}" ${st.sent ? "" : "disabled"}>${d}</button>`).join("")}</div>`);
    const s5 = m.actions.length ? step(5, !!st.ack, dec && !st.ack, "Owner acknowledges our side", st.ack ? "Acknowledged by " + esc(v.owner) + " at " + esc(st.ack.at) + "." : `${pl(m.actions.length, "action", "actions")} for ${esc(v.owner)} and the IAM team. <div class="row2"><button class="btn sm" data-ack="${rid}">Acknowledge</button></div>`) : "";
    $("flow").innerHTML = `<div class="card-h">Approval <div class="spacer"></div><button class="btn sm" id="dlMemo" data-tip="Download the memo as Markdown.">Download</button><button class="btn sm" id="printMemo" data-tip="Print the memo.">Print</button></div><ol class="steps">${s1}${s2}${s3}${s4}${s5}</ol><div class="msg" id="flowMsg"></div>`;
  }
  function approve() {
    const st = flow(S.sel), why = E.RULES.approveMemo(S.persona, st);
    if (why) return blocked(why, "approving the " + V[R[S.sel].vendor].name + " summary", "flowMsg");
    st.approved = { by: S.persona, at: clock() }; log(`Approved the ${V[R[S.sel].vendor].name} summary`, "approve"); renderMemo();
  }
  function send() {
    const st = flow(S.sel), why = E.RULES.sendMemo(S.persona, st);
    if (why) return blocked(why, "sending the " + V[R[S.sel].vendor].name + " summary", "flowMsg");
    st.sent = { by: S.persona, at: clock() }; log(`Sent the ${V[R[S.sel].vendor].name} summary to procurement (simulated)`, "approve"); toast("Sent to procurement"); renderMemo();
  }
  function decide(d) {
    const st = flow(S.sel), x = REV[S.sel], rec = DECISION_OF[x.recommendation], reason = ($("decReason") || {}).value || "";
    const why = E.RULES.recordDecision(S.persona, st, d, rec, reason);
    if (why) return blocked(why, "recording the " + V[x.vendor].name + " decision", "flowMsg");
    st.decision = { decision: d, by: S.persona, at: clock(), reason: reason.trim() };
    log(`Renewal decision for ${V[x.vendor].name}: ${d}${d !== rec ? " (recommended " + rec + "). " + reason.trim() : ""}`, "approve");
    toast(V[x.vendor].name + ": " + d); renderMemo(); renderStrip();
  }
  function acknowledge(rid) {
    const st = flow(rid), why = E.RULES.acknowledge(S.persona);
    if (why) return blocked(why, "acknowledging actions for " + V[R[rid].vendor].name, S.view === "memo" ? "flowMsg" : "ackMsg");
    st.ack = { by: S.persona, at: clock() }; log(`${V[R[rid].vendor].owner} acknowledged ${pl(REV[rid].actions.length, "action", "actions")} on our side for ${V[R[rid].vendor].name}`, "approve");
    renderView();
  }

  // ------------------------------------------------------------------ 5 portfolio
  function renderPortfolio() {
    const tiers = ["Critical", "High", "Moderate", "Low"], covs = ["reviewed", "on_file", "gap", "not_needed"];
    const max = Math.max.apply(null, tiers.flatMap((t) => covs.map((c) => P.matrix[t][c].spend)));
    let h = '<div class="h"></div>' + covs.map((c) => `<div class="h" data-tip="${esc(COV_TIP[c])}">${COV[c]}</div>`).join("");
    tiers.forEach((t) => {
      h += `<div class="rh">${tierChip(t)}</div>`;
      covs.forEach((c) => {
        const cell = P.matrix[t][c], key = t + "|" + c;
        const gap = c === "gap" && (t === "Critical" || t === "High");
        h += `<button class="pcell ${gap ? "gap" : ""} ${cell.n ? "" : "zero"} ${S.pcell === key ? "sel" : ""}" data-pcell="${key}" data-tip="${esc(t + " · " + COV[c] + ": " + pl(cell.n, "vendor", "vendors") + ", " + money(cell.spend) + " a year. " + COV_TIP[c])}"><span class="fill" style="height:${cell.spend ? Math.max(4, (cell.spend / max) * 100) : 0}%"></span><span class="pv">${cell.n}</span><span class="ps">${cell.n ? moneyK(cell.spend) : "none"}</span></button>`;
      });
    });
    $("pmatrix").innerHTML = h;
    let ids, title;
    if (S.pcell) { const [t, c] = S.pcell.split("|"); ids = Object.values(V).filter((v) => v.tier === t && v.coverage === c).sort((a, b) => a.days - b.days).map((v) => v.id); title = `${t} · ${COV[c]} <span class="sub">${pl(ids.length, "vendor", "vendors")}</span>`; }
    else { ids = P.gaps; title = `Critical and high gaps <span class="sub">${pl(ids.length, "vendor", "vendors")} · ${moneyK(P.gap_spend)}</span>`; }
    $("plistH").innerHTML = title;
    $("plist").innerHTML = ids.map((id) => {
      const v = V[id], rid = Object.keys(R).find((k) => R[k].vendor === id);
      return `<li class="${rid ? "go" : ""}" ${rid ? `data-rid="${rid}" tabindex="0"` : ""}><span class="dleft">${v.days}<small>${v.days === 1 ? "day" : "days"}</small></span><span class="vn">${esc(v.name)}</span><span class="vs">${esc(v.service)} · ${moneyK(v.spend)} · ${esc(D.vendors.assurance_label[v.assurance] || "SOC 2 Type II, reviewed")}</span><span class="vr">${tierChip(v.tier)}${rid ? recChip(REV[rid].recommendation) : ""}</span></li>`;
    }).join("") || '<li><span></span><span class="muted">No vendors here.</span></li>';
  }

  // ------------------------------------------------------------------ why
  const WHY = {
    opinion: ["Why the opinion matters", "<p><b>Unqualified</b> means the auditor found the controls worked throughout the period. <b>Qualified</b> means at least one control didn't, and the auditor says so up front. Procurement often stops reading at the logo on the cover; the opinion is the first sentence that matters.</p>"],
    period: ["Why the period matters", "<p>A SOC 2 Type II report covers a past period, usually 12 months. Anything after the period ends is untested. A <b>bridge letter</b> is the vendor's own statement that nothing material changed since; it's useful but not audited.</p><p>Over 12 months with nothing covering the gap, the report says little about the vendor today.</p>"],
    scope: ["Why scope matters", "<p>A vendor can have a clean SOC 2 for one product and none for the one you buy. The system description on the first pages says what was tested. If what we buy isn't in it, the report doesn't apply to us.</p>"],
    exceptions: ["Why exceptions matter", "<p>Exceptions are samples where a control didn't work. A few with a clear fix is normal. Exceptions on access or change control matter more when the vendor holds our sensitive data. Ask for evidence that the fix worked.</p>"],
    subservice: ["Why subservice organizations matter", "<p>Most vendors run on someone else's infrastructure. With the <b>carve-out</b> method, those controls aren't tested in this report at all. We need that subservice organization's own report to close the loop.</p>"],
    cuec: ["Why our side matters", "<p><b>Complementary user entity controls</b> are the controls the vendor's report assumes the customer runs: reviewing who has admin access, requiring MFA, removing leavers. The auditor tested the vendor on that assumption.</p><p>If we don't run them, a clean report doesn't protect us. The vendor passed; the gap is ours, and no contract clause fixes it.</p>"],
  };

  // ------------------------------------------------------------------ sheets, dialogs, tooltip, log, checks
  function openSheet(id) { document.querySelectorAll(".sheet.open").forEach((s) => s.classList.remove("open")); $(id).classList.add("open"); $(id).setAttribute("aria-hidden", "false"); }
  function openDialog(title, html, sim) { $("dlgTitle").textContent = title; $("dlgBody").innerHTML = html; $("dlgSim").classList.toggle("hidden", !sim); $("dlgWrap").classList.add("open"); $("dlgWrap").setAttribute("aria-hidden", "false"); }
  function closeAll() { document.querySelectorAll(".sheet.open").forEach((s) => { s.classList.remove("open"); s.setAttribute("aria-hidden", "true"); }); $("dlgWrap").classList.remove("open"); $("dlgWrap").setAttribute("aria-hidden", "true"); hideTip(); }
  function renderLog() { $("logCount").textContent = S.log.length; $("logList").innerHTML = S.log.map((l) => `<li class="${l.kind}"><div class="w">${l.t} · ${esc(l.who)}</div>${esc(l.what)}</li>`).join("") || '<li class="faint">Nothing yet.</li>'; }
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
  const VIEWS = ["calendar", "summary", "ours", "memo", "portfolio"];
  function setView(v) {
    S.view = v;
    document.querySelectorAll(".tab").forEach((t) => { const on = t.dataset.view === v; t.classList.toggle("active", on); t.setAttribute("aria-selected", on); });
    document.querySelectorAll(".view").forEach((s) => s.classList.toggle("active", s.id === "view-" + v));
    hideTip(); renderView();
  }
  function renderView() { renderStrip(); ({ calendar: renderCalendar, summary: renderSummary, ours: renderOurs, memo: renderMemo, portfolio: renderPortfolio })[S.view](); }
  function bind() {
    $("persona").innerHTML = ROLES.map((r) => `<option value="${r.id}">${r.label}</option>`).join("");
    $("persona").addEventListener("change", (e) => { S.persona = e.target.value; log("Switched to " + roleLabel(S.persona)); renderView(); });
    document.addEventListener("click", (e) => {
      const el = e.target;
      const tab = el.closest(".tab"); if (tab) { setView(tab.dataset.view); return; }
      if (el.closest("[data-close]") || el.id === "dlgWrap") { closeAll(); return; }
      if (el.closest("#btnLog")) { renderLog(); openSheet("logSheet"); return; }
      if (el.closest("#btnChecks")) { openSheet("checksSheet"); return; }
      if (el.closest("#rerunChecks")) { const r = renderChecks(); log(`Checks run: ${r.filter((x) => x.ok).length} of ${r.length} pass`); return; }
      if (el.closest("#btnPresenter")) { togglePresenter(); return; }
      if (el.closest("#btnReset")) { reset(); return; }
      const w = el.closest("[data-why]"); if (w) { openDialog(WHY[w.dataset.why][0], WHY[w.dataset.why][1]); return; }
      const gv = el.closest("[data-goview]"); if (gv) { e.preventDefault(); setView(gv.dataset.goview); return; }
      const rid = el.closest("[data-rid]"); if (rid) { S.sel = rid.dataset.rid; log("Opened " + V[R[S.sel].vendor].name); setView("summary"); return; }
      const pk = el.closest("[data-pick]"); if (pk) { S.sel = pk.dataset.pick; renderView(); return; }
      if (el.closest("#approve")) { approve(); return; }
      if (el.closest("#send")) { send(); return; }
      const dc = el.closest("[data-decide]"); if (dc) { decide(dc.dataset.decide); return; }
      const ak = el.closest("[data-ack]"); if (ak) { acknowledge(ak.dataset.ack); return; }
      const pc = el.closest("[data-pcell]"); if (pc) { S.pcell = S.pcell === pc.dataset.pcell ? null : pc.dataset.pcell; renderPortfolio(); return; }
      if (el.closest("#dlMemo")) { const name = "soc2-summary-" + V[R[S.sel].vendor].name.toLowerCase().replace(/\W+/g, "-") + ".md"; const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([E.memoText(S.sel)], { type: "text/markdown" })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400); log("Downloaded " + name); return; }
      if (el.closest("#printMemo")) { log("Printed the " + V[R[S.sel].vendor].name + " memo"); window.print(); return; }
    });
    document.addEventListener("keydown", (e) => {
      const el = e.target;
      if (e.key === "Escape") { closeAll(); return; }
      if ((e.key === "Enter" || e.key === " ") && el.matches && el.matches("[data-rid], [data-pick]")) { e.preventDefault(); el.dispatchEvent(new MouseEvent("click", { bubbles: true })); return; }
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
  function reset() { const p = S.persona; S = fresh(); S.persona = p; $("persona").value = p; closeAll(); renderLog(); setView("calendar"); log("Reset: approvals, decisions, and acknowledgments cleared"); toast("Reset"); }

  bind(); renderLog();
  const r = renderChecks();
  setView("calendar");
  log(`Opened SOC 2 Brief; ${r.filter((x) => x.ok).length} of ${r.length} checks pass`);
  window.BC07App = { state: () => S, setView, select: (rid) => { S.sel = rid; renderView(); }, approve, send, decide, acknowledge, reset };
})();
