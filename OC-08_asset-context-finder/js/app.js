/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* OC-08 Context · app. All hosts, IPs, people, and suppliers are fictional. The finder only suggests: nothing is scanned, blocked, or changed. */
(function () {
  "use strict";
  const E = window.OC08Engine.build(window.OC08);
  const D = E.D;
  const { pl } = window.OC08Engine;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const now = () => new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const PERSONAS = [{ id: "analyst", label: "SOC analyst · Kim Tran" }, { id: "asset", label: "Asset manager · Rosa Diaz" }, { id: "network", label: "Network lead · Owen Park" }];
  const pLabel = (id) => PERSONAS.find((p) => p.id === id).label;
  const pName = (id) => pLabel(id).split(" · ")[1];
  const TRIES = [["10.42.8.17", "the alert"], ["crm-api", "two nodes"], ["payroll", "two matches"], ["Helix Voice", "an app name"], ["siem-collector-2", "gone quiet"], ["brightline", "a SaaS app"], ["10.40.2.33", "a printer"], ["10.99.1.250", "unknown"]];
  const ALERT = { at: "02:06", ip: "10.42.8.17", text: "1,412 failed SFTP logins from 3 internet addresses in 9 minutes." };
  const SRC_SHORT = { cmdb: "CMDB", dns: "DNS", cloud: "Cloud", ipam: "IPAM", idp: "IdP", asm: "Scan", flows: "Flow logs", hr: "HR", proc: "Procurement", bia: "BIA" };
  const ageTxt = (d) => d === 0 ? "today" : d + " d";

  // ------------------------------------------------------------------ state
  const fresh = () => ({ view: "lookup", persona: "analyst", q: "", hits: null, sel: null, anim: false, act: {}, log: [] });
  let S = fresh();
  const R = () => (S.sel ? E.reconcile(S.sel) : null);
  const F = (r, k) => r.fields.find((f) => f.field === k);
  const act = () => (S.act[S.sel] = S.act[S.sel] || { fix: null, block: null, note: null });
  function log(what, kind) { S.log.unshift({ t: now(), who: pLabel(S.persona), what, kind: kind || "" }); renderLog(); }
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }
  function blocked(why, where, msgId) { if (msgId && $(msgId)) $(msgId).textContent = why; toast(why); log("Blocked: " + where + ". " + why, "block"); }

  // ------------------------------------------------------------------ value helpers
  const departed = (r) => /^(Left|On leave)/.test(F(r, "owner_status").value || "");
  const exposed = (r) => /open to the internet/.test(F(r, "exposure").value || "");
  function show(f) {
    if (f.value === null) return f.field === "exposure" ? "Not seen by the attack surface scan" : f.field === "supplier" ? "None on record" : "No source has this";
    if (Array.isArray(f.value)) return f.value.join(", ");
    return f.value;
  }
  const flagged = (r, f) => (f.field === "owner_status" && departed(r)) || (f.field === "exposure" && exposed(r)) || (f.field === "status" && f.value !== null && f.value !== "Active");
  const CONF = { high: "High confidence: every source agrees and the record used is under 180 days old.", medium: "Medium confidence: sources disagree. The card uses the higher-authority source.", low: "Low confidence: the record used is older than 180 days.", none: "No source has a value for this field." };

  // ------------------------------------------------------------------ strip
  function renderStrip() {
    const r = R();
    if (!r) {
      const nf = S.hits && S.hits.length === 0;
      $("strip").innerHTML = `<div class="st ctx" data-tip="Look up an IP, hostname, or app to fill in the strip."><span class="v">${nf ? "Not found: " + esc(S.q) : S.hits && S.hits.length > 1 ? pl(S.hits.length, "match", "matches") + " for “" + esc(S.q) + "”" : "No lookup yet"}</span><span class="s">${nf ? "No record in any of the 10 sources" : "Start with the alert IP: " + ALERT.ip}</span></div>` +
        ["Criticality", "Owner", "Exposure", "Sources disagree", "Time"].map((l) => `<div class="st"><span class="v muted">–</span><span class="l">${l}</span><span class="s">&nbsp;</span></div>`).join("");
      return;
    }
    const crit = F(r, "criticality"), own = F(r, "owner"), os = F(r, "owner_status"), ex = F(r, "exposure");
    const exV = r.asset.truth.environment === "SaaS" ? "SaaS" : exposed(r) ? "Internet" : ex.value === null ? "Unknown" : "Internal";
    $("strip").innerHTML = [
      `<div class="st ctx" data-tip="${esc(r.hostname + ": " + r.what)}"><span class="v">${esc(r.hostname)}</span><span class="s">${esc(show(F(r, "ips")) + " · " + r.asset.truth.service)}</span></div>`,
      `<div class="st ${crit.value === "Tier 1" ? "hot" : ""}" data-tip="${esc("Criticality from the business impact analysis. " + r.asset.truth.service + " costs " + money(r.downtime_per_hour) + " per hour when it's down.")}"><span class="v">${esc((crit.value || "–").replace("Tier ", "T"))}</span><span class="l">Criticality</span><span class="s">${money(r.downtime_per_hour)} per hour down</span></div>`,
      `<div class="st ${departed(r) ? "hot" : ""}" data-tip="${esc("Owner from the identity provider, checked against the HR directory: " + own.value + ", " + (os.value || "unknown") + ".")}"><span class="v">${esc(departed(r) ? (os.value.startsWith("Left") ? "Left" : "Away") : os.value === "Team" ? "Team" : "OK")}</span><span class="l">Owner</span><span class="s">${esc(own.value || "None on record")}</span></div>`,
      `<div class="st ${exposed(r) ? "hot" : "cy"}" data-tip="${esc("From the attack surface scan: " + show(ex) + ".")}"><span class="v">${exV}</span><span class="l">Exposure</span><span class="s">${esc(exposed(r) ? ex.value.replace(/ \(.*$| open to the internet/g, "") : ex.value === null ? "not scanned" : r.asset.truth.environment === "SaaS" ? "vendor-hosted" : "not reachable")}</span></div>`,
      `<div class="st ${r.conflicts.length ? "hot" : "good"}" data-tip="${esc(r.conflicts.length ? "Fields where at least two sources hold different values: " + r.conflicts.map((k) => F(r, k).label.toLowerCase()).join(", ") + "." : "Every source that holds a field agrees on it.")}"><span class="v">${r.conflicts.length}/${r.fields.length}</span><span class="l">Sources disagree</span><span class="s">${esc(E.conflictText(r.conflicts.length))}</span></div>`,
      `<div class="st good" data-tip="${esc("By hand: " + pl(r.sources.length, "console", "consoles") + ", about " + r.manual_minutes + " minutes (each source's lookup time from the analysts' timing study). Here: about 20 seconds.")}"><span class="v">20s</span><span class="l">Here, vs by hand</span><span class="s">${r.manual_minutes} min by hand</span></div>`,
    ].join("");
  }

  // ------------------------------------------------------------------ lookup view
  function renderLookup() {
    $("alertCard").innerHTML = `<div class="ah"><span class="dot"></span>SIEM alert · ${ALERT.at} · High</div><div class="at"><button class="ip" data-find="${ALERT.ip}" data-tip="Look up this address.">${ALERT.ip}</button> ${esc(ALERT.text)} Nobody on shift knows what this server is.</div>`;
    $("tries").innerHTML = TRIES.map(([q, w]) => `<button class="try ${S.q.toLowerCase() === q.toLowerCase() ? "on" : ""}" data-find="${esc(q)}"><span class="tq">${esc(q)}</span><span class="tw">${esc(w)}</span></button>`).join("");
    if (document.activeElement !== $("q")) $("q").value = S.q;
    const r = R();
    $("hint").textContent = !S.hits ? "Press / to jump here." : S.hits.length === 0 ? "Not found in any of the 10 sources." : S.hits.length > 1 ? pl(S.hits.length, "match", "matches") + ". Pick one." : "Found in " + pl(r.sources.length, "source", "sources") + ".";
    renderCard(r); renderSources(r); renderCalls(r);
    S.anim = false;
  }
  function renderCard(r) {
    const el = $("assetCard");
    if (!S.hits) { el.innerHTML = `<div class="empty"><div><div class="big">What is ${ALERT.ip}?</div>Paste an IP, hostname, or app name.<br>The card fills in from DNS, cloud, IPAM, the CMDB, and six more sources.<br><br><button class="btn primary" data-find="${ALERT.ip}">Look up ${ALERT.ip}</button></div></div>`; return; }
    if (S.hits.length === 0) {
      el.innerHTML = `<div class="empty"><div><div class="big">${esc(S.q)}</div>Not found in any of the 10 sources. The finder doesn't guess.<br>Next: search 30 days of flow logs, or ask the network team who allocated it.<br><br><span class="chip">Checked: ${D.sources.map((s) => SRC_SHORT[s.id]).join(", ")}</span></div></div>`; return;
    }
    if (S.hits.length > 1) {
      el.innerHTML = `<div class="card-h">${pl(S.hits.length, "match", "matches")} for “${esc(S.q)}”</div><div class="picks">${S.hits.map((id) => { const x = E.reconcile(id); return `<button class="pick" data-pick="${id}"><span class="hn">${esc(x.hostname)}</span><span class="muted small">${esc(x.what)}</span><span class="chip ${x.conflicts.length ? "pink" : ""}">${esc(E.conflictText(x.conflicts.length))}</span></button>`; }).join("")}</div>`; return;
    }
    const badges = [`<span class="chip ${r.conflicts.length ? "pink" : "lime"}" data-tip="${esc(r.conflicts.length ? "Sources disagree on: " + r.conflicts.map((k) => F(r, k).label.toLowerCase()).join(", ") + ". See the Sources view." : "Every source agrees.")}">${esc(E.conflictText(r.conflicts.length))}</span>`];
    if (departed(r)) badges.push(`<span class="chip pink" data-tip="${esc(F(r, "owner").value + ": " + F(r, "owner_status").value + ". Call " + r.call[0].name + " instead.")}">Owner ${F(r, "owner_status").value.startsWith("Left") ? "left" : "on leave"}</span>`);
    if (exposed(r)) badges.push(`<span class="chip pink" data-tip="${esc(F(r, "exposure").value)}">Internet-exposed</span>`);
    badges.push(`<button class="btn sm" id="copyCard" data-tip="Copy this card as text for the ticket.">Copy</button>`);
    const rows = r.fields.map((f, i) => {
      const bad = f.claims.filter((c) => !c.agrees);
      const alt = f.conflict ? `<span class="alt">${esc(bad.map((c) => SRC_SHORT[c.source] + ": " + (Array.isArray(c.value) ? c.value.join(", ") : c.value)).join(" · "))}</span>` : "";
      return `<li class="fr ${f.conflict ? "conflict" : ""} ${flagged(r, f) ? "flag" : ""} ${S.anim ? "anim" : ""}" style="${S.anim ? "animation-delay:" + (i * 70) + "ms" : ""}">
        <span class="fl">${esc(f.label)}</span>
        <span class="fv ${f.value === null ? "none" : ""}">${esc(show(f))}${alt}</span>
        <span class="fs">${f.source ? `<button class="chip src" data-rec="${f.source}" data-tip="${esc("From " + E.SRC[f.source].name + ", updated " + ageTxt(f.claims.find((c) => c.source === f.source).age) + (f.claims.find((c) => c.source === f.source).age ? " ago" : "") + ". Open the record.")}">${esc(SRC_SHORT[f.source])}</button>` : ""}</span>
        <span class="cf ${f.confidence}" data-tip="${esc(CONF[f.confidence])}" tabindex="0" aria-label="${esc(f.confidence + " confidence")}"></span>
        <button class="why" data-why="${f.field}">Why?</button></li>`;
    }).join("");
    el.innerHTML = `<div class="ah2"><div style="min-width:0;flex:1"><div class="hn">${esc(r.hostname)}</div><div class="wt">${esc(r.what)}</div></div><div class="badges">${badges.join("")}</div></div><ul class="fields">${rows}</ul>`;
  }
  function renderSources(r) {
    const have = r ? r.sources : [];
    $("srcSub").textContent = r ? have.length + " of " + D.sources.length : S.hits && S.hits.length === 0 ? "0 of 10" : "";
    $("srcs").innerHTML = D.sources.map((s, i) => {
      const age = r ? r.asset.sources[s.id] : undefined, ok = age !== undefined;
      return `<li class="${ok ? "" : "miss"} ${S.anim ? "anim" : ""}" style="${S.anim ? "animation-delay:" + (i * 60) + "ms" : ""}" data-tip="${esc(s.name + ": " + s.knows.toLowerCase() + ". About " + s.minutes + " minutes to check by hand.")}"><span class="${ok ? "ok" : "no"}">${ok ? "✓" : "–"}</span><span class="nm">${esc(SRC_SHORT[s.id])}</span><span class="ag ${ok && age > 180 ? "old" : ""}">${ok ? ageTxt(age) : r || (S.hits && !S.hits.length) ? "no record" : ""}</span>${ok ? `<button class="chip src" data-rec="${s.id}" aria-label="${esc("Open the " + s.name + " record")}">${esc(E.recordRef(s.id, r.id))}</button>` : "<span></span>"}</li>`;
    }).join("");
  }
  function renderCalls(r) {
    if (!r) { $("calls").innerHTML = `<li><span class="cw">Who to call shows here after a lookup: the owner, or their manager if the owner has left, and the supplier.</span></li>`; return; }
    $("calls").innerHTML = r.call.map((c) => `<li><span class="cn">${esc(c.name)}</span><span class="cp">${esc(c.phone)}</span><span class="cw">${esc(c.why)}</span></li>`).join("") + `<li style="background:transparent;padding:4px 0 0"><button class="btn sm" data-goview="actions" data-tip="A simulated AI drafts the note. You read it and send it.">Draft the note</button></li>`;
  }

  // ------------------------------------------------------------------ sources view
  function needSel(where) {
    $(where).innerHTML = `<div class="empty"><div><div class="big">Nothing looked up yet</div>Start on the Lookup view, or jump straight to the alert.<br><br><button class="btn primary" data-find="${ALERT.ip}">Look up ${ALERT.ip}</button></div></div>`;
  }
  function renderSourcesView() {
    const r = R();
    if (!r) { $("srcViewSub").textContent = "Every field, every source. The highlighted cell is the one the card uses."; needSel("matrix"); return; }
    $("srcViewSub").textContent = r.hostname + ": " + (r.conflicts.length ? "sources disagree on " + r.conflicts.map((k) => F(r, k).label.toLowerCase()).join(", ") + "." : "every source agrees.");
    const cols = D.sources;
    let h = `<div class="mx" style="grid-template-columns: 136px repeat(${cols.length}, minmax(0, 1fr))"><span></span>`;
    cols.forEach((s) => { const age = r.asset.sources[s.id]; h += age === undefined ? `<span class="hd miss">${esc(SRC_SHORT[s.id])}<span class="ag">no record</span></span>` : `<button class="hd" data-rec="${s.id}" data-tip="${esc("Open the " + s.name + " record " + E.recordRef(s.id, r.id) + ".")}">${esc(SRC_SHORT[s.id])}<span class="ag ${age > 180 ? "old" : ""}">${ageTxt(age)}</span></button>`; });
    r.fields.forEach((f) => {
      h += `<span class="rl ${f.conflict ? "conflict" : ""}">${esc(f.label)}${f.conflict ? " ⚠" : ""}</span>`;
      cols.forEach((s) => {
        const c = f.claims.find((x) => x.source === s.id);
        if (!c) { h += `<span class="c na">·</span>`; return; }
        const v = Array.isArray(c.value) ? c.value.join(", ") : c.value, win = f.source === s.id;
        h += `<span class="c ${win ? "win" : c.agrees ? "ok" : "bad"} ${c.age > 180 ? "old" : ""}" data-tip="${esc(E.SRC[s.id].name + " says: " + v + (win ? ". The card uses this value." : c.agrees ? ". Agrees with the card." : ". Disagrees with the card.") + (c.age > 180 ? " Record is " + c.age + " days old." : ""))}">${esc(v)}</span>`;
      });
    });
    $("matrix").innerHTML = h + "</div>";
  }

  // ------------------------------------------------------------------ impact view
  function renderMap() {
    const r = R();
    if (!r) { needSel("graph"); $("impact").innerHTML = ""; $("supplier").innerHTML = ""; return; }
    const g = $("graph"); g.innerHTML = "";
    const W = Math.max(420, g.clientWidth - 24), H = Math.max(280, g.clientHeight - 16);
    const label = (n) => (E.ASSET[n] ? E.ASSET[n].truth.hostname : n);
    const sub = (n) => (E.ASSET[n] ? E.ASSET[n].truth.criticality + " · " + E.ASSET[n].truth.service : D.suppliers[n] ? "Supplier" : "");
    const incoming = D.edges.filter((e) => e[1] === r.id).map((e) => ({ n: e[0], t: e[2] }));
    if (exposed(r)) incoming.unshift({ n: "Internet", t: F(r, "exposure").value.replace(" open to the internet", "") + " open", hot: true });
    const out = D.edges.filter((e) => e[0] === r.id).map((e) => ({ n: e[1], t: e[2] }));
    const hop2 = []; out.forEach((o) => { if (E.ASSET[o.n]) D.edges.filter((e) => e[0] === o.n && e[1] !== r.id).forEach((e) => hop2.push({ from: o.n, n: e[1], t: e[2] })); });
    const colX = [W * 0.12, W * 0.4, W * 0.66, W * 0.89].map(Math.round), nw = Math.min(210, Math.round(W * 0.19)), nh = H > 520 ? 58 : 48;
    const place = (arr, x) => arr.map((o, i) => Object.assign({}, o, { x, y: Math.round((H / (arr.length + 1)) * (i + 1)) }));
    const L = place(incoming, colX[0]), C = { x: !out.length && incoming.length ? Math.round(W * 0.58) : !incoming.length && out.length ? Math.round(W * 0.3) : colX[1], y: Math.round(H / 2) }, Rt = place(out, colX[2]);
    const H2 = place(hop2, colX[3]);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc("Connections of " + r.hostname)}">`;
    const edge = (x1, y1, x2, y2, t, hot) => { const mx = (x1 + x2) / 2; s += `<path class="edge ${hot ? "hot" : ""}" d="M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}"/><text class="el" x="${mx}" y="${(y1 + y2) / 2 - 6}" text-anchor="middle">${esc(t)}</text>`; };
    const nwh = (n) => (n === "Internet" ? nw * 0.7 : nw);
    L.forEach((o) => edge(o.x + nwh(o.n) / 2, o.y, C.x - nw / 2, C.y, o.t, o.hot));
    Rt.forEach((o) => edge(C.x + nw / 2, C.y, o.x - nw / 2, o.y, o.t));
    H2.forEach((o) => { const from = Rt.find((x) => x.n === o.from); edge(from.x + nw / 2, from.y, o.x - (nw * 0.82) / 2, o.y, o.t); });
    const node = (o, cls, w) => { const crown = E.ASSET[o.n] && E.ASSET[o.n].truth.criticality === "Tier 1" && o.n !== r.id; s += `<g class="node ${cls} ${crown ? "crown" : ""} ${E.ASSET[o.n] && o.n !== r.id ? "click" : ""}" ${E.ASSET[o.n] && o.n !== r.id ? `data-pick="${o.n}" tabindex="0" role="button" aria-label="${esc("Look up " + label(o.n))}"` : ""} data-tip="${esc(o.n === "Internet" ? "Attack surface scan: " + F(r, "exposure").value + ". The alert's failed logins came from here." : E.ASSET[o.n] ? E.ASSET[o.n].what + (o.n !== r.id ? " Click to look it up." : "") : D.suppliers[o.n] ? D.suppliers[o.n].contract + ". SOC 2: " + D.suppliers[o.n].soc2 + "." : o.n)}"><rect x="${o.x - w / 2}" y="${o.y - nh / 2}" width="${w}" height="${nh}" rx="11"/><text class="nl" x="${o.x}" y="${o.y - 3}" text-anchor="middle">${esc(label(o.n))}</text><text class="sub" x="${o.x}" y="${o.y + 15}" text-anchor="middle">${esc(o.n === "Internet" ? "3 addresses at 02:06" : sub(o.n))}</text></g>`; };
    L.forEach((o) => node(o, o.n === "Internet" ? "" : D.suppliers[o.n] ? "sup" : "", nwh(o.n)));
    node({ n: r.id, x: C.x, y: C.y }, "me", nw);
    Rt.forEach((o) => node(o, D.suppliers[o.n] ? "sup" : "", nw));
    H2.forEach((o) => node(o, D.suppliers[o.n] ? "sup" : "", nw * 0.82));
    if (!L.length && !Rt.length) s += `<text x="${W / 2}" y="${H / 2 + 50}" text-anchor="middle" class="el">No connections on record.</text>`;
    g.innerHTML = s + "</svg>";
    const t = r.asset.truth;
    $("impact").innerHTML = `<div class="card-h">Business impact <span class="sub">from the BIA</span><div class="spacer"></div><button class="why" data-why="criticality">Why?</button></div><div class="big-num">${money(r.downtime_per_hour)}<span class="muted small" style="font-family:var(--sans);font-weight:400"> per hour down</span></div>
      <dl class="kv"><dt>Service</dt><dd>${esc(t.service)}</dd><dt>Criticality</dt><dd>${esc(F(r, "criticality").value || "–")}</dd><dt>Data held</dt><dd>${esc(F(r, "data").value || "–")}</dd><dt>Environment</dt><dd>${esc(F(r, "environment").value || "–")}</dd><dt>Exposure</dt><dd class="${exposed(r) ? "pink" : ""}">${esc(show(F(r, "exposure")))}</dd></dl>`;
    const sp = D.suppliers[t.supplier];
    if (!sp) { $("supplier").innerHTML = `<div class="card-h">Supplier</div><div class="note-sm">No supplier on record. This one is ours to fix.</div>`; return; }
    const days = E.daysSince(sp.renewal) * -1;
    $("supplier").innerHTML = `<div class="card-h">Supplier <span class="sub">procurement · BC-07 review</span></div><dl class="kv"><dt>Supplier</dt><dd>${esc(t.supplier)}</dd><dt>Contract</dt><dd>${esc(sp.contract)}</dd><dt>Renews</dt><dd>${esc(sp.renewal + ", in " + pl(days, "day", "days"))}</dd><dt>SOC 2</dt><dd>${esc(sp.soc2)}</dd></dl>`;
  }

  // ------------------------------------------------------------------ actions view
  function cmdbDiffs(r) {
    const out = [];
    r.fields.forEach((f) => {
      if (f.field === "owner_status") return;
      const c = f.claims.find((x) => x.source === "cmdb"); if (!c) return;
      const cv = Array.isArray(c.value) ? c.value.slice().sort().join(", ") : c.value, fv = Array.isArray(f.value) ? f.value.join(", ") : f.value;
      let to = fv;
      if (f.field === "owner" && departed(r)) to = r.call[0].name + " (interim)";
      if (cv !== to) out.push({ k: f.label, from: cv, to });
    });
    return out;
  }
  function stateChip(x, okWord) { return !x ? `<span class="state">Not requested</span>` : x.state === "requested" ? `<span class="state req">Requested by ${esc(pName(x.by))}</span>` : x.state === "approved" ? `<span class="state ok">${esc(okWord)} by ${esc(pName(x.approver))}</span>` : `<span class="state no">Rejected by ${esc(pName(x.approver))}</span>`; }
  function blockPlan(r) {
    if (!exposed(r)) return null;
    const pub = F(r, "ips").value.find((ip) => !ip.startsWith("10.")), port = F(r, "exposure").value.replace(" open to the internet", "");
    const sup = r.asset.truth.supplier;
    return { pub, port, allow: sup ? sup + "'s two transfer addresses" : "the company VPN", warn: sup ? "Don't block it outright: " + r.asset.truth.service.toLowerCase() + " files go to " + sup + " through it (" + F(r, "criticality").value + ", " + money(r.downtime_per_hour) + " per hour down)." : "It's " + F(r, "criticality").value + " (" + r.asset.truth.service + "). Limiting it to the VPN is low risk." };
  }
  function noteText(r) {
    const c = r.call[0], f = (k) => show(F(r, k)), alert = r.id === "A01";
    const lines = ["To: " + c.name + (c.phone ? " (" + c.phone + ")" : ""), "Subject: " + r.hostname + ": who owns it now?", "", "Hi " + c.name.split(" ")[0] + ","];
    if (alert) lines.push("At " + ALERT.at + " the SIEM flagged " + ALERT.text.charAt(0).toLowerCase() + ALERT.text.slice(1, -1) + ", against " + ALERT.ip + " (public " + F(r, "ips").value.find((ip) => !ip.startsWith("10.")) + "). That's " + r.hostname + ": " + r.what.charAt(0).toLowerCase() + r.what.slice(1));
    else lines.push("I'm looking at " + r.hostname + " (" + f("ips") + "): " + r.what.charAt(0).toLowerCase() + r.what.slice(1));
    if (departed(r)) { const p = D.people[r.asset.truth.owner]; lines.push("Our records list " + f("owner") + " as owner. HR shows " + f("owner").split(" ")[0] + (p.status === "Left the company" ? " left the company on " : " has been on leave since ") + p.since + ", so you're the closest owner."); }
    const cm = F(r, "hostname").claims.find((x) => x.source === "cmdb" && !x.agrees), st = F(r, "status").claims.find((x) => x.source === "cmdb" && !x.agrees);
    if (cm || st) lines.push("The CMDB still lists it as " + (cm ? cm.value : r.hostname) + (st ? ", " + st.value.toLowerCase() : "") + ".");
    lines.push("", "Questions:", "1. Who owns " + r.hostname + " now?");
    if (exposed(r)) lines.push("2. Does " + blockPlan(r).port + " need to be open to the whole internet, or only to " + blockPlan(r).allow + "?");
    else lines.push("2. Is anything in this card wrong?");
    lines.push("", "Nothing has been changed yet.", "— " + pName("analyst") + ", SOC");
    return lines.join("\n");
  }
  function renderActions() {
    const r = R();
    if (!r) { needSel("actFix"); $("actBlock").innerHTML = ""; $("actNote").innerHTML = ""; return; }
    const a = act(), diffs = cmdbDiffs(r), bp = blockPlan(r);
    const fx = a.fix;
    $("actFix").innerHTML = `<div class="card-h">Correct the CMDB <span class="sub">asset manager approves</span></div>
      <div class="act-b">${diffs.length ? `<p>${esc(pl(diffs.length, "field", "fields"))} in the CMDB ${diffs.length === 1 ? "disagrees" : "disagree"} with the sources the card trusts.</p><div class="diff">${diffs.map((d) => `<span class="k">${esc(d.k)}</span><span><span class="from">${esc(d.from)}</span><br><span class="to">${esc(d.to)}</span></span>`).join("")}</div>${departed(r) ? `<p class="rule">The owner left, so the correction names their manager as interim owner until they confirm.</p>` : ""}` : `<p>The CMDB agrees with the other sources${r.asset.sources.cmdb === undefined ? " (it has no record of this asset)" : ""}. Nothing to correct.</p>`}
      <p class="rule">An analyst can request a correction. They can't approve their own request.</p></div>
      <div class="act-f">${stateChip(fx, "Approved")}<div class="spacer"></div>${diffs.length ? (!fx || fx.state === "rejected" ? `<button class="btn primary" id="fixReq">Request correction</button>` : fx.state === "requested" ? `<button class="btn" id="fixRej">Reject</button><button class="btn primary" id="fixOk">Approve</button>` : "") : ""}<span class="msg" id="fixMsg"></span></div>`;
    const bk = a.block;
    $("actBlock").innerHTML = `<div class="card-h">Limit internet exposure <span class="sub">network lead approves</span></div>
      <div class="act-b">${bp ? `<p>Suggested change for <span class="num">${esc(bp.pub)}</span>:</p><div class="diff"><span class="k">Now</span><span class="from">${esc(bp.port)} open to anyone</span><span class="k">Suggested</span><span class="to">${esc(bp.port)} from ${esc(bp.allow)} only</span></div><p class="rule">${esc(bp.warn)}</p>` : `<p>${esc(r.hostname)} isn't open to the internet${F(r, "exposure").value === null ? " (the attack surface scan has never seen it)" : ""}. No change to suggest.</p>`}
      <p class="rule">The finder never touches a firewall. It drafts the change request; the network lead approves and makes the change.</p></div>
      <div class="act-f">${stateChip(bk, "Approved")}<div class="spacer"></div>${bp ? (!bk || bk.state === "rejected" ? `<button class="btn primary" id="blkReq">Request change</button>` : bk.state === "requested" ? `<button class="btn" id="blkRej">Reject</button><button class="btn primary" id="blkOk">Approve</button>` : "") : ""}<span class="msg" id="blkMsg"></span></div>`;
    const nt = a.note;
    $("actNote").innerHTML = `<div class="card-h">Who-to-call note <span class="sim-tag" data-tip="Drafted by a simulated AI from the card. No model is called. You read it and send it.">drafted · simulated</span></div>
      <div class="act-b"><div class="draft">${esc(noteText(r))}</div><p class="rule">The AI drafts from the card only. The analyst checks it and sends it.</p></div>
      <div class="act-f">${nt ? `<span class="state ok">Sent by ${esc(pName(nt.by))} at ${esc(nt.at)}</span>` : `<span class="state">Draft</span>`}<div class="spacer"></div><button class="btn" id="noteCopy">Copy</button>${nt ? "" : `<button class="btn primary" id="noteSend">Mark sent</button>`}<span class="msg" id="noteMsg"></span></div>`;
  }
  function requestFix() { const r = R(); if (!r || !cmdbDiffs(r).length) return; act().fix = { by: S.persona, at: now(), state: "requested" }; log("Requested a CMDB correction for " + r.hostname + ": " + cmdbDiffs(r).map((d) => d.k.toLowerCase() + " → " + d.to).join("; "), "req"); renderActions(); }
  function decide(kind, ok) {
    const r = R(), a = act(), x = a[kind], msg = kind === "fix" ? "fixMsg" : "blkMsg";
    if (!x || x.state !== "requested") return;
    const why = E.canApprove(kind === "fix" ? "cmdb_fix" : "block", S.persona, x.by);
    if (why) { blocked(why, (ok ? "approve " : "reject ") + (kind === "fix" ? "CMDB correction" : "network change") + " for " + r.hostname, msg); return; }
    x.state = ok ? "approved" : "rejected"; x.approver = S.persona; x.decided = now();
    log((ok ? "Approved" : "Rejected") + " the " + (kind === "fix" ? "CMDB correction" : "network change request") + " for " + r.hostname + (kind === "block" && ok ? ": " + blockPlan(r).port + " limited to " + blockPlan(r).allow : ""), ok ? "approve" : "block");
    toast((ok ? "Approved" : "Rejected") + ": " + (kind === "fix" ? "CMDB correction" : "network change")); renderView();
  }
  function requestBlock() { const r = R(), bp = r && blockPlan(r); if (!bp) return; act().block = { by: S.persona, at: now(), state: "requested" }; log("Requested a network change for " + r.hostname + ": " + bp.port + " on " + bp.pub + " from " + bp.allow + " only", "req"); renderActions(); }
  function sendNote() { const r = R(); if (!r) return; if (S.persona !== "analyst") { blocked("The analyst who did the lookup sends the note.", "send note", "noteMsg"); return; } act().note = { by: S.persona, at: now() }; log("Sent the who-to-call note for " + r.hostname + " to " + r.call[0].name, "approve"); toast("Note marked sent"); renderActions(); }
  function copyText(t, what) { try { navigator.clipboard.writeText(t).then(() => toast(what + " copied"), () => toast("Copy blocked here. Select the text instead.")); } catch (e) { toast("Copy blocked here. Select the text instead."); } log("Copied " + what.toLowerCase()); }
  function cardText(r) { return "# " + r.hostname + "\n" + r.what + "\n\n" + r.fields.map((f) => "- " + f.label + ": " + show(f) + (f.source ? " (" + E.SRC[f.source].name + ", " + f.confidence + " confidence" + (f.conflict ? ", sources disagree" : "") + ")" : "")).join("\n") + "\n\nCall: " + r.call.map((c) => c.name + (c.phone ? " " + c.phone : "")).join("; ") + "\n"; }

  // ------------------------------------------------------------------ why and records
  function why(field) {
    const r = R(); if (!r) return;
    const f = F(r, field);
    const list = f.authority.map((s, i) => { const c = f.claims.find((x) => x.source === s); return `<li class="${c ? (s === f.source ? "win" : c.agrees ? "" : "bad") : "nodata"}"><span class="n">${i + 1}</span><span class="s">${esc(E.SRC[s].name)}</span><span class="v">${c ? esc(Array.isArray(c.value) ? c.value.join(", ") : c.value) : "no value"}</span><span class="a">${c ? ageTxt(c.age) : ""}</span></li>`; }).join("");
    const extra = [];
    if (field === "ips") extra.push("Addresses are combined from every source. An asset can have an internal and a public address.");
    else extra.push("The card takes the first source in this order that has a value.");
    if (field === "criticality") extra.push(r.asset.truth.service + " costs " + money(r.downtime_per_hour) + " per hour when it's down, from the business impact analysis.");
    if (field === "owner_status" && departed(r)) extra.push("HR shows " + F(r, "owner").value + " " + f.value.toLowerCase() + (/Left/.test(f.value) ? ", about " + pl(E.monthsSince(r.asset.truth.owner && D.people[r.asset.truth.owner].since), "month", "months") + " ago" : "") + ". Call " + r.call[0].name + " instead.");
    if (field === "owner" && f.conflict) extra.push("The CMDB names someone else. The identity provider's app owner is checked on every access review, so it wins.");
    if (field === "status" && f.conflict) extra.push("Flow logs see live traffic, so they outrank what the CMDB was last told.");
    if (field === "hostname" && f.conflict) extra.push("DNS and cloud agree. The CMDB record still carries an old name.");
    openDialog("Why: " + f.label, `<p><b>${esc(show(f))}</b>${f.source ? " · from " + esc(E.SRC[f.source].name) : ""}</p>${extra.map((x) => `<p>${esc(x)}</p>`).join("")}${f.field === "ips" ? "" : `<ul class="wl">${list}</ul>`}<p class="muted small">${esc(CONF[f.confidence])}</p>`);
    log("Opened Why? for " + f.label.toLowerCase() + " on " + r.hostname);
  }
  function record(src) {
    const r = R(); if (!r) return;
    const a = r.asset, age = a.sources[src];
    const cs = E.claims(a).filter((c) => c.source === src);
    const body = cs.map((c) => (E.D.fields.find((x) => x.id === c.field).label + ":").padEnd(20) + (Array.isArray(c.value) ? c.value.join(", ") : c.value)).join("\n");
    openDialog(E.SRC[src].name + " · " + E.recordRef(src, r.id), `<p class="muted small">${esc(E.SRC[src].knows)}. Updated ${ageTxt(age)}${age ? " ago" : ""}${age > 180 ? ", older than 180 days" : ""}.</p><div class="rec">${esc(body)}</div><p class="muted small">Simulated record. In production this opens the record in ${esc(E.SRC[src].name)}.</p>`);
    log("Opened " + E.SRC[src].name + " record " + E.recordRef(src, r.id));
  }

  // ------------------------------------------------------------------ lookup action
  function find(q) {
    q = String(q || "").trim(); if (!q) return;
    S.q = q; S.hits = E.lookup(q); S.sel = S.hits.length === 1 ? S.hits[0] : null; S.anim = S.hits.length === 1;
    log("Looked up “" + q + "”: " + (S.hits.length === 0 ? "not found in any source" : S.hits.length === 1 ? E.reconcile(S.sel).hostname + ", " + E.conflictText(E.reconcile(S.sel).conflicts.length).toLowerCase() : pl(S.hits.length, "match", "matches")));
    if (S.view !== "lookup") setView("lookup"); else renderView();
  }
  function pick(id) { S.sel = id; S.hits = [id]; S.q = E.ASSET[id].truth.hostname; S.anim = true; log("Picked " + S.q); if (S.view !== "lookup") setView("lookup"); else renderView(); }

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
  const VIEWS = ["lookup", "sources", "map", "actions"];
  function setView(v) {
    S.view = v;
    document.querySelectorAll(".tab").forEach((t) => { const on = t.dataset.view === v; t.classList.toggle("active", on); t.setAttribute("aria-selected", on); });
    document.querySelectorAll(".view").forEach((s) => s.classList.toggle("active", s.id === "view-" + v));
    hideTip(); renderView();
  }
  function renderView() { renderStrip(); ({ lookup: renderLookup, sources: renderSourcesView, map: renderMap, actions: renderActions })[S.view](); }
  function bind() {
    $("persona").innerHTML = PERSONAS.map((p) => `<option value="${p.id}">${p.label}</option>`).join("");
    $("persona").addEventListener("change", (e) => { S.persona = e.target.value; log("Switched to " + pLabel(S.persona)); renderView(); });
    $("searchForm").addEventListener("submit", (e) => { e.preventDefault(); find($("q").value); });
    document.addEventListener("click", (e) => {
      const el = e.target;
      const tab = el.closest(".tab"); if (tab) { setView(tab.dataset.view); return; }
      if (el.closest("[data-close]") || el.id === "dlgWrap") { closeAll(); return; }
      if (el.closest("#btnLog")) { renderLog(); openSheet("logSheet"); return; }
      if (el.closest("#btnChecks")) { openSheet("checksSheet"); return; }
      if (el.closest("#rerunChecks")) { const r = renderChecks(); log(`Checks run: ${r.filter((x) => x.ok).length} of ${r.length} pass`); return; }
      if (el.closest("#btnPresenter")) { togglePresenter(); return; }
      if (el.closest("#btnReset")) { reset(); return; }
      const fd = el.closest("[data-find]"); if (fd) { find(fd.dataset.find); return; }
      const pk = el.closest("[data-pick]"); if (pk) { pick(pk.dataset.pick); return; }
      const w = el.closest("[data-why]"); if (w) { why(w.dataset.why); return; }
      const rc = el.closest("[data-rec]"); if (rc) { record(rc.dataset.rec); return; }
      const gv = el.closest("[data-goview]"); if (gv) { setView(gv.dataset.goview); return; }
      if (el.closest("#copyCard")) { copyText(cardText(R()), "Card"); return; }
      if (el.closest("#fixReq")) { requestFix(); return; }
      if (el.closest("#fixOk")) { decide("fix", true); return; }
      if (el.closest("#fixRej")) { decide("fix", false); return; }
      if (el.closest("#blkReq")) { requestBlock(); return; }
      if (el.closest("#blkOk")) { decide("block", true); return; }
      if (el.closest("#blkRej")) { decide("block", false); return; }
      if (el.closest("#noteCopy")) { copyText(noteText(R()), "Note"); return; }
      if (el.closest("#noteSend")) { sendNote(); return; }
    });
    document.addEventListener("keydown", (e) => {
      const el = e.target;
      if (e.key === "Escape") { closeAll(); return; }
      if ((e.key === "Enter" || e.key === " ") && el.matches && el.matches("[data-pick][role=button]")) { e.preventDefault(); pick(el.dataset.pick); return; }
      if (/input|textarea|select/i.test(el.tagName)) return;
      if (e.key === "/") { e.preventDefault(); setView("lookup"); $("q").focus(); $("q").select(); return; }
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
  function reset() { const p = S.persona; S = fresh(); S.persona = p; $("persona").value = p; closeAll(); renderLog(); setView("lookup"); log("Reset: lookups, requests, approvals, and notes cleared"); toast("Reset"); }

  bind(); renderLog();
  const rc = renderChecks();
  setView("lookup");
  log(`Opened Context; ${rc.filter((x) => x.ok).length} of ${rc.length} checks pass`);
  window.OC08App = { state: () => S, setView, find, pick, persona: (p) => { S.persona = p; $("persona").value = p; renderView(); }, requestFix, approveFix: () => decide("fix", true), rejectFix: () => decide("fix", false), requestBlock, approveBlock: () => decide("block", true), sendNote, why, record, reset };
})();
