// Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
// Confirms js/engine.js reproduces data/expected.json from the Python reference model, and runs K1-K8.
// Usage: node tools/check-engine.js   (exit code 1 on any mismatch)
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, "data", f), "utf8"));
const E = require(path.join(dir, "js", "engine.js")).build(read("iac.json")), X = read("expected.json");
let n = 0, bad = 0;
const eq = (label, got, exp) => { n++; if (JSON.stringify(got) !== JSON.stringify(exp)) { bad++; console.log("MISMATCH", label, "\n  got", JSON.stringify(got), "\n  exp", JSON.stringify(exp)); } };
Object.entries(X.summary).forEach(([k, v]) => eq(k, E.SUM[k], v));
Object.entries(X.per_source).forEach(([k, v]) => eq("src " + k, E.PER[k], v));
Object.entries(X.by_check).forEach(([k, v]) => eq("check " + k, E.BYCHECK[k], v));
Object.entries(X.hand_by_check).forEach(([k, v]) => eq("hand " + k, E.HANDCHECK[k], v));
Object.entries(X.by_team).forEach(([k, v]) => eq("team " + k, E.BYTEAM[k], v));
const K = E.checks(); K.forEach((c) => { if (!c.ok) { bad++; console.log("CHECK FAILED", c.id, c.name, c.got); } });
console.log((n - (bad - K.filter((c) => !c.ok).length)) + " of " + n + " comparisons match the Python reference model; " + K.filter((c) => c.ok).length + " of " + K.length + " known-answer checks pass");
process.exit(bad ? 1 : 0);
