// Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
// Confirms js/engine.js reproduces data/expected.json from the Python reference model, and runs K1-K11.
// Usage: node tools/check-engine.js   (exit code 1 on any mismatch)
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, "data", f), "utf8"));
const D = read("checker.json"), E = require(path.join(dir, "js", "engine.js")).build(D), X = read("expected.json");
let n = 0, bad = 0;
const eq = (label, got, exp) => { n++; if (JSON.stringify(got) !== JSON.stringify(exp)) { bad++; console.log("MISMATCH", label, "\n  got", JSON.stringify(got).slice(0, 400), "\n  exp", JSON.stringify(exp).slice(0, 400)); } };
D.snippets.forEach((s) => {
  const x = X.snippets[s.id], f = E.scan(s.text), red = E.redact(s.text, f), f2 = E.scan(red);
  eq(s.id + " lines", s.text.split("\n").length, x.lines);
  x.findings.forEach((exp, i) => eq(s.id + " finding " + i, f[i] ? [f[i].det, f[i].line, f[i].value] : null, exp));
  eq(s.id + " finding count", f.length, x.findings.length);
  eq(s.id + " cats", E.countCats(f), x.cats);
  D.tools.forEach((t) => eq(s.id + " verdict " + t.id, E.verdict(f, t.id), x.verdicts[t.id]));
  eq(s.id + " redacted text", red, x.redacted_text);
  eq(s.id + " rescan", f2.map((y) => [y.det, y.line, y.value]), x.rescan);
  eq(s.id + " near misses", E.nearMisses(s.text, f).map((y) => [y.why, y.line, y.value]), x.near);
});
Object.keys(X.gov).forEach((k) => eq("gov " + k, E.GOV[k], X.gov[k]));
const K = E.checks(); K.forEach((c) => { if (!c.ok) { bad++; console.log("CHECK FAILED", c.id, c.name, c.got); } });
console.log((n - (bad - K.filter((c) => !c.ok).length)) + " of " + n + " comparisons match the Python reference model; " + K.filter((c) => c.ok).length + " of " + K.length + " known-answer checks pass");
process.exit(bad ? 1 : 0);
