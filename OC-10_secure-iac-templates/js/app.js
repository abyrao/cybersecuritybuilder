/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* OC-10 Starter · app. Every team, repo, and number is fictional. Pull request descriptions are written by a simulated AI. */
(function () {
  "use strict";
  const E = window.OC10Engine.build(window.OC10);
  const D = E.D, SUM = E.SUM, pl = window.OC10Engine.pl;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const now = () => new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const PERSONAS = [{ id: "dev", label: "Developer · Leo Grant" }, { id: "lead", label: "Payments eng lead · Kenji Mori" }, { id: "arch", label: "Security architect · Priya Nair" }, { id: "ciso", label: "CISO · Dev Mehta" }];
  const pLabel = (id) => PERSONAS.find((p) => p.id === id).label;
  const pName = (id) => pLabel(id).split(" · ")[1];
  const VIEWS = ["gen", "scan", "exc"];
  const TEAMS = ["payments", "core", "portal", "data", "mobile", "tools"], ENVS = ["dev", "staging", "prod"], CLS = ["public", "internal", "confidential", "restricted"];
  const SRC = { v2: "Template v2", v1: "Template v1", hand: "Hand-written" };
  const FILTERS = [{ id: "all", label: "All", f: () => true }, { id: "v2", label: "v2", f: (r) => E.src(r) === "v2" }, { id: "v1", label: "v1", f: (r) => E.src(r) === "v1" }, { id: "hand", label: "Hand-written", f: (r) => E.src(r) === "hand" }];
  const ck = (id) => E.CK[id];

  // ------------------------------------------------------------------ state
  const fresh = () => ({ view: "gen", persona: "dev", tpl: "storage-bucket", team: "payments", env: "prod", cls: "confidential", filter: "all", exc: {}, prs: {}, log: [] });
  let S = fresh();
  function log(what, kind) { S.log.unshift({ t: now(), who: pLabel(S.persona), what, kind: kind || "" }); renderLog(); }
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }
  const merged = () => Object.values(S.prs).filter((p) => p.state === "merged").length;
  const excOpen = () => D.exceptions.filter((x) => !S.exc[x.id]).length;
  const approvedFor = (tpl) => { const a = {}; D.exceptions.forEach((x) => { if (x.template === tpl && S.exc[x.id] && S.exc[x.id].state === "approved") a[x.check] = x.id; }); return a; };

  // ------------------------------------------------------------------ strip
  function renderStrip() {
    $("strip").innerHTML = [
      `<div class="st plum" data-tip="${esc(SUM.templates + " starter templates, latest " + D.latest + ". Each one passes the checks it covers by default.")}"><span class="v">${SUM.templates}</span><span class="l">Starter templates</span><span class="s">latest ${D.latest}</span></div>`,
      `<div class="st" data-tip="Repos built from a template, out of all 24 scanned."><span class="v">${SUM.template_repos}/${SUM.repos}</span><span class="l">On a template</span><span class="s">${SUM.repos - SUM.template_repos} hand-written</span></div>`,
      `<div class="st teal" data-tip="Average findings per repo, template v2 against hand-written."><span class="v">${SUM.v2_per_repo}</span><span class="l">Findings per repo</span><span class="s">${SUM.hand_per_repo} hand-written</span></div>`,
      `<div class="st coral" data-tip="${esc("High-severity findings: " + SUM.hand_high + " in hand-written repos, " + SUM.template_high + " in template repos.")}"><span class="v">${SUM.hand_high}</span><span class="l">High-severity findings</span><span class="s">all in hand-written repos</span></div>`,
      `<div class="st gold" data-tip="Repos still on template v1, which predates the IMDSv2 default. Upgrade pull requests merged in this session are subtracted."><span class="v">${SUM.v1_imds_missing - merged()}</span><span class="l">On v1, missing IMDSv2</span><span class="s">${merged()} upgraded</span></div>`,
      `<div class="st" data-tip="Requests to switch off a template default, waiting for a decision."><span class="v">${excOpen()}</span><span class="l">Exceptions waiting</span><span class="s">${D.exceptions.length - excOpen()} decided</span></div>`,
    ].join("");
  }

  // ------------------------------------------------------------------ generator
  function renderGen() {
    $("verSub").textContent = D.latest;
    $("tlist").innerHTML = Object.entries(D.templates).map(([k, t]) => `<div class="tpl ${k === S.tpl ? "on" : ""}" data-tpl="${k}" tabindex="0"><div class="t">${esc(t.title)}</div><div class="d">${esc(t.desc)}</div><div class="cks">${t.checks.map((c) => `<span class="ckc ${ck(c).severity}" data-tip="${esc(c + ": " + ck(c).name)}">${c}</span>`).join("")}</div></div>`).join("");
    const opts = { template: S.tpl, team: S.team, env: S.env, cls: S.cls }, appr = approvedFor(S.tpl), lines = E.generate(opts, appr);
    const sel = (id, arr, v) => `<select class="sel" id="${id}">${arr.map((x) => `<option ${x === v ? "selected" : ""}>${x}</option>`).join("")}</select>`;
    $("codeCard").innerHTML = `<div class="card-h"><span class="mono">${esc(S.tpl)}.tf</span><span class="sub">cyan lines are secure defaults</span><div class="spacer"></div><button class="why" data-why="tpl">Why?</button></div>
      <div class="opts"><label>Team${sel("oTeam", TEAMS, S.team)}</label><label>Environment${sel("oEnv", ENVS, S.env)}</label><label>Data classification${sel("oCls", CLS, S.cls)}</label></div>
      <div class="code" aria-label="Generated Terraform">${lines.map((l, i) => `<div class="ln ${l.exc ? "exc" : l.check ? "def" : ""}"><span class="no">${i + 1}</span><pre>${esc(l.code)}</pre>${l.check ? `<span class="ckc ${l.exc ? "Medium" : "ok"}" data-tip="${esc(l.check + ": " + ck(l.check).name + (l.exc ? ". Switched off by approved exception " + l.exc + "." : ". On by default."))}">${l.check}</span>` : "<span></span>"}</div>`).join("")}</div>
      <div class="af"><button class="btn primary" id="bDl">Download .tf</button><button class="btn" id="bCopy">Copy</button><span class="note">${Object.keys(appr).length ? pl(Object.keys(appr).length, "approved exception", "approved exceptions") + " applied" : "No exceptions applied"}</span></div>`;
    const T = D.templates[S.tpl];
    $("ckCard").innerHTML = `<div class="card-h"><span>What it gives you</span></div>
      <div class="ab"><p class="note">${pl(T.checks.length, "check", "checks")} passed by default.</p>${T.checks.map((c) => `<div class="sec"><h4><span class="ckc ${ck(c).severity}">${c}</span> ${esc(ck(c).severity)}</h4><p>${esc(ck(c).name)}.</p><p class="note">Hand-written repos missing it: ${E.HANDCHECK[c]} of ${E.G.hand.length}.</p></div>`).join("")}
        <p class="note">Need a default off? Ask in <a href="#" data-goview="exc">Exceptions</a>. Someone other than you decides.</p></div>`;
  }
  function download() {
    const o = { template: S.tpl, team: S.team, env: S.env, cls: S.cls };
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([E.hcl(o, approvedFor(S.tpl))], { type: "text/plain" })); a.download = S.tpl + "-" + S.team + "-" + S.env + ".tf";
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    log("Downloaded " + S.tpl + " for " + S.team + " (" + S.env + ", " + S.cls + ")");
  }

  // ------------------------------------------------------------------ scan
  function chip(c) { return `<span class="ckc ${ck(c).severity}" data-tip="${esc(c + ": " + ck(c).name + " (" + ck(c).severity + ")")}">${c}</span>`; }
  function renderScan() {
    const F = FILTERS.find((f) => f.id === S.filter), rows = D.repos.filter(F.f);
    $("filters").innerHTML = FILTERS.map((f) => `<button data-filter="${f.id}" class="${f.id === S.filter ? "on" : ""}">${f.label} <span class="mono">${D.repos.filter(f.f).length}</span></button>`).join("");
    const cols = `<colgroup><col style="width:170px"><col style="width:160px"><col style="width:140px"><col><col style="width:90px"></colgroup>`;
    $("tblHead").innerHTML = `<table class="log-t">${cols}<thead><tr><th>Repo</th><th>Team</th><th>Built from</th><th>Findings</th><th>Count</th></tr></thead></table>`;
    $("tbl").innerHTML = `<table class="log-t">${cols}<tbody>${rows.map((r) => { const s = E.src(r), pr = S.prs[r.repo], fx = r.findings.filter((c) => !((c === "C6" || c === "C8") && pr && pr.state === "merged"));
      return `<tr><td class="mono">${esc(r.repo)}</td><td>${esc(r.team)}</td><td><span class="cnt ${s === "v2" ? "ok" : s === "v1" ? "due" : "expired"}">${s === "hand" ? "Hand-written" : "Template " + r.source}</span></td><td><span class="fx">${fx.map(chip).join("") || '<span class="kind">Clean</span>'}${pr && pr.state === "merged" ? '<span class="ckc ok" data-tip="IMDSv2 and tags fixed by the merged upgrade pull request.">upgraded</span>' : ""}</span></td><td class="mono">${fx.length}</td></tr>`; }).join("")}</tbody></table>`;
    const mx = SUM.hand_per_repo;
    $("bars").innerHTML = ["v2", "v1", "hand"].map((g) => `<div class="bar3" data-tip="${esc(SRC[g] + ": " + E.PER[g].findings + " findings across " + E.PER[g].repos + " repos; " + E.PER[g].high + " high severity.")}"><span>${SRC[g]}</span><span class="tr"><i style="width:${Math.max(2, (100 * E.PER[g].per_repo) / mx)}%;background:${g === "v2" ? "#C6FF3D" : g === "v1" ? "#FFB13D" : "#FF2E88"}"></i></span><span class="v">${E.PER[g].per_repo}</span></div>`).join("") + `<p class="note">High severity: ${E.PER.v2.high} · ${E.PER.v1.high} · ${E.PER.hand.high}</p>`;
    $("finding").innerHTML = `<div class="k">The finding</div><h2>All ${SUM.hand_high} high-severity findings are in hand-written repos.</h2>
      <p>Template v2 repos average <b>${SUM.v2_per_repo}</b> findings (missing tags). Hand-written repos average <b>${SUM.hand_per_repo}</b>, led by wildcard IAM in ${E.HANDCHECK.C4} of ${E.G.hand.length}; Ledgerly's 3 hold ${SUM.ledgerly_findings}.</p>
      <p>Templates drift too: all <b>${SUM.v1_imds_missing}</b> repos on v1 miss IMDSv2, added in ${esc(D.imds_since)}.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" data-goview="exc">Open upgrade pull requests</button><button class="why" data-why="finding">Why?</button></div>`;
  }

  // ------------------------------------------------------------------ exceptions and upgrades
  function renderExc() {
    $("excCard").innerHTML = `<div class="card-h"><span>Requests to switch a default off</span><span class="sub">${excOpen()} waiting</span><div class="spacer"></div><button class="why" data-why="exc">Why?</button></div>
      <div class="ab">${D.exceptions.map((x) => { const s = S.exc[x.id];
        return `<div class="sec ${s ? (s.state === "approved" ? "" : "rev") : ""}"><h4><span class="mono">${x.id}</span> ${chip(x.check)} ${esc(x.repo)}</h4><p><b>${esc(x.ask)}.</b> ${esc(x.why)}.</p><p class="note">Asked by ${esc(pName(x.by))} · ${esc(x.cls)} data · decides: ${x.cls === "restricted" ? "CISO" : "security architect"}</p>
          ${s ? `<p><span class="state ${s.state === "approved" ? "ok" : "no"}">${s.state === "approved" ? "Approved" : "Rejected"} by ${esc(pName(s.by))}</span></p>` : `<div style="display:flex;gap:6px"><button class="btn sm" data-x="${x.id}" data-d="approved">Approve</button><button class="btn sm" data-x="${x.id}" data-d="rejected">Reject</button></div>`}</div>`; }).join("")}<div class="msg" id="xMsg"></div></div>`;
    const v1 = E.G.v1;
    $("prCard").innerHTML = `<div class="card-h"><span>Upgrade v1 repos to ${D.latest}</span><span class="sim-tag" data-tip="Pull request descriptions come from a fixed template filled with the repo's findings. No model is called.">simulated AI</span><div class="spacer"></div><button class="why" data-why="pr">Why?</button></div>
      <div class="ab">${v1.map((r) => { const p = S.prs[r.repo];
        return `<div class="q ${p && p.state === "merged" ? "done" : ""}"><div class="t"><span class="mono">${esc(r.repo)}</span> <span class="kind">${esc(r.team)} · ${esc(r.source)}</span></div><div class="s">${p ? esc(p.text) : "Missing: " + r.findings.map((c) => c + " " + ck(c).name).join("; ")}</div>
          <div class="b">${!p ? `<button class="btn sm" data-pr="${r.repo}">Open PR</button>` : p.state === "open" ? `<span class="state wait">Open · ${esc(pName(p.by))}</span><button class="btn sm" data-merge="${r.repo}">Merge</button>` : `<span class="state ok">Merged · ${esc(pName(p.merger))}</span>`}</div></div>`; }).join("")}<div class="msg" id="prMsg"></div></div>`;
  }
  function decide(id, state) {
    const x = E.XB[id], why = E.canDecide(x, S, S.persona);
    if (why) { if ($("xMsg")) $("xMsg").textContent = why; toast(why); log("Blocked: decide " + id + ". " + why, "block"); return; }
    S.exc[id] = { state, by: S.persona }; log((state === "approved" ? "Approved " : "Rejected ") + id + ": " + x.ask, state === "approved" ? "approve" : "block"); toast(id + " " + state); renderView();
  }
  function openPr(repo) {
    const why = E.canOpenPr(repo, S, S.persona);
    if (why) { if ($("prMsg")) $("prMsg").textContent = why; toast(why); log("Blocked: open PR for " + repo + ". " + why, "block"); return; }
    const r = E.RP[repo];
    S.prs[repo] = { state: "open", by: S.persona, text: `Bump template ${r.source} → ${D.latest}. Turns on IMDSv2 (http_tokens = "required")${r.findings.includes("C8") ? " and adds owner and data_class tags" : ""}. No other resource changes in the plan.` };
    log("Opened upgrade PR for " + repo + " (simulated AI description)", "req"); toast("PR opened. Someone else merges."); renderView();
  }
  function merge(repo) {
    const why = E.canMerge(repo, S, S.persona);
    if (why) { if ($("prMsg")) $("prMsg").textContent = why; toast(why); log("Blocked: merge " + repo + ". " + why, "block"); return; }
    S.prs[repo].state = "merged"; S.prs[repo].merger = S.persona; log("Merged the upgrade for " + repo, "approve"); toast(repo + " upgraded to " + D.latest); renderView();
  }

  // ------------------------------------------------------------------ Why?
  const tbl = (head, rows) => `<table><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td class="${i ? "n" : ""}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const WHY = {
    tpl: () => { const T = D.templates[S.tpl]; return [T.title + " · defaults", `<p>The cyan lines are the secure choices made for you. Each one satisfies a check the scanner runs on every repo: ${T.checks.map((c) => c + " " + ck(c).name).join("; ")}.</p><p>Data classification sets the key: confidential and restricted get a customer-managed key; public and internal use the AWS-managed key. Tags carry the owner and classification so findings route to the right team.</p><p>A default only changes through an approved exception, and the generated line says which.</p>`]; },
    bars: () => ["Findings per repo", tbl(["Built from", "Repos", "Findings", "Per repo", "High"], ["v2", "v1", "hand"].map((g) => [SRC[g], E.PER[g].repos, E.PER[g].findings, E.PER[g].per_repo, E.PER[g].high])) + `<p>Per repo = findings ÷ repos, rounded half-up to one decimal. High severity: ${D.checks.filter((c) => c.severity === "High").map((c) => c.id).join(", ")}.</p>`],
    finding: () => ["Where hand-written repos go wrong", tbl(["Check", "Hand-written repos missing it"], D.checks.map((c) => [c.id + " " + c.name, E.HANDCHECK[c.id] + " of " + E.G.hand.length])) + `<p>Hand-written repos hold ${SUM.hand_share_findings_pct}% of all ${SUM.findings} findings. Every v1 repo misses IMDSv2 because v1 predates it.</p>`],
    exc: () => ["Who decides an exception", `<p>Switching a default off is a risk decision, so the person asking can't make it. The security architect decides; for restricted data, only the CISO.</p><p>An approved exception changes exactly one line of the generated code and leaves a comment naming the exception.</p>`],
    pr: () => ["Keeping repos current", `<p>Templates are referenced by version. Repos pinned to v1 never got the IMDSv2 default added in ${esc(D.imds_since)}.</p><p>A developer or lead opens the upgrade pull request; someone other than the opener reviews and merges it. The description is a simulated AI: a fixed template filled with the repo's findings.</p>`],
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
  function renderView() { renderStrip(); ({ gen: renderGen, scan: renderScan, exc: renderExc })[S.view](); }
  function setOpt(k, v) { S[k] = v; log("Set " + { team: "team", env: "environment", cls: "data classification", tpl: "template" }[k] + " to " + v); renderView(); }
  function bind() {
    $("persona").innerHTML = PERSONAS.map((p) => `<option value="${p.id}">${p.label}</option>`).join("");
    $("persona").addEventListener("change", (e) => { S.persona = e.target.value; log("Switched to " + pLabel(S.persona)); renderView(); });
    document.addEventListener("change", (e) => { const m = { oTeam: "team", oEnv: "env", oCls: "cls" }[e.target.id]; if (m) setOpt(m, e.target.value); });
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
      const gv = el.closest("[data-goview]"); if (gv) { e.preventDefault(); setView(gv.dataset.goview); return; }
      const fl = el.closest("[data-filter]"); if (fl) { S.filter = fl.dataset.filter; log("Filter: " + fl.dataset.filter); renderView(); return; }
      const tp = el.closest("[data-tpl]"); if (tp) { setOpt("tpl", tp.dataset.tpl); return; }
      const x = el.closest("[data-x]"); if (x) { decide(x.dataset.x, x.dataset.d); return; }
      const pr = el.closest("[data-pr]"); if (pr) { openPr(pr.dataset.pr); return; }
      const mg = el.closest("[data-merge]"); if (mg) { merge(mg.dataset.merge); return; }
      if (el.closest("#bDl")) return download();
      if (el.closest("#bCopy")) { const t = E.hcl({ template: S.tpl, team: S.team, env: S.env, cls: S.cls }, approvedFor(S.tpl)); try { navigator.clipboard.writeText(t); } catch (err) { /* clipboard unavailable */ } log("Copied " + S.tpl + " to the clipboard"); toast("Copied"); }
    });
    document.addEventListener("keydown", (e) => {
      const el = e.target;
      if (e.key === "Escape") { closeAll(); return; }
      if ((e.key === "Enter" || e.key === " ") && el.matches && el.matches("[data-tpl]")) { e.preventDefault(); setOpt("tpl", el.getAttribute("data-tpl")); return; }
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
  function reset() { const p = S.persona; S = fresh(); S.persona = p; $("persona").value = p; closeAll(); renderLog(); setView("gen"); log("Reset: exceptions, pull requests, and log cleared"); toast("Reset"); }

  bind(); renderLog();
  const rc = renderChecks();
  setView("gen");
  log(`Opened Starter; ${rc.filter((x) => x.ok).length} of ${rc.length} checks pass`);
  window.OC10App = { state: () => S, setView, persona: (p) => { S.persona = p; $("persona").value = p; renderView(); }, opt: setOpt, filter: (f) => { S.filter = f; renderView(); }, decide, openPr, merge, why, reset, hcl: () => E.hcl({ template: S.tpl, team: S.team, env: S.env, cls: S.cls }, approvedFor(S.tpl)) };
})();
