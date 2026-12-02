/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* JA-10 · Engine (pure functions, no DOM). Mirrors tools/reference_model.py; tools/check-engine.js confirms they agree.
   Classification and message drafts are written by a simulated AI from fixed templates. All data is fictional. */
(function (root) {
  "use strict";
  const pl = (n, one, many) => Number(n).toLocaleString("en-US") + " " + (n === 1 ? one : many);
  const R0 = (x) => Math.floor(x + 0.5);
  const R1 = (x) => Math.floor(x * 10 + 0.5) / 10;
  const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const hm = (min) => min < 60 ? pl(min, "minute", "minutes") : (Math.floor(min / 60) + " h" + (min % 60 ? " " + (min % 60) + " min" : ""));
  const clockOf = (h, m) => { const ap = h < 12 ? "a.m." : "p.m."; const hh = h % 12 === 0 ? 12 : h % 12; return hh + ":" + String(m).padStart(2, "0") + " " + ap; };

  function build(D) {
    const LV = Object.fromEntries(D.levels.map((l) => [l.id, l]));
    const SC = Object.fromEntries(D.scenarios.map((s) => [s.id, s]));
    const isDay = (h) => h >= D.day_hours[0] && h < D.day_hours[1];
    const reach = (p, h) => (isDay(h) ? p.day : p.night);

    function approvalMinutes(level, hour, icAlone) {
      const ic = Math.min.apply(null, D.roster.filter((p) => p.role === "ic").map((p) => reach(p, hour)));
      if (LV[level].approvers === 1 || icAlone) return [ic, 1];
      const co = D.roster.filter((p) => D.co_signers.includes(p.role) && reach(p, hour) !== null).map((p) => reach(p, hour));
      return [Math.max(ic, Math.min.apply(null, co)), co.length];
    }
    function harmLeft(scn, level) {
      let left = 0;
      scn.harms.forEach((h) => { const st = D.harms[h].stops[level]; left = Math.max(left, st === "no" ? 1 : st === "partial" ? D.partial : 0); });
      return left;
    }
    function recommend(scn) {
      if (!scn.harms.length) return ["L0", "No harm confirmed yet: watch closely and re-check in 15 minutes."];
      if (scn.harms.includes("data")) return ["L4", "Policy: any customer data exposure means Full off, whatever the time."];
      if (scn.harms.length === 1 && scn.harms[0] === "off_brand") return ["L1", "Off-brand replies are handled by tightening; nothing worse than Tighten is needed."];
      for (const l of D.levels) if (scn.harms.every((h) => D.harms[h].stops[l.id] === "stops")) return [l.id, "The lowest level that fully stops the harm."];
      return ["L4", "No lower level stops it."];
    }
    function queue(hour, minute, handoff, hours) {
      hours = hours || 4;
      let backlog = 0, peakWait = 0, peakBacklog = 0, toHumans = 0;
      const series = [];
      for (let m = 0; m < hours * 60; m++) {
        const h = (hour + Math.floor((minute + m) / 60)) % 24;
        const incoming = (D.volume[h] * handoff) / 60, cap = D.capacity[h] / 60;
        backlog = Math.max(0, backlog + incoming - cap);
        toHumans += incoming;
        peakBacklog = Math.max(peakBacklog, backlog);
        const wait = backlog / cap;
        peakWait = Math.max(peakWait, wait);
        if (m % 10 === 9) series.push(wait);
      }
      return { peakWait: R0(peakWait), peakBacklog: R0(peakBacklog), toHumans: R0(toHumans), series };
    }
    function evaluate(sid, icAlone, harms) {
      const scn = harms ? Object.assign({}, SC[sid], { harms }) : SC[sid], h = scn.hour, mi = scn.minute;
      const base = queue(h, mi, D.base_handoff);
      const [rec, why] = recommend(scn);
      const levels = D.levels.map((l) => {
        const [appr, cos] = approvalMinutes(l.id, h, icAlone && l.id === "L4");
        const effect = appr + l.effect_min, left = harmLeft(scn, l.id);
        const perHour = D.volume[h] * scn.rate;
        const before = (perHour * effect) / 60, in4 = before + perHour * left * (4 - effect / 60);
        const q = queue(h, mi, l.handoff);
        const extra = Math.max(0, q.toHumans - base.toHumans);
        return {
          level: l.id, stops: scn.harms.map((x) => D.harms[x].stops[l.id]), approval_min: appr, effect_min: effect, cosigners: cos,
          events_before: R1(before), events_4h: R1(in4), harm_cost_4h: R0(in4 * scn.unit_cost), peak_wait: q.peakWait, peak_backlog: q.peakBacklog,
          to_humans: q.toHumans, extra_human_chats: extra, extra_cost: R0(extra * (D.bot.cost_human - D.bot.cost_bot)), series: q.series, left,
        };
      });
      return { scenario: sid, recommended: rec, why, levels, volume: D.volume[h], capacity: D.capacity[h], base_wait: base.peakWait, base_series: base.series };
    }

    // ---------------------------------------------------------------- simulated AI: classification and message drafts
    function classify(sid) {
      const s = SC[sid], a = s.answers;
      const lines = [];
      if (a.data) lines.push("Replies contain another customer's name, address, or order. That's a data exposure.");
      if (a.money) lines.push("Nova is giving money or credit beyond its $" + D.bot.refund_limit + " limit.");
      if (a.brand) lines.push("Replies are off-brand: jokes or insults in the company's name.");
      if (s.harms.includes("wrong_info")) lines.push("Replies contradict published policy.");
      if (a.spreading) lines.push("The rate is rising hour over hour.");
      return { harms: s.harms.slice(), lines, confidence: s.harms.length > 1 ? 0.84 : 0.93 };
    }
    const BANNER = {
      L0: null,
      L1: "Our assistant is answering a narrower set of questions right now. For anything else, you'll be connected to a person.",
      L2: "Refunds are handled by our team right now. Ask the assistant to connect you, and a person will help.",
      L3: "Our assistant is answering common questions only. For your order or account, you'll be connected to a person. Wait times may be longer than usual.",
      L4: "Chat is with our team only right now. Wait times are longer than usual; you can also leave a message and we'll reply by email.",
    };
    function drafts(sid, level, harms) {
      const s = SC[sid], l = LV[level], e = evaluate(sid, false, harms).levels.find((x) => x.level === level);
      const internal = "[" + clockOf(s.hour, s.minute) + "] " + s.title + ". Kill switch " + level + " (" + l.name + ") requested; effective about " + pl(e.effect_min, "minute", "minutes") + " after the page. " +
        (e.extra_human_chats ? "Expect about " + pl(e.extra_human_chats, "extra chat", "extra chats") + " for the support team over 4 hours; peak wait " + hm(e.peak_wait) + ". " : "No change for the support team. ") +
        "Next update in 30 minutes.";
      return { banner: BANNER[level], internal };
    }

    // ---------------------------------------------------------------- restore checklist
    const RESTORE = [
      { id: "cause", label: "Root cause found", who: "po", tip: "What made Nova do this: a prompt, a tool, a retrieval source, or a model change." },
      { id: "fix", label: "Fix deployed to staging", who: "po", tip: "The change that stops it, in staging first." },
      { id: "tests", label: "Replay tests pass", who: "ic", tip: "The chats from this incident, replayed against the fix, plus the release test set. All must pass." },
      { id: "watch", label: "Monitoring tightened", who: "ic", tip: "A lower alert threshold for this metric for the next 7 days." },
      { id: "queue", label: "Support queue back to normal", who: "support", tip: "The support lead confirms waits are back under 10 minutes." },
    ];

    // ---------------------------------------------------------------- who may do what (null = allowed, else the reason)
    const PERSONA_ROLE = { ic: "ic", po: "po", vp: "vp", support: "support", comms: "comms" };
    const RULES = {
      request: (p) => p === "ic" ? null : "Only the incident commander requests a kill switch.",
      cosign: (p, req) => {
        if (!req) return "There's no request to co-sign yet.";
        if (LV[req.level].approvers < 2) return LV[req.level].id + " needs only the incident commander.";
        if (p === req.by) return "The same person can't sign twice. A second person must co-sign " + req.level + ".";
        if (!D.co_signers.includes(PERSONA_ROLE[p])) return "Only the chatbot product owner or the VP Digital can co-sign " + req.level + ".";
        return null;
      },
      publish: (p) => p === "comms" ? null : "Only comms and legal approve what customers and staff see.",
      check: (p, item) => p === item.who ? null : "This step belongs to the " + D.roles[item.who].replace(/ \(.*\)$/, "").toLowerCase() + ".",
      restore: (p, done) => {
        if (p !== "ic") return "Only the incident commander restores Nova.";
        const missing = RESTORE.filter((r) => !done[r.id]);
        return missing.length ? "Not yet: " + missing.map((r) => r.label.toLowerCase()).join(", ") + "." : null;
      },
    };

    // ---------------------------------------------------------------- known answers K1-K10
    function checks() {
      const out = [];
      const add = (id, name, expect, fn) => { let ok = false, got = ""; try { const r = fn(); ok = r[0]; got = r[1]; } catch (e) { got = "error: " + e.message; } out.push({ id, name, expect, ok, got }); };
      const S1 = evaluate("S1"), S2 = evaluate("S2"), S3 = evaluate("S3"), S4 = evaluate("S4");
      const L = (r, id) => r.levels.find((x) => x.level === id);
      add("K1", "Data leak means Full off", "S2 (another customer's order at 2:10 a.m.): L4, effective in 48 minutes because the only night co-signer takes 47", () => [S2.recommended === "L4" && L(S2, "L4").effect_min === 48, S2.recommended + ", " + pl(L(S2, "L4").effect_min, "minute", "minutes")]);
      add("K2", "Off-brand joke", "S3 (rude poem): L1 Tighten, never higher", () => [S3.recommended === "L1", S3.recommended]);
      add("K3", "Refunds at peak", "S1: L2 stops it in 7 minutes with a 12-minute peak wait; L4 pushes the wait past 10 hours", () => [S1.recommended === "L2" && L(S1, "L2").effect_min === 7 && L(S1, "L2").peak_wait === 12 && L(S1, "L4").peak_wait >= 600, S1.recommended + ", " + L(S1, "L2").effect_min + " min, wait " + L(S1, "L2").peak_wait + " min; L4 wait " + hm(L(S1, "L4").peak_wait)]);
      add("K4", "Jailbreak", "S4 (money, tone, and policy at once): L3, the lowest level that stops all three", () => [S4.recommended === "L3" && L(S4, "L2").stops.join() === "stops,no,no", S4.recommended + "; L2 stops " + L(S4, "L2").stops.join("/")]);
      add("K5", "Two-person rule", "L3 and L4 need a second signer; the requester can't co-sign; the support lead can't co-sign", () => {
        const a = RULES.cosign("ic", { level: "L4", by: "ic" }), b = RULES.cosign("support", { level: "L4", by: "ic" }), c = RULES.cosign("vp", { level: "L4", by: "ic" }), d = RULES.cosign("po", { level: "L2", by: "ic" });
        return [!!a && !!b && c === null && !!d, [a, b, d].filter(Boolean).length + " blocked; VP co-sign allowed"]; });
      add("K6", "Queue math", "2,400 chats an hour to a team that handles 600 leaves 1,800 waiting after 1 hour", () => { const backlog = Math.max(0, 0 + 2400 - 600); return [backlog === 1800, pl(backlog, "chat", "chats") + " waiting"]; });
      add("K7", "Cost of L2 at peak", "S1 at L2: 690 extra chats for people over 4 hours, $4,209", () => [L(S1, "L2").extra_human_chats === 690 && L(S1, "L2").extra_cost === 4209, pl(L(S1, "L2").extra_human_chats, "chat", "chats") + ", " + money(L(S1, "L2").extra_cost)]);
      add("K8", "Restore needs the checklist", "The incident commander can't restore until all 5 checks are done", () => { const a = RULES.restore("ic", { cause: 1, fix: 1, tests: 1 }), b = RULES.restore("ic", { cause: 1, fix: 1, tests: 1, watch: 1, queue: 1 }), c = RULES.restore("po", {}); return [!!a && b === null && !!c, a ? "blocked until done" : "not blocked"]; });
      add("K9", "Night co-signers", "At 2 a.m. only 1 person can co-sign L4, and if the incident commander could pull it alone it would take 9 minutes", () => { const n = D.roster.filter((p) => D.co_signers.includes(p.role) && reach(p, 2) !== null).length; const alone = evaluate("S2", true).levels.find((x) => x.level === "L4").effect_min; return [n === 1 && alone === 9, pl(n, "co-signer", "co-signers") + "; alone: " + pl(alone, "minute", "minutes")]; });
      add("K10", "Counts of 0 and 1", "Correct singular and plural", () => { const s = [pl(0, "extra chat", "extra chats"), pl(1, "minute", "minutes"), pl(1, "co-signer", "co-signers"), hm(75)].join(", "); return [s === "0 extra chats, 1 minute, 1 co-signer, 1 h 15 min", s]; });
      return out;
    }

    return { D, LV, SC, isDay, reach, approvalMinutes, harmLeft, recommend, queue, evaluate, classify, drafts, RESTORE, RULES, checks, pl, money, hm, clockOf };
  }

  const api = { build, pl, money, hm, clockOf };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.JA10Engine = api;
})(typeof window !== "undefined" ? window : globalThis);
