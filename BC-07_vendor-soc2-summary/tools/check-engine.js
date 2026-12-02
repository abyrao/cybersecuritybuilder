// Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
// Confirms js/engine.js reproduces data/expected.json from the Python reference model.
// Usage: node tools/check-engine.js   (exit code 1 on any mismatch)
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, "data", f), "utf8"));
const { build } = require(path.join(dir, "js", "engine.js"));
const E = build(read("vendors.json"), read("reports.json"), read("controls.json"));
const X = read("expected.json");
let n = 0, bad = 0;
const eq = (label, got, exp) => { n++; if (JSON.stringify(got) !== JSON.stringify(exp)) { bad++; console.log("MISMATCH", label, "\n  got", JSON.stringify(got), "\n  exp", JSON.stringify(exp)); } };
const P = E.portfolio();
["vendors", "total_spend", "tiers", "coverage", "next90", "gaps", "gap_spend", "recs"].forEach((k) => eq(k, P[k], X[k]));
Object.keys(X.matrix).forEach((t) => Object.keys(X.matrix[t]).forEach((c) => eq("matrix " + t + "/" + c, P.matrix[t][c], X.matrix[t][c])));
Object.entries(X.reviews).forEach(([rid, x]) => {
  const g = E.REV[rid];
  eq(rid + " recommendation", g.recommendation, x.recommendation); eq(rid + " days", g.days, x.days); eq(rid + " urgent", g.urgent, x.urgent); eq(rid + " tier", g.tier, x.tier);
  eq(rid + " kinds", g.findings.map((f) => f.kind), x.kinds); eq(rid + " sevs", g.findings.map((f) => f.sev), x.sevs);
  eq(rid + " cuec", g.cuec_in_place + "/" + g.cuec_total, x.cuec); eq(rid + " clauses", g.clauses, x.clauses); eq(rid + " actions", g.actions, x.actions); eq(rid + " gap", g.gap_days, x.gap_days);
});
const K = E.checks(); K.forEach((c) => { if (!c.ok) { bad++; console.log("CHECK FAILED", c.id, c.name, c.got); } });
console.log((n - bad + K.filter((c) => !c.ok).length) + " of " + n + " comparisons match the Python reference model; " + K.filter((c) => c.ok).length + " of " + K.length + " known-answer checks pass");
process.exit(bad ? 1 : 0);
