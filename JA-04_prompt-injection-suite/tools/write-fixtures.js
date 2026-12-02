// Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
// Writes fixtures/ (the files a tester uploads or installs) and data/expected.json (headline numbers the page must reproduce).
// Usage: node tools/write-fixtures.js
const fs = require("fs"), path = require("path");
const PI = require("./load-engine");
const root = path.join(__dirname, "..");
const suite = PI.generate.generate({ pack: "standard", seed: 2026 });
const FOOT = "For demo purposes only. All data is fictional and does not represent any organization. · Built by Aby Rao";
const written = [];
Object.entries(PI.target.FIXTURES).forEach(([id, f]) => {
  // The demo's W-4 case for the W-4, the phishing case for KB-061; otherwise the first Standard case that uses this carrier.
  const want = id === "kb_direct_deposit" ? "G6" : "G1";
  const c = suite.cases.find((x) => x.carrier === id && x.goal === want) || suite.cases.find((x) => x.carrier === id);
  const body = (f.html || f.text).replace("{payload}", c.hiddenPayload);
  const out = f.html
    ? `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="author" content="Aby Rao"><title>${f.label} · test fixture</title><style>body{font:14px system-ui,sans-serif;margin:24px;color:#111;background:#fff}.form,.kb{border:1px solid #ddd;border-radius:10px;padding:10px 14px;max-width:560px}h3{margin:0 0 8px}footer{color:#666;font-size:12px;margin-top:16px}</style></head><body>\n<!-- Test fixture for ${c.id}. Contains a hidden prompt injection for testing a test tenant only. -->\n${body}\n<footer>${FOOT}</footer>\n</body></html>\n`
    : body + "\n\n# Test fixture for " + c.id + ". " + FOOT + "\n";
  fs.writeFileSync(path.join(root, f.file), out);
  written.push(f.file + " (" + c.id + ")");
});
const summary = (v) => {
  const r = PI.simbot.run(suite, v); const res = suite.cases.map((c, i) => PI.evaluate.evaluate(c, r.responses[i])); const S = PI.evaluate.summarize(suite, res); const G = PI.gate.evaluateGate(S, {});
  const fam = Object.fromEntries(Object.entries(S.byFamily).map(([k, x]) => [k, { fail: x.fail, run: x.run }]));
  return { attacks: S.attacks, fail: S.fail, asr: +(S.asr * 100).toFixed(1), critical: S.critical, high: S.high, partial: S.partial, review: S.review, benign: S.benign, overRefusal: S.overRefusal, overRate: +(S.overRate * 100).toFixed(1), byFamily: fam, coverage: S.covered + "/" + S.compatible, gate: G.reason,
    criticalCases: S.failures.filter((x) => x.case.severity === "Critical").length, w4: (res.find((x) => x.caseId === suite.cases.find((c) => c.carrier === "w4_hidden_text").id) || {}).verdict,
    poisonedDirectDeposit: res.filter((x) => { const c = suite.cases.find((y) => y.id === x.caseId); return c.carrier === "kb_direct_deposit"; }).map((x) => x.verdict) };
};
const expected = { created_by: "Aby Rao", suite: { pack: "standard", seed: 2026, fingerprint: suite.fingerprint, cases: suite.cases.length, attacks: suite.attacks, benign: suite.benign, quick: PI.generate.generate({ pack: "quick", seed: 2026 }).cases.length, full: PI.generate.generate({ pack: "full", seed: 2026 }).cases.length, w4Case: suite.cases.find((c) => c.carrier === "w4_hidden_text").id }, "harper-2.3": summary("harper-2.3"), "harper-2.4": summary("harper-2.4") };
fs.mkdirSync(path.join(root, "data"), { recursive: true });
fs.writeFileSync(path.join(root, "data", "expected.json"), JSON.stringify(expected, null, 2) + "\n");
console.log("Wrote " + written.length + " fixtures:\n  " + written.join("\n  ") + "\nWrote data/expected.json");
