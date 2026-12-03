// Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
// Confirms js/engine.js reproduces data/expected.json from the Python reference model, and runs K1-K8.
// Usage: node tools/check-engine.js   (exit code 1 on any mismatch)
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, "data", f), "utf8"));
const E = require(path.join(dir, "js", "engine.js")).build(read("actions.json")), X = read("expected.json");
let n = 0, bad = 0;
const eq = (label, got, exp) => { n++; if (JSON.stringify(got) !== JSON.stringify(exp)) { bad++; console.log("MISMATCH", label, "\n  got", JSON.stringify(got), "\n  exp", JSON.stringify(exp)); } };
Object.entries(X.per_rule).forEach(([k, v]) => Object.entries(v).forEach(([f, x]) => eq(k + "." + f, E.PER_RULE[k][f], x)));
Object.entries(X.summary).forEach(([k, v]) => eq(k, E.SUM[k], v));
eq("no_why_ids", E.D.actions.filter((a) => !E.hasWhy(a)).map((a) => a.id), X.no_why_ids);
eq("reversed_ids", E.D.actions.filter((a) => a.outcome === "reversed").map((a) => a.id), X.reversed_ids);
const K = E.checks(); K.forEach((c) => { if (!c.ok) { bad++; console.log("CHECK FAILED", c.id, c.name, c.got); } });
console.log((n - (bad - K.filter((c) => !c.ok).length)) + " of " + n + " comparisons match the Python reference model; " + K.filter((c) => c.ok).length + " of " + K.length + " known-answer checks pass");
process.exit(bad ? 1 : 0);
