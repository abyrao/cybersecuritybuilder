// Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
// Confirms js/engine.js reproduces data/expected.json from the Python reference model, and runs K1-K10.
// Usage: node tools/check-engine.js   (exit code 1 on any mismatch)
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, "data", f), "utf8"));
const E = require(path.join(dir, "js", "engine.js")).build(read("router.json")), X = read("expected.json");
let n = 0, bad = 0;
const eq = (label, got, exp) => { n++; if (JSON.stringify(got) !== JSON.stringify(exp)) { bad++; console.log("MISMATCH", label, "\n  got", JSON.stringify(got), "\n  exp", JSON.stringify(exp)); } };
["findings", "tickets", "queues", "misrouted", "days_lost", "per_team", "rule_hits", "priorities"].forEach((k) => eq(k, E.SUM[k], X[k]));
E.F.forEach((f) => eq("route " + f.id, [f.team, f.rule, f.default], X.routes[f.id]));
E.T.forEach((t, i) => eq("ticket " + i, [t.key, t.family, t.team, t.findings.length, t.priority, t.due], X.ticket_list[i]));
eq("ticket count", E.T.length, X.ticket_list.length);
const K = E.checks(); K.forEach((c) => { if (!c.ok) { bad++; console.log("CHECK FAILED", c.id, c.name, c.got); } });
console.log((n - (bad - K.filter((c) => !c.ok).length)) + " of " + n + " comparisons match the Python reference model; " + K.filter((c) => c.ok).length + " of " + K.length + " known-answer checks pass");
process.exit(bad ? 1 : 0);
