// Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
// Confirms js/engine.js reproduces data/expected.json from the Python reference model, and runs K1-K11.
// Usage: node tools/check-engine.js   (exit code 1 on any mismatch)
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, "data", f), "utf8"));
const E = require(path.join(dir, "js", "engine.js")).build(read("assets.json"));
const X = read("expected.json");
let n = 0, bad = 0;
const eq = (label, got, exp) => { n++; if (JSON.stringify(got) !== JSON.stringify(exp)) { bad++; console.log("MISMATCH", label, "\n  got", JSON.stringify(got), "\n  exp", JSON.stringify(exp)); } };
Object.entries(X.results).forEach(([id, x]) => {
  const g = E.reconcile(id);
  eq(id + " hostname", g.hostname, x.hostname); eq(id + " conflicts", g.conflicts, x.conflicts);
  eq(id + " manual_minutes", g.manual_minutes, x.manual_minutes); eq(id + " sources", g.sources, x.sources);
  eq(id + " call", g.call.map((c) => c.name), x.call);
  g.fields.forEach((f) => { eq(id + " " + f.field + " value", f.value, x.values[f.field]); eq(id + " " + f.field + " confidence", f.confidence, x.confidence[f.field]); });
});
Object.entries(X.lookups).forEach(([q, ids]) => eq("lookup '" + q + "'", E.lookup(q), ids));
const K = E.checks(); K.forEach((c) => { if (!c.ok) { bad++; console.log("CHECK FAILED", c.id, c.name, c.got); } });
console.log((n - (bad - K.filter((c) => !c.ok).length)) + " of " + n + " comparisons match the Python reference model; " + K.filter((c) => c.ok).length + " of " + K.length + " known-answer checks pass");
process.exit(bad ? 1 : 0);
