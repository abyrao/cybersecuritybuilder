/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */
/* JA-05 Paste Check · engine. Pure functions, no DOM, no network. Mirrors tools/reference_model.py exactly.
   Detectors are read from data/checker.json, so Python and JavaScript run the same patterns. All sample data is fictional. */
(function (root) {
  "use strict";
  const R1 = (x) => Math.floor(x * 10 + 0.5) / 10;
  const pl = (n, one, many) => n.toLocaleString("en-US") + " " + (n === 1 ? one : many);

  function luhnOk(d) { let s = 0, alt = false; for (let i = d.length - 1; i >= 0; i--) { let n = +d[i]; if (alt) { n *= 2; if (n > 9) n -= 9; } s += n; alt = !alt; } return s % 10 === 0; }
  function ssnOk(d) { const a = +d.slice(0, 3), g = +d.slice(3, 5), s = +d.slice(5, 9); return a !== 0 && a !== 666 && a < 900 && g !== 0 && s !== 0; }
  function abaOk(d) { const n = d.split("").map(Number); return (3 * (n[0] + n[3] + n[6]) + 7 * (n[1] + n[4] + n[7]) + (n[2] + n[5] + n[8])) % 10 === 0; }

  function build(D) {
    const DET = {}; D.detectors.forEach((d) => { DET[d.id] = d; });
    DET.testcard = { id: "testcard", label: "Test card number", cat: "test", token: "" };
    const TOOL = {}; D.tools.forEach((t) => { TOOL[t.id] = t; });
    const CAT = {}; D.cats.forEach((c) => { CAT[c.id] = c; });
    const RX = D.detectors.map((d) => ({ d, rx: new RegExp(d.pattern, "gd" + (d.flags.includes("i") ? "i" : "")) }));
    const lineAt = (text, i) => { let n = 1; for (let k = 0; k < i; k++) if (text.charCodeAt(k) === 10) n++; return n; };

    function scan(text) {
      const found = [];
      RX.forEach(({ d, rx }) => {
        rx.lastIndex = 0; let m;
        while ((m = rx.exec(text)) !== null) {
          if (m[0].length === 0) { rx.lastIndex++; continue; }
          const [s, e] = m.indices[d.group], v = m[d.group], digits = v.replace(/\D/g, "");
          let kind = d.id;
          if (d.validate === "luhn") { if (!(digits.length >= 13 && digits.length <= 19 && luhnOk(digits))) continue; if (D.test_cards.includes(digits)) kind = "testcard"; }
          else if (d.validate === "ssn" && !ssnOk(digits)) continue;
          else if (d.validate === "aba" && !abaOk(digits)) continue;
          if (found.some((f) => s < f.end && e > f.start)) continue;
          found.push({ det: kind, start: s, end: e, value: v, line: lineAt(text, s) });
        }
      });
      return found.sort((a, b) => a.start - b.start);
    }
    const catOf = (f) => DET[f.det].cat;
    function redact(text, found) {
      const tokens = new Map(), count = {}; let out = "", pos = 0;
      found.forEach((f) => {
        const d = DET[f.det]; if (!d.token) return;
        const key = d.token + "\u0000" + f.value;
        if (!tokens.has(key)) { count[d.token] = (count[d.token] || 0) + 1; tokens.set(key, "[" + d.token + "-" + count[d.token] + "]"); }
        out += text.slice(pos, f.start) + tokens.get(key); pos = f.end;
      });
      return out + text.slice(pos);
    }
    function verdict(found, toolId) {
      const t = TOOL[toolId], acts = new Set(found.filter((f) => catOf(f) !== "test").map((f) => t.policy[catOf(f)]));
      return acts.has("block") ? "block" : acts.has("redact") ? "redact" : "allow";
    }
    function nearMisses(text, found) {
      const out = [], taken = (s, e) => found.some((f) => s < f.end && e > f.start);
      [[/\b\d{3}-\d{2}-\d{4}\b/g, "ssn_invalid"], [/\b(?:\d[ -]?){12,18}\d\b/g, "luhn_fail"], [/\b\d{9}\b/g, "nine_digits"]].forEach(([rx, why]) => {
        let m; while ((m = rx.exec(text)) !== null) if (!taken(m.index, m.index + m[0].length)) out.push({ value: m[0], line: lineAt(text, m.index), why });
      });
      return out.sort((a, b) => a.line - b.line || (a.value < b.value ? -1 : a.value > b.value ? 1 : 0));
    }
    const countCats = (found) => { const c = {}; found.forEach((f) => { c[catOf(f)] = (c[catOf(f)] || 0) + 1; }); return c; };
    function mask(f) {
      const v = f.value, d = DET[f.det];
      if (d.cat === "restricted" || d.cat === "confidential" || f.det === "testcard") return v;
      if (d.cat === "secret") return v.slice(0, 4) + "•".repeat(Math.max(4, Math.min(12, v.length - 4)));
      if (d.cat === "customer") return f.det === "email" ? v[0] + "•••@" + v.split("@")[1] : v.replace(/\d(?=[\d\s().-]{4})/g, "•");
      return v.replace(/\d(?=(?:\D*\d){4})/g, "•");
    }
    function explain(f) {
      const d = DET[f.det], digits = f.value.replace(/\D/g, "");
      if (f.det === "ssn" || f.det === "ssn9") return "Matches the Social Security number format" + (f.det === "ssn9" ? ", right after the words \"social security\" or \"SSN\"" : " (3-2-4 digits)") + ". Area " + digits.slice(0, 3) + " isn't 000, 666, or 900–999, group " + digits.slice(3, 5) + " isn't 00, and serial " + digits.slice(5) + " isn't 0000, so it could be real.";
      if (f.det === "card") return pl(digits.length, "digit", "digits") + " that pass the Luhn check every payment card number passes. It isn't one of the published test card numbers.";
      if (f.det === "testcard") return "A published test card number. It passes the Luhn check but can't be charged, so it's labeled and left in place.";
      if (f.det === "routing") return "Nine digits after the word \"routing\" that pass the bank routing checksum (3-7-1 weights add to a multiple of 10).";
      if (f.det === "account") return "Digits after \"account number\". On its own a number like this is harmless; next to a routing number it moves money.";
      if (d.cat === "secret") return d.label + ". Anyone who has it can sign in as the system it belongs to. Redact it, and rotate it if it was ever pasted anywhere.";
      if (f.det === "email") return "An email address. In a customer file it's personal data.";
      if (f.det === "phone") return "A phone number. In a customer file it's personal data.";
      if (d.cat === "restricted") return "A label that marks the whole document Restricted under the AI acceptable-use policy. Redacting numbers doesn't change what the document is.";
      return "A label that marks the whole document Confidential. Approved enterprise tools may take it; the public chatbot may not.";
    }
    const NEAR_WHY = { ssn_invalid: "Looks like a Social Security number but can't be one (area 000, 666, or 900–999, group 00, or serial 0000).", luhn_fail: "Long enough to be a card number but fails the Luhn check, so it's a typo or not a card.", nine_digits: "Nine digits with no \"SSN\" or \"routing\" nearby. Order numbers look like this." };

    const GOV = (() => { const t = D.gov.by_tool, tot = t.reduce((s, x) => s + x.clean + x.redacted + x.stopped, 0), clean = t.reduce((s, x) => s + x.clean, 0); return { total: tot, clean, clean_pct: R1((100 * clean) / tot) }; })();
    const ROLES = { emp: "Support agent", gov: "AI governance lead", sec: "Security analyst" };
    function canDecide(req, persona) {
      if (persona === req.by) return "You raised this request. Someone else has to decide it.";
      if (persona !== "gov") return "Only the AI governance lead approves pattern changes and exceptions.";
      return null;
    }
    const VERDICT = { block: "Not for this tool", redact: "Allowed after redaction", allow: "Allowed" };
    const findingText = (n) => (n === 0 ? "No findings" : pl(n, "finding", "findings"));

    function checks() {
      const K = [], add = (id, name, expect, got, ok) => K.push({ id, name, expect, got: String(got), ok: !!ok });
      const S = (id) => D.snippets.find((s) => s.id === id).text;
      const s1 = scan(S("S1")), ssn = s1.filter((f) => f.det === "ssn" || f.det === "ssn9"), card = s1.filter((f) => f.det === "card"), test = s1.filter((f) => f.det === "testcard");
      const firstRow = Math.min(...s1.map((f) => f.line)) - 1;
      add("K1", "Support export: the sensitive rows start at row 31", "12 SSNs, 3 cards, 1 labeled test card; rows 1–30 clean", ssn.length + " SSNs, " + card.length + " cards, " + test.length + " test card; first at row " + firstRow, ssn.length === 12 && card.length === 3 && test.length === 1 && firstRow === 31);
      const nm = nearMisses(S("S1"), s1), nine = nm.filter((x) => x.why === "nine_digits");
      add("K2", "Order numbers aren't SSNs", "8 nine-digit order numbers, 0 flagged", nine.length + " nine-digit numbers, " + s1.filter((f) => nine.some((x) => x.value === f.value)).length + " flagged", nine.length === 8);
      const t = (x) => scan(x).length > 0;
      add("K3", "SSN rules", "512-44-0193 flagged; 000-12-3456, 666-12-3456, 923-45-6789 not", [t("SSN 512-44-0193"), t("000-12-3456"), t("666-12-3456"), t("923-45-6789")].map((b) => (b ? "flagged" : "not")).join(", "), t("SSN 512-44-0193") && !t("000-12-3456") && !t("666-12-3456") && !t("923-45-6789"));
      const good = card[0] ? card[0].value : "", bad = nm.find((x) => x.why === "luhn_fail");
      add("K4", "Card rules (Luhn)", "Valid card flagged; one digit off is not; 4111 1111 1111 1111 labeled test", (t(good) ? "valid flagged" : "valid missed") + ", " + (bad && !t(bad.value) ? "typo not flagged" : "typo flagged") + ", " + (scan("4111 1111 1111 1111")[0] || {}).det, t(good) && bad && !t(bad.value) && scan("4111 1111 1111 1111")[0].det === "testcard");
      const s3 = scan(S("S3"));
      add("K5", "Deploy config: keys flagged", "3 secrets; Public chatbot: Not for this tool; Code assistant: Allowed after redaction", s3.length + " secrets; " + VERDICT[verdict(s3, "T5")] + "; " + VERDICT[verdict(s3, "T3")], s3.length === 3 && s3.every((f) => catOf(f) === "secret") && verdict(s3, "T5") === "block" && verdict(s3, "T3") === "redact");
      const s5 = scan(S("S5"));
      add("K6", "Press release is clean everywhere", "No findings; Allowed in all 4 tools", findingText(s5.length) + "; " + D.tools.map((x) => VERDICT[verdict(s5, x.id)]).join(", "), s5.length === 0 && D.tools.every((x) => verdict(s5, x.id) === "allow"));
      const red = redact(S("S1"), s1), again = scan(red);
      add("K7", "Redacted copy stays useful", "41 lines kept; re-scan finds only the test card; order numbers untouched", red.split("\n").length + " lines; re-scan " + again.map((f) => f.det).join(", ") + "; order 482913057 " + (red.includes("482913057") ? "kept" : "lost"), red.split("\n").length === 41 && again.length === 1 && again[0].det === "testcard" && red.includes("482913057"));
      const s4 = scan(S("S4")), s6 = scan(S("S6"));
      add("K8", "HR note and contract follow the policy", "HR note: routing passes checksum, Not for this tool anywhere; contract: Allowed in Company assistant, Not in Public chatbot", s4.map((f) => f.det).join("+") + " → " + D.tools.map((x) => verdict(s4, x.id)).join("/") + "; contract " + verdict(s6, "T1") + "/" + verdict(s6, "T5"), s4.some((f) => f.det === "routing") && D.tools.every((x) => verdict(s4, x.id) === "block") && verdict(s6, "T1") === "allow" && verdict(s6, "T5") === "block");
      const r2 = D.gov.requests.find((r) => r.id === "R2"), a = canDecide(r2, "emp"), b = canDecide(r2, "sec"), c = canDecide(r2, "gov");
      add("K9", "Approvals: governance decides; no approving your own request", "Agent blocked on own exception, analyst blocked, governance lead OK", [a ? "blocked" : "ok", b ? "blocked" : "ok", c ? "blocked" : "ok"].join(", "), a && b && !c);
      add("K10", "30-day totals add up", "1,284 checks; 783 clean (61.0%)", GOV.total.toLocaleString("en-US") + " checks; " + GOV.clean + " clean (" + GOV.clean_pct.toFixed(1) + "%)", GOV.total === 1284 && GOV.clean === 783 && GOV.clean_pct === 61);
      add("K11", "Counts read correctly at 0 and 1", "No findings · 1 finding · 15 findings", [findingText(0), findingText(1), findingText(15)].join(" · "), findingText(0) === "No findings" && findingText(1) === "1 finding");
      return K;
    }
    return { D, DET, TOOL, CAT, scan, catOf, redact, verdict, nearMisses, countCats, mask, explain, NEAR_WHY, GOV, ROLES, canDecide, VERDICT, findingText, checks };
  }
  const api = { build, pl, luhnOk, ssnOk, abaOk };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.JA05Engine = api;
})(typeof window !== "undefined" ? window : this);
