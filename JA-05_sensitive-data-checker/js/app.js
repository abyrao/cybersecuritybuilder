/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* JA-05 Paste Check · app. Runs entirely in this page: nothing pasted is stored or sent. All sample data is fictional.
   Detectors decide; the simulated AI only explains in plain words. */
(function () {
  "use strict";
  const E = window.JA05Engine.build(window.JA05);
  const D = E.D;
  const { pl } = window.JA05Engine;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const now = () => new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const PERSONAS = [{ id: "emp", label: "Support agent · Sam Rivera" }, { id: "sec", label: "Security analyst · Leo Park" }, { id: "gov", label: "AI governance lead · Morgan Hale" }];
  const pLabel = (id) => PERSONAS.find((p) => p.id === id).label;
  const pName = (id) => pLabel(id).split(" · ")[1];
  const CATLABEL = { regulated: "Card, bank, and ID numbers", secret: "Passwords and keys", customer: "Customer personal data", restricted: "Restricted label", confidential: "Confidential label", test: "Test card numbers" };
  const CATORDER = ["regulated", "secret", "customer", "restricted", "confidential", "test"];
  const STATUS_SHORT = { T5: "Public content only", T1: "Up to Confidential", T2: "Customer data, support work", T3: "Up to Confidential" };
  const ACT = { block: "Not allowed", redact: "Redact first", allow: "Allowed", info: "Labeled only" };
  const TOKRX = /\[(SSN|CARD|ROUTING|ACCOUNT|EMAIL|PHONE|SECRET)-\d+\]/g;

  // ------------------------------------------------------------------ state
  const fresh = () => ({ view: "check", persona: "emp", tool: "T5", snip: null, text: "", edit: false, show: "orig", redacted: false, reqs: D.gov.requests.map((r) => Object.assign({}, r, { state: "open" })), log: [], copied: false });
  let S = fresh();
  let memo = { text: null };
  function cur() {
    if (memo.text === S.text) return memo;
    const found = E.scan(S.text), red = E.redact(S.text, found), foundRed = E.scan(red);
    memo = { text: S.text, found, red, foundRed, lines: S.text ? S.text.split("\n").length : 0 };
    return memo;
  }
  const snip = () => D.snippets.find((s) => s.id === S.snip);
  const isCsv = () => snip() && snip().kind === "csv";
  const where = (line) => (isCsv() ? (line === 1 ? "header" : "row " + (line - 1)) : "line " + line);
  function log(what, kind) { S.log.unshift({ t: now(), who: pLabel(S.persona), what, kind: kind || "" }); renderLog(); }
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }
  const catsOf = (found) => E.countCats(found);
  const showingRed = () => S.show === "red" && S.redacted;

  // ------------------------------------------------------------------ strip
  function renderStrip() {
    const c = cur(), t = E.TOOL[S.tool], v = S.text ? E.verdict(c.found, S.tool) : null, cats = catsOf(c.found), real = c.found.filter((f) => E.catOf(f) !== "test").length;
    const ready = v === "redact" && S.redacted;
    $("strip").innerHTML = [
      `<div class="st wide" data-tip="${esc(t.name + ": " + t.status + ". " + t.note)}"><span class="v">${esc(t.short)}</span><span class="s">${esc(t.status)}</span></div>`,
      `<div class="st wide ${v === "block" ? "block" : v ? "ok" : ""}" data-tip="${esc(v ? "Verdict for " + t.short + ", from JA-09's policy and what the detectors found." : "Paste something to get a verdict.")}"><span class="v">${v ? (ready ? "Redacted: ready" : E.VERDICT[v]) : "Nothing pasted"}</span><span class="s">${v ? (snip() ? snip().file : "your text") : "pick a sample or paste"}</span></div>`,
      `<div class="st" data-tip="Everything the detectors flagged, including labels and test cards."><span class="v">${c.found.length}</span><span class="l">Findings</span><span class="s">${cats.test ? "incl. " + pl(cats.test, "test card", "test cards") : real ? "all count" : "–"}</span></div>`,
      `<div class="st ${cats.regulated ? "hot" : ""}" data-tip="Social Security, card, and bank numbers. Never allowed in any AI tool unredacted."><span class="v">${cats.regulated || 0}</span><span class="l">Card, bank, ID</span><span class="s">${cats.secret ? pl(cats.secret, "key", "keys") + " too" : "never allowed"}</span></div>`,
      `<div class="st" data-tip="Lines checked in this browser."><span class="v">${c.lines}</span><span class="l">Lines checked</span><span class="s">${c.found.length ? "first at " + where(c.found[0].line) : "–"}</span></div>`,
      `<div class="st ok" data-tip="The check runs in this page. No text leaves the browser and nothing is stored."><span class="v">0 B</span><span class="l">Sent anywhere</span><span class="s">stays in your browser</span></div>`,
    ].join("");
  }

  // ------------------------------------------------------------------ check view
  function renderCheck() {
    $("toolpick").innerHTML = D.tools.map((t) => `<button class="tp ${S.tool === t.id ? "on" : ""}" role="radio" aria-checked="${S.tool === t.id}" data-tool="${t.id}" data-tip="${esc(t.note)}"><span class="rd"></span><span class="nm">${esc(t.short)}</span><span class="st2">${esc(STATUS_SHORT[t.id])}</span></button>`).join("");
    $("samples").innerHTML = D.snippets.map((s) => `<button class="sm ${S.snip === s.id ? "on" : ""}" data-snip="${s.id}"><span class="nm">${esc(s.name)}</span><span class="ln">${s.text.split("\n").length}</span><span class="fl">${esc(s.file)}</span></button>`).join("") +
      `<button class="sm own ${S.snip === "own" ? "on" : ""}" data-snip="own"><span class="nm">Paste your own</span><span class="fl">checked as you type</span></button>`;
    renderText(); renderVerdict(); renderCats();
  }
  function lineHtml(line, start, found, tokens) {
    let out = "", pos = 0;
    const end = start + line.length;
    const marks = found.filter((f) => f.start < end && f.end > start).map((f) => ({ s: Math.max(f.start, start) - start, e: Math.min(f.end, end) - start, f }));
    if (tokens) { let m; TOKRX.lastIndex = 0; while ((m = TOKRX.exec(line)) !== null) if (!marks.some((x) => m.index < x.e && m.index + m[0].length > x.s)) marks.push({ s: m.index, e: m.index + m[0].length, tok: m[0] }); }
    marks.sort((a, b) => a.s - b.s).forEach((x) => {
      out += esc(line.slice(pos, x.s));
      if (x.tok) out += `<mark class="c-token" data-tip="Redacted. The original never leaves this page.">${esc(x.tok)}</mark>`;
      else { const i = cur().found.indexOf(x.f); const cat = E.catOf(x.f); out += `<mark class="c-${cat}" data-why="${tokens ? -1 : i}" data-tip="${esc(E.DET[x.f.det].label + " · " + where(x.f.line) + (tokens ? "" : ". Click for why."))}">${esc(line.slice(x.s, x.e))}</mark>`; }
      pos = x.e;
    });
    return out + esc(line.slice(pos));
  }
  function renderText() {
    const c = cur(), s = snip();
    $("fileName").textContent = S.snip === "own" ? "Your text" : s ? s.file + (showingRed() ? " · redacted" : "") : "Nothing pasted yet";
    document.querySelectorAll("[data-show]").forEach((b) => b.classList.toggle("on", b.dataset.show === (showingRed() ? "red" : "orig")));
    $("showRed").disabled = !S.redacted;
    $("editBtn").textContent = S.edit ? "Done" : "Edit";
    $("jumpBtn").disabled = !c.found.length || S.edit || showingRed();
    $("editor").classList.toggle("hidden", !S.edit); $("text").classList.toggle("hidden", S.edit);
    if (S.edit) { if ($("editor").value !== S.text) $("editor").value = S.text; $("minimap").innerHTML = ""; return; }
    if (!S.text) { $("text").innerHTML = `<div class="empty">Pick where it's going, then pick a sample or paste your own.<br>Start with the <b>Support ticket export</b>: the first rows look clean.</div>`; $("minimap").innerHTML = ""; return; }
    const txt = showingRed() ? c.red : S.text, found = showingRed() ? c.foundRed : c.found;
    const lines = txt.split("\n"); let off = 0;
    const hitLines = new Set(found.map((f) => f.line));
    $("text").innerHTML = lines.map((ln, i) => { const h = `<div class="ln ${hitLines.has(i + 1) ? "hit" : ""} ${isCsv() && i === 0 ? "hdr" : ""}" id="L${i + 1}"><span class="g">${isCsv() ? (i === 0 ? "hdr" : i) : i + 1}</span><span class="t">${lineHtml(ln, off, found, showingRed())}</span></div>`; off += ln.length + 1; return h; }).join("");
    $("minimap").innerHTML = found.map((f) => `<i class="c-${E.catOf(f)}" style="top:calc(${((f.line - 0.5) / lines.length) * 100}% - 1px)"></i>`).join("");
  }
  function bestAlternative(found) {
    const order = D.tools.filter((t) => t.id !== S.tool).map((t) => ({ t, v: E.verdict(found, t.id) })).filter((x) => x.v !== "block");
    return order.find((x) => x.v === "allow") || order.find((x) => x.v === "redact") || null;
  }
  function renderVerdict() {
    const el = $("verdict"), c = cur(), t = E.TOOL[S.tool];
    if (!S.text) { el.className = "card verdict"; el.innerHTML = `<div class="vt">Verdict for ${esc(t.short)}</div><div class="vv">Waiting for text</div><p>The verdict comes from what the detectors find and JA-09's policy for this tool.</p>`; return; }
    const v = E.verdict(c.found, S.tool), cats = catsOf(c.found);
    const listCats = (act) => CATORDER.filter((k) => cats[k] && k !== "test" && t.policy[k] === act).map((k) => pl(cats[k], CATLABEL[k].toLowerCase().replace("card, bank, and id numbers", "card, bank, or ID number").replace("passwords and keys", "password or key").replace("customer personal data", "customer data item").replace(" label", " label"), CATLABEL[k].toLowerCase().replace("card, bank, and id numbers", "card, bank, or ID numbers").replace("passwords and keys", "passwords or keys").replace("customer personal data", "customer data items").replace(" label", " labels")));
    const icon = { block: "✕", redact: "✎", allow: "✓" }[v];
    let body = "", acts = "";
    if (v === "block") {
      const alt = bestAlternative(c.found);
      body = `<p>${esc(t.short)} can't take ${esc(listCats("block").join(", "))}.${S.tool === "T5" ? " Redacting doesn't make internal data public." : ""}</p>` + (alt ? `<p>Try <b>${esc(alt.t.short)}</b>: ${esc(E.VERDICT[alt.v].toLowerCase())}.</p>` : `<p>No approved tool can take this. Ask the AI governance lead if you need an exception.</p>`);
      acts = (alt ? `<button class="btn primary" data-tool="${alt.t.id}">Switch to ${esc(alt.t.short)}</button>` : "") + `<button class="btn" id="askExc" data-tip="Raise an exception request for the AI governance lead. The text itself isn't sent.">Request exception</button>`;
    } else if (v === "redact" && !S.redacted) {
      body = `<p>Remove ${esc(listCats("redact").join(", "))} first. Everything else stays as it is.</p>${cats.test ? `<p>${pl(cats.test, "test card number is", "test card numbers are")} labeled and left in place.</p>` : ""}`;
      acts = `<button class="btn primary" id="redactBtn">Redact</button><button class="why" data-whyv="1">Why?</button>`;
    } else if (v === "redact") {
      const left = c.foundRed.filter((f) => E.catOf(f) !== "test").length;
      body = `<p>${pl(c.found.filter((f) => t.policy[E.catOf(f)] === "redact").length, "item", "items")} replaced with tokens like [SSN-1]. Re-checked: ${left ? pl(left, "item still needs", "items still need") + " a look" : "nothing left that counts"}. ${pl(c.red.split("\n").length, "line", "lines")} kept.</p>`;
      acts = `<button class="btn primary" id="copyBtn">Copy redacted copy</button><button class="why" data-whyv="1">Why?</button>`;
    } else {
      const notes = [];
      if (cats.confidential) notes.push(t.short + " is approved for confidential material.");
      if (cats.customer) notes.push(t.short + " is approved for customer data in support work.");
      if (cats.test) notes.push(pl(cats.test, "test card number is", "test card numbers are") + " labeled, not blocked.");
      body = `<p>${c.found.length ? esc(notes.join(" ")) : "Nothing the policy restricts."} Safe to paste into ${esc(t.short)}.</p>`;
      acts = `<button class="btn primary" id="copyBtn">Copy</button><button class="why" data-whyv="1">Why?</button>`;
    }
    const title = v === "redact" && S.redacted ? "Ready to paste" : E.VERDICT[v];
    el.className = "card verdict " + (v === "redact" && S.redacted ? "allow" : v);
    el.innerHTML = `<div class="vt">Verdict for ${esc(t.short)}</div><div class="vv"><span class="ic">${v === "redact" && S.redacted ? "✓" : icon}</span>${esc(title)}</div>${body}<div class="acts">${acts}</div><div class="msg" id="vMsg"></div>`;
  }
  function renderCats() {
    const c = cur(), cats = catsOf(c.found), t = E.TOOL[S.tool];
    $("foundSub").textContent = S.text ? E.findingText(c.found.length) : "";
    const ks = CATORDER.filter((k) => cats[k]);
    if (!S.text) { $("cats").innerHTML = `<li class="none">Card, bank, and ID numbers; passwords and keys; customer data; and confidential or restricted labels.</li>`; return; }
    if (!ks.length) { $("cats").innerHTML = `<li class="none">No findings. Checked for card, bank, and ID numbers; passwords and keys; customer data; and document labels.</li>`; return; }
    $("cats").innerHTML = ks.map((k) => { const a = k === "test" ? "info" : t.policy[k]; return `<li class="c-${k}" data-tip="${esc(CATLABEL[k] + " in " + t.short + ": " + ACT[a] + ".")}"><span class="sw"></span><span class="nm">${esc(CATLABEL[k])}</span><span class="n">${cats[k]}</span><span class="act ${a}">${ACT[a]}</span></li>`; }).join("");
  }

  // ------------------------------------------------------------------ findings view
  function renderFindings() {
    const c = cur(), t = E.TOOL[S.tool];
    if (!S.text) { $("ftable").innerHTML = `<div class="emptynote">Nothing checked yet. Pick a sample on the Check view.</div>`; $("near").innerHTML = ""; $("flagSub").textContent = ""; $("nearSub").textContent = ""; return; }
    $("fSub").textContent = (snip() ? snip().file : "Your text") + ": " + E.findingText(c.found.length).toLowerCase() + ", shown masked. Actions are for " + t.short + ".";
    $("flagSub").textContent = E.findingText(c.found.length);
    $("ftable").innerHTML = c.found.length ? `<table class="ft"><thead><tr><th>Where</th><th>What</th><th>Value</th><th>In ${esc(t.short)}</th><th></th></tr></thead><tbody>${c.found.map((f, i) => { const k = E.catOf(f), a = k === "test" ? "info" : t.policy[k]; return `<tr class="c-${k}"><td class="nw">${esc(where(f.line))}</td><td class="nw"><span class="dot"></span>${esc(E.DET[f.det].label)}</td><td class="v">${esc(E.mask(f))}</td><td class="nw"><span class="act ${a}">${ACT[a]}</span></td><td><button class="why" data-why="${i}">Why?</button></td></tr>`; }).join("")}</tbody></table>` : `<div class="emptynote">No findings in this text.</div>`;
    const nm = E.nearMisses(S.text, c.found);
    $("nearSub").textContent = nm.length ? pl(nm.length, "number", "numbers") + " let go" : "nothing close";
    $("near").innerHTML = nm.length ? nm.map((x) => `<li><span class="v">${esc(x.value)}</span><span class="l">${esc(where(x.line))}</span><span class="w">${esc(E.NEAR_WHY[x.why])}</span></li>`).join("") : `<li><span class="w">Nothing here looked like an SSN, card, or bank number.</span></li>`;
  }

  // ------------------------------------------------------------------ policy view
  function renderPolicy() {
    const EX = { regulated: "SSNs, card numbers, bank routing and account numbers", secret: "API keys, cloud keys, passwords, private keys", customer: "Customer emails and phone numbers", restricted: "Documents marked HR CONFIDENTIAL or ATTORNEY-CLIENT PRIVILEGED", confidential: "Documents marked CONFIDENTIAL or INTERNAL ONLY" };
    const HINT = { block: "not even redacted", redact: "tokens replace them", allow: "as is" };
    const head = `<tr><th></th>${D.tools.map((t) => `<th class="${t.id === S.tool ? "on" : ""}">${esc(t.short)}<span class="ts">${esc(t.status)}</span></th>`).join("")}</tr>`;
    const rows = CATORDER.filter((k) => k !== "test").map((k) => `<tr><td class="cat c-${k}">${esc(CATLABEL[k])}<span class="ex">${esc(EX[k])}</span></td>${D.tools.map((t) => { const a = t.policy[k]; return `<td class="cell ${a} ${t.id === S.tool ? "on" : ""}" data-tip="${esc(CATLABEL[k] + " in " + t.name + ": " + ACT[a].toLowerCase() + ".")}"><span class="act ${a}">${ACT[a]}</span><span class="hint">${HINT[a]}</span></td>`; }).join("")}</tr>`).join("");
    const test = `<tr><td class="cat c-test">Test card numbers<span class="ex">Published test numbers such as 4111 1111 1111 1111</span></td>${D.tools.map((t) => `<td class="cell ${t.id === S.tool ? "on" : ""}"><span class="act info">Labeled only</span><span class="hint">never blocks</span></td>`).join("")}</tr>`;
    $("pol").innerHTML = `<table class="pt">${head}${rows}${test}</table><div class="polnote">Verdict: anything "not allowed" makes it <b>Not for this tool</b>. Otherwise anything "redact first" makes it <b>Allowed after redaction</b>. Otherwise it's <b>Allowed</b>. Card, bank, and ID numbers and passwords and keys are never allowed in any AI tool (JA-09, rule R1). The governance lead approves changes to these patterns and any exception.</div>`;
  }

  // ------------------------------------------------------------------ governance view
  function renderGov() {
    const G = E.GOV;
    $("govSub").textContent = G.total.toLocaleString("en-US") + " checks, " + G.clean_pct.toFixed(1) + "% clean";
    barChart($("toolChart"), D.gov.by_tool.map((x) => ({ label: E.TOOL[x.tool].short, parts: [["Clean", x.clean, "#4FD1C5"], ["Redacted", x.redacted, "#7AA2FF"], ["Not pasted", x.stopped, "#FFB547"]], note: x.switched ? x.switched + " switched to an approved tool" : "" })), true);
    const bc = D.gov.by_cat;
    barChart($("catChart"), ["customer", "confidential", "regulated", "restricted", "secret"].map((k) => ({ label: CATLABEL[k], parts: [[CATLABEL[k], bc[k], { regulated: "#FFB547", secret: "#FF7A90", customer: "#7AA2FF", restricted: "#FF7A90", confidential: "#B8E986" }[k]]] })), false);
    const open = S.reqs.filter((r) => r.state === "open").length;
    $("reqSub").textContent = open ? pl(open, "waiting", "waiting") : "all decided";
    $("reqs").innerHTML = S.reqs.map((r) => `<li class="req"><div class="rh"><span class="id">${r.id}</span><span class="chip">${r.kind === "pattern" ? "Pattern change" : "Exception"}</span><div class="spacer"></div>${r.state === "open" ? `<span class="state">Waiting</span>` : r.state === "approved" ? `<span class="state ok">Approved by ${esc(pName(r.decidedBy))}</span>` : `<span class="state no">Rejected by ${esc(pName(r.decidedBy))}</span>`}</div><div class="t">${esc(r.title)}</div><div class="w">${esc(r.why)}</div><div class="by">Raised by ${esc(pLabel(r.by))}</div>${r.state === "open" ? `<div class="ra"><button class="btn sm" data-rq="${r.id}" data-ok="0">Reject</button><button class="btn sm primary" data-rq="${r.id}" data-ok="1">Approve</button><span class="msg" id="rqm-${r.id}"></span></div>` : ""}</li>`).join("");
  }
  function barChart(g, rows, stacked) {
    g.innerHTML = "";
    const W = Math.max(360, g.clientWidth - 28), H = Math.max(150, g.clientHeight - 8), L = Math.min(210, W * 0.32), Rr = 64;
    const tot = (r) => r.parts.reduce((t, p) => t + p[1], 0), max = Math.max(...rows.map(tot));
    const rowH = (H - (stacked ? 26 : 4)) / rows.length, bh = Math.min(20, rowH * 0.46), x = (v) => (v / max) * (W - L - Rr);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bar chart">`;
    rows.forEach((r, i) => {
      const y = i * rowH + rowH / 2; let cx = L;
      s += `<text class="lbl" x="0" y="${y + (r.note ? -2 : 4)}">${esc(r.label)}</text>` + (r.note ? `<text x="0" y="${y + 13}" style="font-size:11px">${esc(r.note)}</text>` : "");
      r.parts.forEach((p) => { if (!p[1]) return; const w = x(p[1]); s += `<rect x="${cx}" y="${y - bh / 2}" width="${w}" height="${bh}" rx="3" fill="${p[2]}" data-tip="${esc(r.label + ": " + p[0].toLowerCase() + " " + p[1].toLocaleString("en-US"))}"/>`; cx += w; });
      s += `<text class="val" x="${cx + 6}" y="${y + 4}">${tot(r).toLocaleString("en-US")}</text>`;
    });
    if (stacked) { let lx = L; [["Clean", "#4FD1C5"], ["Redacted, then pasted", "#7AA2FF"], ["Not pasted", "#FFB547"]].forEach(([l, c]) => { s += `<rect x="${lx}" y="${H - 14}" width="10" height="10" rx="2" fill="${c}"/><text x="${lx + 15}" y="${H - 5}">${l}</text>`; lx += 30 + l.length * 6.6; }); }
    g.innerHTML = s + "</svg>";
  }
  function decide(id, ok) {
    const r = S.reqs.find((x) => x.id === id), why = E.canDecide(r, S.persona);
    if (why) { const m = $("rqm-" + id); if (m) m.textContent = why; toast(why); log("Blocked: " + (ok ? "approve " : "reject ") + id + ". " + why, "block"); return; }
    r.state = ok ? "approved" : "rejected"; r.decidedBy = S.persona;
    log((ok ? "Approved " : "Rejected ") + id + ": " + r.title, ok ? "approve" : "block"); toast((ok ? "Approved " : "Rejected ") + id); renderView();
  }
  function askException() {
    const t = E.TOOL[S.tool], cats = catsOf(cur().found), blocked = CATORDER.filter((k) => cats[k] && k !== "test" && t.policy[k] === "block").map((k) => CATLABEL[k].toLowerCase());
    const id = "R" + (S.reqs.length + 1);
    S.reqs.push({ id, kind: "exception", title: "Allow " + (snip() ? "“" + snip().name + "”" : "pasted text") + " in " + t.short, by: S.persona, why: "Blocked for: " + blocked.join(", ") + ". The request carries counts only, not the text.", state: "open" });
    log("Requested exception " + id + " for " + t.short + " (" + blocked.join(", ") + ")", "req"); toast(id + " sent to the AI governance lead"); renderView();
  }

  // ------------------------------------------------------------------ actions
  function setTool(id) { S.tool = id; log("Picked " + E.TOOL[id].name); renderView(); }
  function load(id) {
    S.snip = id; S.redacted = false; S.show = "orig"; S.copied = false;
    if (id === "own") { S.text = ""; S.edit = true; log("Started pasting own text"); renderView(); setTimeout(() => $("editor").focus(), 30); return; }
    S.text = D.snippets.find((s) => s.id === id).text; S.edit = false;
    const c = cur(); log("Checked " + snip().file + " for " + E.TOOL[S.tool].short + ": " + E.findingText(c.found.length).toLowerCase() + ", " + E.VERDICT[E.verdict(c.found, S.tool)].toLowerCase());
    renderView(); $("text").scrollTop = 0;
  }
  function doRedact() {
    const c = cur(); if (!S.text || E.verdict(c.found, S.tool) !== "redact") return;
    S.redacted = true; S.show = "red";
    log("Redacted " + pl(c.found.filter((f) => E.DET[f.det].token).length, "item", "items") + " for " + E.TOOL[S.tool].short); toast("Redacted. Re-checked: ready to paste"); renderView();
  }
  function copy() {
    const c = cur(), txt = S.redacted && E.verdict(c.found, S.tool) === "redact" ? c.red : S.text;
    try { navigator.clipboard.writeText(txt).then(() => toast("Copied"), () => toast("Copy blocked here. Select the text instead.")); } catch (e) { toast("Copy blocked here. Select the text instead."); }
    S.copied = true; log("Copied " + (txt === c.red ? "the redacted copy" : "the text") + " (" + pl(txt.split("\n").length, "line", "lines") + ") for " + E.TOOL[S.tool].short, "approve");
  }
  function jump() { const c = cur(); if (!c.found.length) return; const el = $("L" + c.found[0].line); if (el) $("text").scrollTop = el.offsetTop - 40; log("Jumped to the first finding (" + where(c.found[0].line) + ")"); }
  function why(i) {
    const c = cur(), f = c.found[i]; if (!f) return;
    const d = E.DET[f.det], k = E.catOf(f), t = E.TOOL[S.tool], a = k === "test" ? "info" : t.policy[k];
    const rule = f.det === "testcard" ? "Card pattern + Luhn check, then matched against the published test numbers" : d.label + " · " + ({ luhn: "pattern + Luhn check", ssn: "pattern + SSN validity rules", aba: "pattern + routing checksum", none: "pattern" }[d.validate]);
    openDialog("Why: " + d.label, `<p><b>${esc(E.mask(f))}</b> · ${esc(where(f.line))}</p><div class="rule"><b>Rule</b> · ${esc(rule)}</div><p class="ai">${esc(E.explain(f))} <span class="sim-tag" data-tip="A simulated AI explains the rule in plain words. It doesn't decide anything.">explained · simulated</span></p><p>In <b>${esc(t.short)}</b>: ${ACT[a].toLowerCase()}${a === "redact" ? ", replaced with a token like [" + d.token + "-1]" : ""}.</p>`);
    log("Opened Why? for " + d.label.toLowerCase() + " at " + where(f.line));
  }
  function whyVerdict() {
    const c = cur(), t = E.TOOL[S.tool], cats = catsOf(c.found);
    const rows = CATORDER.filter((k) => cats[k]).map((k) => `<tr><td>${esc(CATLABEL[k])}</td><td class="n">${cats[k]}</td><td>${k === "test" ? ACT.info : ACT[t.policy[k]]}</td></tr>`).join("");
    openDialog("Why this verdict", `<p>The detectors decide what's there; JA-09's policy decides what ${esc(t.short)} may take.</p>${rows ? `<table style="border-collapse:collapse;font-size:13px">${rows}</table>` : "<p>No findings.</p>"}<p class="ai">Any "not allowed" means not for this tool. Otherwise any "redact first" means allowed once those items are replaced. The rest is allowed. <span class="sim-tag">explained · simulated</span></p>`);
    log("Opened Why? for the verdict");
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
  const VIEWS = ["check", "findings", "policy", "gov"];
  function setView(v) {
    S.view = v;
    document.querySelectorAll(".tab").forEach((t) => { const on = t.dataset.view === v; t.classList.toggle("active", on); t.setAttribute("aria-selected", on); });
    document.querySelectorAll(".view").forEach((s) => s.classList.toggle("active", s.id === "view-" + v));
    hideTip(); renderView();
  }
  function renderView() { renderStrip(); ({ check: renderCheck, findings: renderFindings, policy: renderPolicy, gov: renderGov })[S.view](); }
  function bind() {
    $("persona").innerHTML = PERSONAS.map((p) => `<option value="${p.id}">${p.label}</option>`).join("");
    $("persona").addEventListener("change", (e) => { S.persona = e.target.value; log("Switched to " + pLabel(S.persona)); renderView(); });
    let et; $("editor").addEventListener("input", (e) => { S.text = e.target.value; S.redacted = false; S.show = "orig"; clearTimeout(et); et = setTimeout(() => { renderStrip(); renderVerdict(); renderCats(); }, 120); });
    document.addEventListener("click", (e) => {
      const el = e.target;
      const tab = el.closest(".tab"); if (tab) { setView(tab.dataset.view); return; }
      if (el.closest("[data-close]") || el.id === "dlgWrap") { closeAll(); return; }
      if (el.closest("#btnLog")) { renderLog(); openSheet("logSheet"); return; }
      if (el.closest("#btnChecks")) { openSheet("checksSheet"); return; }
      if (el.closest("#rerunChecks")) { const r = renderChecks(); log(`Checks run: ${r.filter((x) => x.ok).length} of ${r.length} pass`); return; }
      if (el.closest("#btnPresenter")) { togglePresenter(); return; }
      if (el.closest("#btnReset")) { reset(); return; }
      const tl = el.closest("[data-tool]"); if (tl) { setTool(tl.dataset.tool); return; }
      const sn = el.closest("[data-snip]"); if (sn) { load(sn.dataset.snip); return; }
      const sh = el.closest("[data-show]"); if (sh && !sh.disabled) { S.show = sh.dataset.show; renderView(); return; }
      if (el.closest("#editBtn")) { S.edit = !S.edit; if (!S.edit && S.snip === "own") log("Checked own text: " + E.findingText(cur().found.length).toLowerCase()); renderView(); if (S.edit) $("editor").focus(); return; }
      if (el.closest("#jumpBtn")) { jump(); return; }
      if (el.closest("#redactBtn")) { doRedact(); return; }
      if (el.closest("#copyBtn")) { copy(); return; }
      if (el.closest("#askExc")) { askException(); return; }
      const wv = el.closest("[data-whyv]"); if (wv) { whyVerdict(); return; }
      const w = el.closest("[data-why]"); if (w) { if (+w.dataset.why >= 0) why(+w.dataset.why); return; }
      const rq = el.closest("[data-rq]"); if (rq) { decide(rq.dataset.rq, rq.dataset.ok === "1"); return; }
    });
    document.addEventListener("keydown", (e) => {
      const el = e.target;
      if (e.key === "Escape") { closeAll(); return; }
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
  function reset() { const p = S.persona; S = fresh(); S.persona = p; $("persona").value = p; memo = { text: null }; $("editor").value = ""; closeAll(); renderLog(); setView("check"); log("Reset: text, redaction, and requests cleared"); toast("Reset"); }

  bind(); renderLog();
  const rc = renderChecks();
  setView("check");
  log(`Opened Paste Check; ${rc.filter((x) => x.ok).length} of ${rc.length} checks pass`);
  window.JA05App = { state: () => S, setView, setTool, load, redact: doRedact, copy, jump, why, whyVerdict, show: (v) => { S.show = v; renderView(); }, persona: (p) => { S.persona = p; $("persona").value = p; renderView(); }, decide, askException, type: (t) => { S.snip = "own"; S.edit = false; S.text = t; S.redacted = false; renderView(); }, reset };
})();
