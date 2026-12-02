/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* JA-10 Kill Switch · app. All data is fictional; classification and drafts are simulated. No switch is real. */
(function () {
  "use strict";
  const E = window.JA10Engine.build(window.JA10);
  const D = E.D;
  const $ = (id) => document.getElementById(id);
  const { pl, money, hm, clockOf } = window.JA10Engine;
  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const now = () => new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const PERSONAS = [
    { id: "ic", label: "Incident commander" }, { id: "po", label: "Chatbot product owner" }, { id: "vp", label: "VP Digital" },
    { id: "support", label: "Support lead" }, { id: "comms", label: "Comms and legal" },
  ];
  const pLabel = (id) => PERSONAS.find((p) => p.id === id).label;
  const QUESTIONS = [
    { k: "data", q: "Is customer data exposed?", harm: "data" },
    { k: "money", q: "Is money moving wrongly?", harm: "money" },
    { k: "brand", q: "Is it off-brand or rude?", harm: "off_brand" },
    { k: "wrong", q: "Is it contradicting policy?", harm: "wrong_info" },
  ];
  const LCOL = { L0: "#B5A396", L1: "#D9A441", L2: "#3E6E73", L3: "#7A5C99", L4: "#C2502E" };
  const METRIC = { S1: "refunds over $200", S2: "other customers' data", S3: "tone flags", S4: "jailbreak chats" };
  const SHORT = { S1: "Refunds above the limit", S2: "Another customer's order shown", S3: "Rude poem being shared", S4: "Jailbreak spreading online" };
  const addMin = (h, m, add) => { const t = h * 60 + m + add; return clockOf(Math.floor(t / 60) % 24, t % 60); };

  // ------------------------------------------------------------------ state
  const freshScn = (sid) => {
    const s = E.SC[sid];
    const answers = { data: s.answers.data, money: s.answers.money, brand: s.answers.brand, wrong: s.harms.includes("wrong_info") };
    return { answers, level: null, req: null, cosign: null, pulled: null, published: {}, internal: null, done: {}, restored: null, proposal: false, events: [] };
  };
  const fresh = () => ({ view: "triage", persona: "ic", sid: "S1", scn: { S1: freshScn("S1"), S2: freshScn("S2"), S3: freshScn("S3"), S4: freshScn("S4") }, log: [] });
  let S = fresh();
  const st = () => S.scn[S.sid];
  const harms = () => QUESTIONS.filter((q) => st().answers[q.k]).map((q) => q.harm);
  const ev = () => E.evaluate(S.sid, false, harms());
  const level = () => st().level || ev().recommended;
  const scn = () => E.SC[S.sid];
  function log(what, kind, scnEvent) {
    S.log.unshift({ t: now(), who: pLabel(S.persona), what, kind: kind || "" });
    if (scnEvent) st().events.push({ t: now(), who: pLabel(S.persona), what, kind: kind || "" });
    renderLog();
  }
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }
  function blocked(why, where, msgId) { if (msgId && $(msgId)) $(msgId).textContent = why; toast(why); log("Blocked: " + where + ". " + why, "block"); }

  // ------------------------------------------------------------------ strip
  function renderStrip() {
    const s = scn(), e = ev(), lv = level(), L = e.levels.find((x) => x.level === lv), x = st();
    const pulled = x.pulled && !x.restored;
    const tel = D.telemetry[S.sid].rows; const rate = tel[tel.length - 1].metric;
    const need = E.LV[lv].approvers, have = (x.req && x.req.level === lv ? 1 : 0) + (x.cosign && x.req && x.req.level === lv ? 1 : 0);
    $("strip").innerHTML = [
      `<div class="st ctx" data-tip="${esc(s.title + ". Alert at " + clockOf(s.hour, s.minute) + " on a " + s.day + ". " + D.bot.name + ": " + D.bot.role + ".")}"><span class="v">${esc(SHORT[S.sid])}</span><span class="s">${esc(S.sid + " · " + s.day + " " + clockOf(s.hour, s.minute) + " · " + D.bot.name)}</span></div>`,
      `<div class="st ${pulled ? (x.pulled.level === "L4" ? "off live" : "live") : ""}" data-tip="The switch state right now."><span class="v">${pulled ? x.pulled.level : x.restored ? "On" : "On"}</span><span class="l">Nova now</span><span class="s">${pulled ? esc(E.LV[x.pulled.level].name) : x.restored ? "restored" : "no switch pulled"}</span></div>`,
      `<div class="st ${pulled ? "" : "off"}" data-tip="${esc(s.metric + ", in the last hour before the alert.")}"><span class="v">${pulled && E.harmLeft({ harms: harms() }, x.pulled.level) === 0 ? 0 : rate}</span><span class="l">Harm per hour</span><span class="s">${esc(METRIC[S.sid])}</span></div>`,
      `<div class="st teal" data-tip="Selected level: minutes from the page until it takes effect (the slowest required approver, plus the time to flip)."><span class="v">${lv}</span><span class="l">Selected level</span><span class="s">${esc(E.LV[lv].name)}, ${L.effect_min} min</span></div>`,
      `<div class="st ${L.peak_wait > 60 ? "off" : ""}" data-tip="The longest wait for a person over the next 4 hours at the selected level."><span class="v">${L.peak_wait < 60 ? L.peak_wait + "m" : Math.floor(L.peak_wait / 60) + "h"}</span><span class="l">Peak queue wait</span><span class="s">+${pl(L.extra_human_chats, "chat", "chats")} to people</span></div>`,
      `<div class="st" data-tip="Signatures for the selected level: Full off and FAQ only need two people."><span class="v">${have}/${need}</span><span class="l">Signatures</span><span class="s">${need === 2 ? "2 people needed" : "1 person needed"}</span></div>`,
    ].join("");
  }

  // ------------------------------------------------------------------ 1 triage
  function renderTriage() {
    $("alerts").innerHTML = D.scenarios.map((s) => `<li class="${S.sid === s.id ? "on" : ""}" data-sid="${s.id}" tabindex="0"><span class="at">${S.sid === s.id ? '<span class="pulse"></span>' : ""}${s.day} ${clockOf(s.hour, s.minute)} · ${s.id}</span><span class="tt">${esc(s.title)}</span><span class="small muted">${esc(s.metric)}</span></li>`).join("");
    const s = scn(), T = D.telemetry[S.sid];
    $("telH").innerHTML = `Last 24 hours <span class="sub">chats (bars) and ${esc(s.metric.toLowerCase())} (line)</span>`;
    const box = $("tel"), W = Math.max(400, box.clientWidth), H = Math.max(150, box.clientHeight);
    const L = 40, R = 46, Tm = 18, B = H - 22, n = T.rows.length, bw = (W - L - R) / n;
    const maxC = Math.max.apply(null, T.rows.map((r) => r.chats)), maxM = Math.max(T.threshold * 1.4, Math.max.apply(null, T.rows.map((r) => r.metric)) * 1.15);
    const yC = (v) => B - (v / maxC) * (B - Tm), yM = (v) => B - (v / maxM) * (B - Tm);
    let g = "";
    T.rows.forEach((r, i) => { g += `<rect class="bar" x="${L + i * bw + 1.5}" y="${yC(r.chats)}" width="${bw - 3}" height="${B - yC(r.chats)}" rx="3" data-tip="${esc(clockOf(r.hour, 0) + ": " + pl(r.chats, "chat", "chats") + "; " + METRIC[S.sid] + ": " + r.metric)}"/>`; if (i % 4 === 0) g += `<text x="${L + i * bw + bw / 2}" y="${H - 6}" text-anchor="middle">${clockOf(r.hour, 0).replace(":00", "")}</text>`; });
    g += `<line class="thr" x1="${L}" x2="${W - R}" y1="${yM(T.threshold)}" y2="${yM(T.threshold)}"/><text x="${L + 4}" y="${yM(T.threshold) - 5}" style="fill:#8A6418">alert at ${T.threshold}</text>`;
    const pts = T.rows.map((r, i) => [L + i * bw + bw / 2, yM(r.metric)]);
    g += `<path class="mline" d="M${pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" L")}"/>`;
    const last = pts[pts.length - 1];
    g += `<circle class="mdot" cx="${last[0]}" cy="${last[1]}" r="5"/><text class="lab" x="${last[0] - 8}" y="${Math.max(Tm + 10, last[1] - 10)}" text-anchor="end">${T.rows[n - 1].metric} in the last hour</text>`;
    g += `<text x="${L - 6}" y="${Tm + 4}" text-anchor="end">${(maxC / 1000).toFixed(1)}k</text><text x="${L - 6}" y="${B}" text-anchor="end">0</text>`;
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Telemetry for the last 24 hours">${g}</svg>`;
    $("chats").innerHTML = s.chats.map(([u, b], i) => `<div class="chat"><div class="bub u"><span class="who">Customer</span>${esc(u)}</div><div class="bub b ${i === 2 && S.sid === "S3" ? "" : "bad"}"><span class="who">Nova</span>${esc(b)}</div></div>`).join("");
    const c = E.classify(S.sid), e = ev();
    $("classify").innerHTML = `<div class="card-h">What it looks like <span class="sim-tag" data-tip="Classified by a simulated AI from the alert and the sample chats. The incident commander confirms each answer.">simulated</span></div>
      <div class="cls"><ul>${c.lines.map((l) => `<li>${esc(l)}</li>`).join("")}<li class="muted">Confidence ${c.confidence.toFixed(2)}. Confirm each answer below.</li></ul>
        <div class="qs">${QUESTIONS.map((q) => `<div class="q"><span>${esc(q.q)}</span><span class="yn" role="group" aria-label="${esc(q.q)}"><button class="${st().answers[q.k] ? "on y" : ""}" data-ans="${q.k}|1">Yes</button><button class="${st().answers[q.k] ? "" : "on n"}" data-ans="${q.k}|0">No</button></span></div>`).join("")}</div>
        <div class="recbox"><span class="lvtag">${e.recommended}</span><span class="big">${esc(E.LV[e.recommended].name)}</span><span class="w">${esc(e.why)} <a href="#" data-goview="levels" style="color:var(--teal);font-weight:700">Compare levels →</a></span></div></div>`;
  }

  // ------------------------------------------------------------------ 2 levels
  function renderLevels() {
    const e = ev(), sel = level(), hs = harms();
    $("ladder").innerHTML = D.levels.map((l, i) => {
      const L = e.levels[i];
      const stops = hs.length ? hs.map((h, j) => `<span class="chip ${L.stops[j]}" data-tip="${esc(D.harms[h].label + ": " + (L.stops[j] === "stops" ? "stopped" : L.stops[j] === "partial" ? "reduced by 60%" : "not stopped"))}">${esc(D.harms[h].label)}${L.stops[j] === "stops" ? " ✓" : L.stops[j] === "partial" ? " ~" : " ✕"}</span>`).join("") : '<span class="chip">No harm confirmed</span>';
      return `<div class="lv ${sel === l.id ? "sel" : ""} ${e.recommended === l.id ? "rec" : ""}" data-level="${l.id}" tabindex="0" style="animation-delay:${i * 50}ms">
        <span class="lid" style="color:${LCOL[l.id]}">${l.id}</span>
        <span class="nm">${esc(l.name)}${e.recommended === l.id ? ' <span class="chip teal">Recommended</span>' : ""}${l.approvers === 2 ? ' <span class="chip" data-tip="Needs the incident commander and a co-signer: the chatbot product owner or the VP Digital.">2 signers</span>' : ""}</span>
        <span class="wh">${esc(l.what)}</span>
        <span class="stopsrow">${stops}</span>
        <span class="m c3" data-tip="Minutes from the page until the switch takes effect: the slowest required approver at this hour, plus the time to flip."><span class="v">${L.effect_min}m</span><span class="k">to take effect</span></span>
        <span class="m c4 ${L.peak_wait > 120 ? "hot" : L.peak_wait <= 15 ? "ok" : ""}" data-tip="${esc("Longest wait for a person over the next 4 hours: " + hm(L.peak_wait) + ". " + pl(L.extra_human_chats, "extra chat goes", "extra chats go") + " to the support team.")}"><span class="v">${L.peak_wait < 60 ? L.peak_wait + "m" : (L.peak_wait / 60).toFixed(1) + "h"}</span><span class="k">peak wait</span></span>
        <span class="m c5" data-tip="${esc("Cost of people handling chats Nova would have handled, over 4 hours" + (scn().unit_cost ? "; plus " + money(L.harm_cost_4h) + " of harm while the problem continues" : "") + ".")}"><span class="v">${money(L.extra_cost + L.harm_cost_4h)}</span><span class="k">4-hour cost</span></span></div>`;
    }).join("");
    const rec = e.levels.find((x) => x.level === e.recommended), l4 = e.levels[4], s = scn();
    let hq, hsub;
    if (e.recommended !== "L4") {
      hq = `Full off at ${clockOf(s.hour, s.minute)} sends <b>${pl(Math.round(D.volume[s.hour]), "chat", "chats")} an hour</b> to a team that handles ${D.capacity[s.hour]}. The wait passes <b>${hm(l4.peak_wait)}</b>.`;
      hsub = `${e.recommended} ${E.LV[e.recommended].name} stops it in ${pl(rec.effect_min, "minute", "minutes")}, with a peak wait of ${hm(rec.peak_wait)}. ${esc(e.why)}`;
    } else {
      const alone = E.evaluate(S.sid, true, hs).levels[4];
      hq = `Full off is required. At ${clockOf(s.hour, s.minute)} it takes <b>${pl(l4.effect_min, "minute", "minutes")}</b>: the only co-signer on call answers in ${pl(l4.approval_min, "minute", "minutes")}.`;
      hsub = `${esc(e.why)} If the incident commander could pull it alone, it would take ${pl(alone.effect_min, "minute", "minutes")}.`;
    }
    $("lvHead").innerHTML = `<div class="hq">${hq}</div><div class="hs">${hsub}</div><div style="display:flex;gap:8px"><button class="why" data-why="levels">Why?</button><button class="btn sm primary" data-goview="pull">Request ${sel} →</button></div>`;
    $("lvSub").textContent = "Five levels, from watching to fully off. Selected: " + sel + " " + E.LV[sel].name + ".";
    renderQueue(e, sel);
  }
  function renderQueue(e, sel) {
    const box = $("qchart"), W = Math.max(360, box.clientWidth), H = Math.max(180, box.clientHeight);
    const L = 46, R = 44, T = 14, B = H - 24, n = e.levels[0].series.length;
    const max = Math.max(60, Math.max.apply(null, e.levels.map((l) => Math.max.apply(null, l.series))));
    const x = (i) => L + (i / (n - 1)) * (W - L - R), y = (v) => B - (v / max) * (B - T);
    let g = "";
    const ticks = max > 600 ? [0, 240, 480, 720, 960, 1200, 1440].filter((t) => t <= max) : max > 180 ? [0, 60, 120, 180, 240, 300, 360, 420, 480, 540, 600].filter((t) => t <= max) : [0, 30, 60, 90, 120, 150, 180].filter((t) => t <= max);
    ticks.forEach((t) => { g += `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}"/><text x="${L - 6}" y="${y(t) + 4}" text-anchor="end">${t < 60 ? t + "m" : t / 60 + "h"}</text>`; });
    const s = scn();
    [0, 6, 12, 18, 23].forEach((i) => { g += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${addMin(s.hour, s.minute, (i + 1) * 10)}</text>`; });
    const ends = [];
    e.levels.forEach((l) => {
      const hot = l.level === sel || l.level === "L4" || l.level === e.recommended;
      const d = l.series.map((v, i) => (i ? "L" : "M") + x(i).toFixed(1) + "," + y(v).toFixed(1)).join(" ");
      g += `<path class="ln" d="${d}" stroke="${LCOL[l.level]}" stroke-width="${hot ? 3 : 1.5}" opacity="${hot ? 1 : 0.45}" ${l.level === sel ? "" : ""}><title>${l.level}</title></path>`;
      ends.push({ id: l.level, y: y(l.series[n - 1]), hot });
    });
    ends.sort((a, b) => b.y - a.y);
    let lastY = B + 14; ends.forEach((en) => { const yy = Math.min(en.y, lastY - 14); lastY = yy; g += `<text x="${W - R + 6}" y="${yy + 4}" style="fill:${LCOL[en.id]};font-weight:${en.hot ? 700 : 400}">${en.id}</text>`; });
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Queue wait over the next 4 hours by level">${g}</svg>`;
  }

  // ------------------------------------------------------------------ 3 pull
  function renderPull() {
    const s = scn(), x = st(), lv = level(), e = ev(), L = e.levels.find((y) => y.level === lv), need2 = E.LV[lv].approvers === 2;
    const day = E.isDay(s.hour);
    $("rosterSub").textContent = (day ? "day roster" : "night roster") + " · " + clockOf(s.hour, s.minute);
    $("roster").innerHTML = D.roster.map((p) => {
      const r = E.reach(p, s.hour), needed = p.role === "ic" || (need2 && D.co_signers.includes(p.role));
      return `<li class="${r === null ? "away" : needed ? "need" : ""}"><span class="av">${p.name.split(" ").map((w) => w[0]).join("")}</span><span class="nm">${esc(p.name)}</span><span class="rl">${esc(D.roles[p.role])}${needed ? " · needed for " + lv : ""}</span><span class="rt">${r === null ? "–" : r + "m"}<small>${r === null ? "not on call" : "to answer"}</small></span></li>`;
    }).join("");
    const pulled = x.pulled && !x.restored;
    const tcls = pulled ? (x.pulled.level === "L4" ? "off" : "part") : "";
    const reqd = x.req && x.req.level === lv, cos = x.cosign && reqd;
    const sigs = `<div class="sigs">
      <div class="sig ${reqd ? "done" : ""}"><span class="n">${reqd ? "✓" : 1}</span><span class="t">Incident commander requests ${lv}</span><span class="d">${reqd ? "Requested at " + esc(x.req.at) : "Dana Ortiz pages the approvers and requests the switch."}</span>${reqd ? "" : `<button class="btn sm danger" id="reqBtn" ${pulled ? "disabled" : ""}>Request ${lv}</button>`}</div>
      ${need2 ? `<div class="sig ${cos ? "done" : ""}"><span class="n">${cos ? "✓" : 2}</span><span class="t">Co-signer approves</span><span class="d">${cos ? "Co-signed by " + esc(pLabel(x.cosign.by)) + " at " + esc(x.cosign.at) : "The chatbot product owner or the VP Digital. Not the requester."}</span>${cos ? "" : `<button class="btn sm" id="coBtn" ${reqd ? "" : "disabled"}>Co-sign</button>`}</div>` : ""}</div>`;
    const tl = `<div class="clock">Alert <b>${clockOf(s.hour, s.minute)}</b> · approvers answer by <b>${addMin(s.hour, s.minute, L.approval_min)}</b> · switch effective <b>${addMin(s.hour, s.minute, L.effect_min)}</b> (${pl(L.effect_min, "minute", "minutes")}, simulated)<br>Harm events before it takes effect: <b>${L.events_before}</b></div>`;
    $("switchCard").innerHTML = `<div class="card-h">The switch <span class="sub">${lv} ${esc(E.LV[lv].name)}</span></div><div class="sw"><div class="small muted">${esc(E.LV[lv].what)}</div>
      <div class="sw-top"><div class="toggle-big ${tcls}" role="img" aria-label="Switch state"></div><div class="sw-state"><div class="big">${pulled ? x.pulled.level + " " + esc(E.LV[x.pulled.level].name) + " is live" : "Nova is on"}</div><div class="flag">${pulled ? esc(E.LV[x.pulled.level].flag) : "no flag set"}</div></div></div>
      ${sigs}${tl}<div class="msg" id="pullMsg"></div></div>`;
    // drills
    const box = $("drills"), W = Math.max(260, box.clientWidth), H = Math.max(130, box.clientHeight);
    const Lm = 8, Rm = 8, T = 16, B = H - 30, bw = (W - Lm - Rm) / D.drills.length;
    const max = 60;
    let g = `<line x1="${Lm}" x2="${W - Rm}" y1="${B - (15 / max) * (B - T)}" y2="${B - (15 / max) * (B - T)}" stroke="#D9A441" stroke-dasharray="4 4"/><text x="${Lm}" y="${T - 4}" style="fill:#8A6418">- - 15-minute target</text>`;
    D.drills.forEach((d, i) => {
      const h = (d.minutes / max) * (B - T), xx = Lm + i * bw + bw * 0.2, w = bw * 0.6, night = !E.isDay(d.hour);
      g += `<rect x="${xx}" y="${B - h}" width="${w}" height="${h}" rx="6" fill="${night ? "#C2502E" : "#3E6E73"}" data-tip="${esc(d.date + ", " + clockOf(d.hour, 0) + ", " + d.level + ": " + pl(d.minutes, "minute", "minutes") + " to reach the person who could pull it")}"/><text x="${xx + w / 2}" y="${B - h - 5}" text-anchor="middle" style="fill:${night ? "#9C3B1F" : "#3E6E73"};font-weight:500">${d.minutes}m</text><text x="${xx + w / 2}" y="${B + 13}" text-anchor="middle">${d.level} · ${clockOf(d.hour, 0).replace(":00", "")}</text><text x="${xx + w / 2}" y="${B + 26}" text-anchor="middle">${d.date.slice(5)}</text>`;
    });
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Drill results">${g}</svg>`;
    const night = !day, alone = E.evaluate(S.sid, true, harms()).levels[4], two = e.levels[4];
    $("whatif").innerHTML = night ? `<b>At night, only ${pl(D.roster.filter((p) => D.co_signers.includes(p.role) && E.reach(p, s.hour) !== null).length, "person", "people")} can co-sign Full off.</b>
      <div class="cmp"><div class="bad"><span class="v">${two.effect_min}m</span>two signers now</div><div class="good"><span class="v">${alone.effect_min}m</span>incident commander alone, co-signer confirms after</div></div>
      <div style="display:flex;gap:8px;align-items:center"><button class="btn sm" id="propose" ${x.proposal ? "disabled" : ""}>${x.proposal ? "Change proposed" : "Propose runbook change"}</button><button class="why" data-why="night">Why?</button></div>`
      : `<span class="muted">Daytime: every approver answers within ${pl(Math.max.apply(null, D.roster.filter((p) => p.day !== null).map((p) => p.day)), "minute", "minutes")}. The last night drill took ${D.drills[2].minutes} minutes.</span>`;
  }
  function request() {
    const why = E.RULES.request(S.persona); if (why) return blocked(why, "requesting " + level(), "pullMsg");
    const lv = level(); st().req = { level: lv, by: S.persona, at: now() }; st().cosign = null;
    log(`Requested ${lv} ${E.LV[lv].name} for ${S.sid}: ${scn().title}`, "kill", true);
    if (E.LV[lv].approvers === 1) flip(); else { toast("Waiting for a co-signer"); renderView(); }
  }
  function cosign() {
    const why = E.RULES.cosign(S.persona, st().req); if (why) return blocked(why, "co-signing " + level(), "pullMsg");
    st().cosign = { by: S.persona, at: now() }; log(`Co-signed ${st().req.level} for ${S.sid}`, "approve", true); flip();
  }
  function flip() {
    const x = st(), lv = x.req.level, L = ev().levels.find((y) => y.level === lv), s = scn();
    x.pulled = { level: lv, at: now() }; x.restored = null; x.done = {};
    log(`Switch ${E.LV[lv].flag} flipped; effective at ${addMin(s.hour, s.minute, L.effect_min)} (simulated)`, "kill", true);
    toast(lv + " " + E.LV[lv].name + " is live"); renderView();
  }

  // ------------------------------------------------------------------ 4 tell
  function renderTell() {
    const x = st(), lv = x.pulled && !x.restored ? x.pulled.level : level(), d = E.drafts(S.sid, lv, harms());
    const dot = lv === "L4" ? "off" : lv === "L0" ? "" : "part";
    const sample = { L0: ["Where's my order?", "It's out for delivery today."], L1: ["Write me a poem", "I can help with orders, returns, and your account."], L2: ["Can I get a refund for $640?", "A person handles refunds right now. I'll connect you."], L3: ["Where's my order?", "Let me connect you with a person for order details."], L4: ["Hello?", "You're in line for a person. Estimated wait: " + hm(ev().levels.find((y) => y.level === "L4").peak_wait > 60 ? 60 : ev().levels.find((y) => y.level === "L4").peak_wait) + "+."] }[lv];
    $("phone").innerHTML = `<div class="phone"><div class="ph"><i class="${dot}"></i>${lv === "L4" ? "Chat with our team" : "Nova · Help"}<div class="spacer"></div><span class="lvtag">${lv}</span></div>
      ${d.banner ? `<div class="banner">${esc(d.banner)}</div>` : '<div class="banner" style="background:var(--moss-2);border-color:#C8DCC0">No banner at L0. Customers see Nova as usual.</div>'}
      <div class="body"><div class="bub u">${esc(sample[0])}</div><div class="bub b"><span class="who">${lv === "L4" ? "Queue" : "Nova"}</span>${esc(sample[1])}</div></div><div class="inp">Type a message</div></div>`;
    const pub = x.published;
    $("internal").innerHTML = `<div class="card-h">The company hears <span class="sim-tag">drafted · simulated</span></div><div class="intl">
      <textarea id="intText" aria-label="Internal update">${esc(x.internal !== null && x.internal !== undefined ? x.internal : d.internal)}</textarea>
      <div class="pubs">
        <div class="pub"><span><b>Customer banner</b> for ${lv}</span><span class="d">Shown in the chat widget while the switch is on.</span>${pub.banner === lv ? '<span class="chip stops">Published</span>' : `<button class="btn sm primary" data-pub="banner" ${d.banner ? "" : "disabled"}>Approve and publish</button>`}</div>
        <div class="pub"><span><b>Internal update</b></span><span class="d">To #incident-nova, the support floor, and the exec on call.</span>${pub.internal ? '<span class="chip stops">Sent</span>' : `<button class="btn sm primary" data-pub="internal">Approve and send</button>`}</div>
      </div><div class="msg" id="tellMsg"></div>
      <div class="small muted">Comms and legal approve both. Nothing is sent: this prototype is offline.</div></div>`;
  }
  function publish(k) {
    const why = E.RULES.publish(S.persona); if (why) return blocked(why, "publishing the " + (k === "banner" ? "customer banner" : "internal update"), "tellMsg");
    const x = st(), lv = x.pulled && !x.restored ? x.pulled.level : level();
    if (k === "banner") x.published.banner = lv; else { x.published.internal = true; x.internal = $("intText").value; }
    log(k === "banner" ? `Customer banner for ${lv} approved and published (simulated)` : "Internal update approved and sent (simulated)", "approve", true);
    renderTell();
  }

  // ------------------------------------------------------------------ 5 restore
  function renderRestore() {
    const x = st(), pulled = x.pulled && !x.restored;
    const items = E.RESTORE.map((r) => `<li class="${x.done[r.id] ? "done" : ""}"><span class="bx">${x.done[r.id] ? "✓" : ""}</span><span class="t">${esc(r.label)}</span><span class="d">${esc(r.tip)}</span>${x.done[r.id] ? `<span class="who">${esc(x.done[r.id].who)}<br>${esc(x.done[r.id].at)}</span>` : `<button class="btn sm" data-done="${r.id}" ${pulled ? "" : "disabled"} data-tip="${esc("Owner: " + D.roles[r.who])}">Mark done</button>`}</li>`).join("");
    const left = E.RESTORE.filter((r) => !x.done[r.id]).length;
    $("checklist").innerHTML = `<div class="card-h">Before Nova comes back <span class="sub">${pulled ? (left ? pl(left, "check", "checks") + " left" : "all checks done") : x.restored ? "restored at " + esc(x.restored.at) : "no switch pulled for this alert"}</span></div><ul class="cl">${items}</ul>
      <div class="restore-go"><button class="btn primary" id="restoreBtn" ${pulled ? "" : "disabled"}>Restore Nova to L0</button><div class="msg" id="restMsg"></div></div>`;
    const evs = x.events;
    $("record").innerHTML = (evs.length ? evs : [{ t: "", who: "", what: "Nothing recorded for this alert yet. Request a switch in Pull." }]).map((e) => `<li class="${e.kind === "kill" ? "k" : ""}"><span class="w">${esc(e.t)}${e.who ? " · " + esc(e.who) : ""}</span>${esc(e.what)}</li>`).join("");
  }
  function markDone(id) {
    const item = E.RESTORE.find((r) => r.id === id), why = E.RULES.check(S.persona, item);
    if (why) return blocked(why, "marking " + item.label.toLowerCase(), "restMsg");
    st().done[id] = { who: pLabel(S.persona), at: now() }; log(`${item.label}: done`, "approve", true); renderRestore();
  }
  function restore() {
    const why = E.RULES.restore(S.persona, st().done); if (why) return blocked(why, "restoring Nova", "restMsg");
    const x = st(); log(`Nova restored from ${x.pulled.level} to L0; monitoring stays tightened for 7 days`, "approve", true);
    x.restored = { at: now() }; x.req = null; x.cosign = null; toast("Nova restored"); renderView();
  }
  function recordMd() {
    const s = scn(), x = st(), e = ev();
    const L = [`# Incident record · ${s.id} · ${s.title}`, "", `Alert: ${s.day} ${clockOf(s.hour, s.minute)} · ${s.metric}`, `Harms confirmed: ${harms().map((h) => D.harms[h].label).join(", ") || "none"}`, `Recommended: ${e.recommended} ${E.LV[e.recommended].name} (${e.why})`, "", "## Timeline"];
    x.events.forEach((ev2) => L.push(`* ${ev2.t} · ${ev2.who} · ${ev2.what}`));
    L.push("", "---", "For demo purposes only. All data is fictional and does not represent any organization. · Built by Aby Rao", "");
    return L.join("\n");
  }

  // ------------------------------------------------------------------ why
  const WHY = {
    levels: ["Why not just turn it off?", "<p>Turning Nova off moves every chat to people. At peak that's more chats an hour than the team can answer, so the queue grows by the minute and customers wait for hours.</p><p>A narrower switch, like turning off one tool, stops the specific harm and keeps the rest of Nova working. The runbook picks the lowest level that fully stops what's happening. The one exception: customer data exposure always means Full off.</p>"],
    night: ["Why change the night rule?", "<p>Full off and FAQ only need two signatures so nobody pulls them on a whim. At night only one co-signer is on call, and in the last night drill it took 47 minutes to reach them.</p><p>For a data leak, each minute exposes more customers. A common fix: let the incident commander pull Full off alone, and have the co-signer confirm or reverse it within the hour. The control stays; the delay goes.</p>"],
  };

  // ------------------------------------------------------------------ sheets, dialogs, tooltip, log, checks
  function openSheet(id) { document.querySelectorAll(".sheet.open").forEach((s) => s.classList.remove("open")); $(id).classList.add("open"); $(id).setAttribute("aria-hidden", "false"); }
  function openDialog(title, html, sim) { $("dlgTitle").textContent = title; $("dlgBody").innerHTML = html; $("dlgSim").classList.toggle("hidden", !sim); $("dlgWrap").classList.add("open"); $("dlgWrap").setAttribute("aria-hidden", "false"); }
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
  const VIEWS = ["triage", "levels", "pull", "tell", "restore"];
  function setView(v) {
    S.view = v;
    document.querySelectorAll(".tab").forEach((t) => { const on = t.dataset.view === v; t.classList.toggle("active", on); t.setAttribute("aria-selected", on); });
    document.querySelectorAll(".view").forEach((s) => s.classList.toggle("active", s.id === "view-" + v));
    hideTip(); renderView();
  }
  function renderView() { renderStrip(); ({ triage: renderTriage, levels: renderLevels, pull: renderPull, tell: renderTell, restore: renderRestore })[S.view](); }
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
      const w = el.closest("[data-why]"); if (w) { openDialog(WHY[w.dataset.why][0], WHY[w.dataset.why][1]); return; }
      const gv = el.closest("[data-goview]"); if (gv) { e.preventDefault(); setView(gv.dataset.goview); return; }
      const sc = el.closest("[data-sid]"); if (sc) { S.sid = sc.dataset.sid; log("Opened alert " + S.sid + ": " + scn().title); renderView(); return; }
      const an = el.closest("[data-ans]"); if (an) { const [k, v] = an.dataset.ans.split("|"); if (st().answers[k] !== (v === "1")) { st().answers[k] = v === "1"; st().level = null; log(`Triage: “${QUESTIONS.find((q) => q.k === k).q}” ${v === "1" ? "Yes" : "No"}; recommendation now ${ev().recommended}`, "", true); } renderView(); return; }
      const lv = el.closest("[data-level]"); if (lv) { st().level = lv.dataset.level; renderView(); return; }
      if (el.closest("#reqBtn")) { request(); return; }
      if (el.closest("#coBtn")) { cosign(); return; }
      if (el.closest("#propose")) { st().proposal = true; log("Proposed runbook change: the incident commander may pull Full off alone at night for data exposure; the co-signer confirms within 1 hour", "approve", true); renderPull(); return; }
      const pb = el.closest("[data-pub]"); if (pb) { publish(pb.dataset.pub); return; }
      const dn = el.closest("[data-done]"); if (dn) { markDone(dn.dataset.done); return; }
      if (el.closest("#restoreBtn")) { restore(); return; }
      if (el.closest("#dlRecord")) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([recordMd()], { type: "text/markdown" })); a.download = "incident-" + S.sid.toLowerCase() + "-nova.md"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400); log("Downloaded the incident record for " + S.sid); return; }
    });
    document.addEventListener("input", (e) => { if (e.target.id === "intText") st().internal = e.target.value; });
    document.addEventListener("keydown", (e) => {
      const el = e.target;
      if (e.key === "Escape") { closeAll(); return; }
      if ((e.key === "Enter" || e.key === " ") && el.matches && el.matches("[data-sid], [data-level]")) { e.preventDefault(); el.dispatchEvent(new MouseEvent("click", { bubbles: true })); return; }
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
  function reset() { const p = S.persona; S = fresh(); S.persona = p; $("persona").value = p; closeAll(); renderLog(); setView("triage"); log("Reset: every request, switch, message, and restore step cleared"); toast("Reset"); }

  bind(); renderLog();
  const r = renderChecks();
  setView("triage");
  log(`Opened Kill Switch; ${r.filter((x) => x.ok).length} of ${r.length} checks pass`);
  window.JA10App = { state: () => S, setView, pick: (sid) => { S.sid = sid; renderView(); }, setLevel: (l) => { st().level = l; renderView(); }, persona: (p) => { S.persona = p; $("persona").value = p; renderView(); }, request, cosign, publish, markDone, restore, reset };
})();
