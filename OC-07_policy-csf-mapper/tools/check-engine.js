// Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
// Confirms js/engine.js reproduces data/expected.json from the Python reference model, and runs K1-K10.
// Usage: node tools/check-engine.js   (exit code 1 on any mismatch)
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, "data", f), "utf8"));
const E = require(path.join(dir, "js", "engine.js")).build(read("mapper.json")), X = read("expected.json");
let n = 0, bad = 0;
const eq = (label, got, exp) => { n++; if (JSON.stringify(got) !== JSON.stringify(exp)) { bad++; console.log("MISMATCH", label, "\n  got", JSON.stringify(got), "\n  exp", JSON.stringify(exp)); } };
Object.entries(X.base).forEach(([c, lvl]) => eq("base " + c, E.BASE[c].level, lvl));
eq("base_counts", E.counts(E.BASE), X.base_counts);
const all = {}; E.lows.forEach((k) => { all[k] = "accepted"; }); eq("all_low_accepted_counts", E.counts(E.coverage(all, [])), X.all_low_accepted_counts);
eq("low_suggestions", E.lows, X.low_suggestions); eq("orphans", E.orphans, X.orphans); eq("stale", E.stale, X.stale);
eq("by_function", E.byFunction(E.BASE), X.by_function); eq("per_policy", E.perPolicy(), X.per_policy);
Object.entries(X.months).forEach(([p, m]) => eq("months " + p, E.POL[p].months, m));
const K = E.checks(); K.forEach((c) => { if (!c.ok) { bad++; console.log("CHECK FAILED", c.id, c.name, c.got); } });
console.log((n - (bad - K.filter((c) => !c.ok).length)) + " of " + n + " comparisons match the Python reference model; " + K.filter((c) => c.ok).length + " of " + K.length + " known-answer checks pass");
process.exit(bad ? 1 : 0);
