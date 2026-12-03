/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* OC-07 Crosswalk · app. CSF 2.0 category IDs and names are NIST's; every policy, statement, person, and date is fictional.
   Mapping suggestions and drafted policy language come from a simulated AI. People review and approve. */
(function () {
  "use strict";
  const E = window.OC07Engine.build(window.OC07);
  const D = E.D;
  const { pl, PERSON } = window.OC07Engine;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s === null || s === undefined ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const now = () => new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const PERSONAS = [{ id: "grc", label: "GRC analyst · Sofia Grant" }, { id: "owner", label: "Infrastructure lead · Marcus Lee" }, { id: "ciso", label: "CISO · Dev Mehta" }];
  const pLabel = (id) => PERSONAS.find((p) => p.id === id).label;
  const pName = (id) => pLabel(id).split(" · ")[1];
  const LVL = { full: "Full", partial: "Partial", none: "None" };
  const DRAFTS = {
    "ID.IM": { policy: "POL-01", text: "Lessons learned from incidents, tests, and audits must be tracked to closure in the risk register." },
    "DE.AE": { policy: "POL-04", text: "Alerts must be triaged and correlated to decide whether an incident has occurred, and the decision recorded." },
    "RC.RP": { policy: "POL-08", text: "During a declared incident, the recovery plan for each affected critical system must be run in its documented restore order." },
    "RC.CO": { policy: "POL-08", text: "Recovery status must be shared with executives, affected customers, and staff on a set schedule until service is restored." },
  };

  const fresh = () => ({ view: "cov", persona: "grc", cat: "RC.RP", pol: "POL-08", decisions: {}, signed: {}, drafts: {}, published: null, log: [] });
  let S = fresh();
  function log(what, kind) { S.log.unshift({ t: now(), who: pLabel(S.persona), what, kind: kind || "" }); renderLog(); }
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }
  const added = () => Object.entries(S.drafts).filter(([, d]) => d.state === "approved").map(([c, d]) => ({ id: "N-" + c, policy: d.policy, text: d.text, modal: "must", maps: [[c, "high"]], isNew: true }));
  const COV = () => E.coverage(S.decisions, added());
  const stmt = (id) => E.STM[id] || added().find((s) => s.id === id);
  const openLows = () => E.lows.filter((k) => !S.decisions[k]).length;

  function renderStrip() {
    const c = E.counts(COV());
    $("strip").innerHTML = [
      `<div class="st blue" data-tip="Categories with two or more mapped statements, at least one a 'must'."><span class="v">${c.full}/22</span><span class="l">Fully covered</span><span class="s">CSF 2.0 categories</span></div>`,
      `<div class="st amber" data-tip="One statement, or only 'should' statements."><span class="v">${c.partial}</span><span class="l">Partial</span><span class="s">thin or optional</span></div>`,
      `<div class="st red" data-tip="No policy statement maps to these categories."><span class="v">${c.none}</span><span class="l">No coverage</span><span class="s">${c.none ? D.categories.filter((x) => COV()[x.id].level === "none").map((x) => x.id).join(", ") : "none left"}</span></div>`,
      `<div class="st" data-tip="Policies not reviewed in 24 months or more."><span class="v">${E.stale.length}</span><span class="l">Stale policies</span><span class="s">24+ months</span></div>`,
      `<div class="st ${openLows() ? "amber" : "teal"}" data-tip="Weak suggestions from the simulated AI. They count only when the GRC analyst accepts them."><span class="v">${openLows()}</span><span class="l">To review</span><span class="s">of ${E.lows.length} weak suggestions</span></div>`,
      `<div class="st ${S.published ? "teal" : ""}" data-tip="The coverage report goes out when the CISO publishes it."><span class="v">${S.published ? "Out" : "Draft"}</span><span class="l">Coverage report</span><span class="s">${S.published ? "published by " + pName(S.published.who) : "CISO publishes"}</span></div>`,
    ].join("");
  }

  // ------------------------------------------------------------------ coverage
  function renderCov() {
    const cov = COV(), fn = E.byFunction(cov);
    $("fns").innerHTML = D.functions.map((f) => `<div class="fn ${fn[f.id].full === 0 ? "bad" : ""}"><div class="fh"><b>${esc(f.name)}</b><span>${fn[f.id].full}/${fn[f.id].total} full</span></div>${D.categories.filter((c) => c.id.startsWith(f.id)).map((c) => { const v = cov[c.id], isNew = v.statements.some((id) => id.startsWith("N-"));
      return `<button class="cat ${v.level} ${S.cat === c.id ? "on" : ""} ${isNew ? "added" : ""}" data-cat="${c.id}" data-tip="${esc(c.id + " " + c.name + ": " + LVL[v.level].toLowerCase() + ", " + pl(v.statements.length, "statement", "statements") + ".")}"><span class="id">${c.id}</span><span class="nm">${esc(c.name)}</span><span class="ct">${v.statements.length ? pl(v.statements.length, "statement", "statements") : "nothing maps here"}</span></button>`; }).join("")}</div>`).join("");
    renderCat();
  }
  function renderCat() {
    const c = E.CAT[S.cat], v = COV()[S.cat];
    const st = v.statements.map(stmt);
    const d = DRAFTS[S.cat];
    $("catCard").innerHTML = `<div class="card-h"><span class="mono">${c.id}</span><span class="chip ${v.level}">${LVL[v.level]}</span><div class="spacer"></div><button class="why" data-why="${c.id}">Why?</button></div><div class="cb"><div class="big">${esc(c.name)}</div>
      ${st.length ? `<ul class="sl">${st.map((s) => `<li class="${s.isNew ? "new" : ""}"><span class="p">${esc(E.POL[s.policy].name)} · ${s.isNew ? "new" : s.id}</span><span>${esc(s.text)}</span></li>`).join("")}</ul>` : `<p class="note">No statement in the 9 policies maps to this category.</p>`}
      ${S.cat === "RC.RP" || S.cat === "RC.CO" ? `<p class="note">The Backup and Recovery Policy (last reviewed ${E.POL["POL-08"].months} months ago) covers taking backups, not running a recovery or telling anyone how it's going.</p>` : ""}
      ${d && v.level !== "full" && !(S.drafts[S.cat] && S.drafts[S.cat].state === "approved") ? `<button class="btn sm" data-goview="gaps" style="align-self:flex-start">See drafted language</button>` : ""}</div>`;
  }
  function why(cid) {
    const c = E.CAT[cid], v = COV()[cid], st = v.statements.map(stmt);
    const rows = [];
    E.D.statements.concat(added()).forEach((s) => s.maps.forEach(([m, conf]) => { if (m !== cid) return; const dcs = S.decisions[s.id + "|" + m]; rows.push(`<li>${s.id.startsWith("N-") ? "new" : s.id} · ${esc(E.POL[s.policy].name)}: ${conf} confidence${conf === "low" ? (dcs ? ", " + dcs : ", not reviewed (doesn't count yet)") : dcs === "rejected" ? ", rejected" : ""}</li>`); }));
    openDialog("Why " + c.id + " is " + LVL[v.level].toLowerCase(), `<p><b>Full</b> needs 2 or more statements and at least one "must". <b>Partial</b> is 1 statement, or only "should". Weak suggestions count only once the GRC analyst accepts them.</p>${rows.length ? `<ul style="margin:0;padding-left:18px">${rows.join("")}</ul>` : "<p>No suggestion maps here.</p>"}<p>Counted: ${pl(st.length, "statement", "statements")}${st.length ? ", " + (st.some((s) => s.modal === "must") ? "at least one must" : "all should") : ""}.</p>`);
    log("Opened Why? for " + cid);
  }

  // ------------------------------------------------------------------ policies
  function renderPol() {
    $("pols").innerHTML = D.policies.map((p) => { const stale = p.months >= D.stale_months, cats = E.perPolicy()[p.id].length;
      return `<li class="${S.pol === p.id ? "on" : ""}" data-pol="${p.id}" tabindex="0"><span class="n">${esc(p.name)}</span><span class="o">${esc(p.owner)} · reviewed ${p.months} mo ago</span><span class="s">${stale ? '<span class="chip none">Stale</span>' : ""}${S.signed[p.id] ? '<span class="chip teal">Signed</span>' : ""}<span class="chip">${E.catText(cats)}</span></span></li>`; }).join("");
    const p = E.POL[S.pol], stmts = D.statements.filter((s) => s.policy === S.pol).concat(added().filter((s) => s.policy === S.pol));
    const tx = (s) => esc(s.text).replace(/\bmust\b/, '<b class="m">must</b>').replace(/\bshould\b/, '<b class="s">should</b>');
    const sug = (s, c, conf) => { const k = s.id + "|" + c, d = S.decisions[k]; const cls = conf === "low" ? (d === "accepted" ? "acc" : d === "rejected" ? "rej" : "low") : d === "rejected" ? "rej" : "";
      return `<span class="sug ${cls}" data-tip="${esc(E.CAT[c].name + " · " + conf + " confidence" + (conf === "low" ? ": counts only if accepted" : ""))}">${c}<span class="cf">${conf}</span>${conf === "low" && !d && !s.isNew ? `<button data-dec="${k}" data-ok="1" aria-label="Accept ${c}">✓</button><button data-dec="${k}" data-ok="0" aria-label="Reject ${c}">✕</button>` : ""}</span>`; };
    const open = E.lowsOf(S.pol).filter((k) => !S.decisions[k]).length;
    $("polCard").innerHTML = `<div class="card-h"><span>${esc(p.name)}</span>${p.months >= D.stale_months ? `<span class="chip none" data-tip="Not reviewed in ${p.months} months. The policy itself says every two years.">Stale · ${p.months} months</span>` : ""}<div class="spacer"></div><span class="sim-tag" data-tip="Category suggestions from a simulated AI. High and medium count; low counts only when accepted.">suggested · simulated</span></div>
      <ul class="stm">${stmts.map((s) => `<li class="${s.maps.length ? "" : "orphan"} ${s.isNew ? "new" : ""}"><span class="sid">${s.isNew ? "new" : s.id}</span><span class="tx">${tx(s)}</span><span class="mp">${s.maps.length ? s.maps.map(([c, conf]) => sug(s, c, conf)).join("") : `<span class="chip none" data-tip="No CSF category fits. Retire it, or move it to the policy it belongs in.">Maps to nothing</span>`}</span></li>`).join("")}</ul>
      <div class="pf">${S.signed[S.pol] ? `<span class="state ok">Signed off by ${esc(pName(S.signed[S.pol]))}</span>` : `<span class="note">${open ? pl(open, "weak suggestion", "weak suggestions") + " to review, then " : ""}${esc(p.owner)} signs off.</span><div class="spacer"></div><button class="btn primary" id="signBtn">Sign off mapping</button>`}<span class="msg" id="polMsg"></span></div>`;
  }
  function decide(k, ok) { const why = E.canDecide(S.persona); if (why) { $("polMsg").textContent = why; toast(why); log("Blocked: review " + k + ". " + why, "block"); return; } S.decisions[k] = ok ? "accepted" : "rejected"; log((ok ? "Accepted " : "Rejected ") + k.replace("|", " → "), ok ? "approve" : "block"); renderView(); }
  function signOff() { const why = E.canSignOff(S.pol, S, S.persona); if (why) { $("polMsg").textContent = why; toast(why); log("Blocked: sign off " + E.POL[S.pol].name + ". " + why, "block"); return; } S.signed[S.pol] = S.persona; log("Signed off the mapping for " + E.POL[S.pol].name, "approve"); toast("Signed off"); renderView(); }

  // ------------------------------------------------------------------ gaps
  function renderGaps() {
    const cov = COV(), base = E.BASE;
    const cats = Object.keys(DRAFTS);
    $("gapSub").textContent = cats.filter((c) => !(S.drafts[c] && S.drafts[c].state === "approved")).length + " open";
    $("gaps").innerHTML = cats.map((c) => { const d = S.drafts[c], dr = DRAFTS[c], owner = E.POL[dr.policy].owner, done = d && d.state === "approved";
      return `<li class="${done ? "done" : ""}"><span class="t"><span class="mono">${c}</span> ${esc(E.CAT[c].name)}</span><span class="chip ${cov[c].level}">${base[c].level !== cov[c].level ? LVL[base[c].level] + " → " : ""}${LVL[cov[c].level]}</span><span class="dr">${esc(dr.text)}</span>
        <span class="meta">Add to ${esc(E.POL[dr.policy].name)} · owner ${esc(owner)}${!d ? "" : done ? ` · approved by ${esc(pName(d.approver))}` : ` · proposed by ${esc(pName(d.by))}${PERSONAS.some((p) => PERSON[p.id] === owner) ? "" : " · waiting for " + esc(owner)}`}<span class="spacer"></span><span class="acts">${!d ? `<button class="btn sm" data-prop="${c}">Propose</button>` : !done ? `<button class="btn sm primary" data-appr="${c}">Approve</button>` : ""}</span></span><span class="msg" id="gm-${c}"></span></li>`; }).join("");
    const c0 = E.counts(base), c1 = E.counts(cov), fn = E.byFunction(cov);
    $("pub").innerHTML = `<div class="card-h">Coverage report</div><div class="pubb"><div class="bars">${D.functions.map((f) => { const cs = D.categories.filter((c) => c.id.startsWith(f.id)), fu = cs.filter((c) => cov[c.id].level === "full").length, pa = cs.filter((c) => cov[c.id].level === "partial").length;
      return `<div class="b"><span>${esc(f.name)}</span><span class="tr"><i class="f" style="width:${(fu / cs.length) * 100}%"></i><i class="p" style="width:${(pa / cs.length) * 100}%"></i></span><span class="v">${fu}/${cs.length}</span></div>`; }).join("")}</div>
      <p>Full coverage: <b>${c1.full} of 22</b>${c1.full !== c0.full || c1.none !== c0.none ? ` (was ${c0.full}; gaps ${c0.none} → ${c1.none})` : ""}. Recover: ${fn.RC.full} of 2 full.</p>
      <p class="note">${openLows() ? pl(openLows(), "weak suggestion is", "weak suggestions are") + " still unreviewed." : "All weak suggestions reviewed."} ${E.stale.length} policies are past their two-year review.</p>
      ${S.published ? `<span class="state ok">Published by ${esc(pName(S.published.who))} at ${S.published.at}</span>` : `<button class="btn primary" id="pubBtn" style="align-self:flex-start">Publish report</button>`}<span class="msg" id="pubMsg"></span></div>`;
  }
  function propose(c) { const why = E.canPropose(S.persona); if (why) { $("gm-" + c).textContent = why; toast(why); log("Blocked: propose language for " + c + ". " + why, "block"); return; } S.drafts[c] = Object.assign({ state: "proposed", by: S.persona }, DRAFTS[c]); log("Proposed new " + E.POL[DRAFTS[c].policy].name + " language for " + c, "req"); renderView(); }
  function approveDraft(c) { const d = S.drafts[c], why = E.canApproveDraft(d, S.persona); if (why) { $("gm-" + c).textContent = why; toast(why); log("Blocked: approve language for " + c + ". " + why, "block"); return; } d.state = "approved"; d.approver = S.persona; log("Approved new language in " + E.POL[d.policy].name + " for " + c, "approve"); toast(c + ": " + LVL[COV()[c].level].toLowerCase() + " coverage now"); renderView(); }
  function publish() { const why = E.canPublish(S, S.persona); if (why) { $("pubMsg").textContent = why; toast(why); log("Blocked: publish report. " + why, "block"); return; } S.published = { who: S.persona, at: now() }; log("Published the coverage report: " + E.counts(COV()).full + " of 22 fully covered", "approve"); toast("Report published"); renderView(); }

  // ------------------------------------------------------------------ shared
  function openSheet(id) { document.querySelectorAll(".sheet.open").forEach((s) => s.classList.remove("open")); $(id).classList.add("open"); $(id).setAttribute("aria-hidden", "false"); }
  function openDialog(title, html) { $("dlgTitle").textContent = title; $("dlgBody").innerHTML = html; $("dlgWrap").classList.add("open"); $("dlgWrap").setAttribute("aria-hidden", "false"); }
  function closeAll() { document.querySelectorAll(".sheet.open").forEach((s) => { s.classList.remove("open"); s.setAttribute("aria-hidden", "true"); }); $("dlgWrap").classList.remove("open"); $("dlgWrap").setAttribute("aria-hidden", "true"); hideTip(); }
  function renderLog() { $("logCount").textContent = S.log.length; $("logList").innerHTML = S.log.map((l) => `<li class="${l.kind}"><div class="w">${l.t} · ${esc(l.who)}</div>${esc(l.what)}</li>`).join("") || '<li class="muted">Nothing yet.</li>'; }
  function renderChecks() { const r = E.checks(), ok = r.filter((c) => c.ok).length; $("checkCount").textContent = ok + "/" + r.length; $("checkCount").classList.toggle("bad", ok !== r.length); $("checksSub").textContent = ok + " of " + r.length + " pass"; $("checksList").innerHTML = r.map((c) => `<div class="ck"><span class="id">${c.id}</span><span class="nm">${esc(c.name)}</span><span class="res">${c.ok ? '<span class="pass">Pass</span>' : '<span class="fail">Fail</span>'}</span><span class="ex">Expected: ${esc(c.expect)}</span><span class="gt">Got: ${esc(c.got)}</span></div>`).join(""); return r; }
  const tip = $("tip");
  function showTipFor(el) { const t = el.getAttribute("data-tip"); if (!t) return; tip.textContent = t; tip.classList.add("show"); const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight; const x = Math.min(innerWidth - w - 8, Math.max(8, r.left + r.width / 2 - w / 2)); let y = r.bottom + 8; if (y + h > innerHeight - 40) y = r.top - h - 8; tip.style.left = x + "px"; tip.style.top = Math.max(8, y) + "px"; }
  function hideTip() { tip.classList.remove("show"); }
  const VIEWS = ["cov", "pol", "gaps"];
  function setView(v) { S.view = v; document.querySelectorAll(".tab").forEach((t) => { const on = t.dataset.view === v; t.classList.toggle("active", on); t.setAttribute("aria-selected", on); }); document.querySelectorAll(".view").forEach((s) => s.classList.toggle("active", s.id === "view-" + v)); hideTip(); renderView(); }
  function renderView() { renderStrip(); ({ cov: renderCov, pol: renderPol, gaps: renderGaps })[S.view](); }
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
      const ct = el.closest("[data-cat]"); if (ct) { S.cat = ct.dataset.cat; renderView(); return; }
      const gv = el.closest("[data-goview]"); if (gv) { setView(gv.dataset.goview); return; }
      const po = el.closest("[data-pol]"); if (po) { S.pol = po.dataset.pol; renderView(); return; }
      const dc = el.closest("[data-dec]"); if (dc) { decide(dc.dataset.dec, dc.dataset.ok === "1"); return; }
      if (el.closest("#signBtn")) { signOff(); return; }
      const pr = el.closest("[data-prop]"); if (pr) { propose(pr.dataset.prop); return; }
      const ap = el.closest("[data-appr]"); if (ap) { approveDraft(ap.dataset.appr); return; }
      if (el.closest("#pubBtn")) { publish(); return; }
    });
    document.addEventListener("keydown", (e) => {
      const el = e.target;
      if (e.key === "Escape") { closeAll(); return; }
      if ((e.key === "Enter" || e.key === " ") && el.matches && el.matches("[data-pol]")) { e.preventDefault(); el.click(); return; }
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
  function reset() { const p = S.persona; S = fresh(); S.persona = p; $("persona").value = p; closeAll(); renderLog(); setView("cov"); log("Reset: reviews, sign-offs, new language, and the report cleared"); toast("Reset"); }

  bind(); renderLog();
  const rc0 = renderChecks();
  setView("cov");
  log(`Opened Crosswalk; ${rc0.filter((x) => x.ok).length} of ${rc0.length} checks pass`);
  window.OC07App = { state: () => S, setView, cat: (c) => { S.cat = c; renderView(); }, pol: (p) => { S.pol = p; setView("pol"); }, why, decide, signOff, propose, approveDraft, publish, persona: (p) => { S.persona = p; $("persona").value = p; renderView(); }, reset };
})();
