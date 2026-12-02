// Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
// Confirms js/engine.js reproduces data/expected.json from the Python reference model, and runs K1-K10.
// Usage: node tools/check-engine.js   (exit code 1 on any mismatch)
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, "data", f), "utf8"));
const E = require(path.join(dir, "js", "engine.js")).build(read("phishing.json"));
const X = read("expected.json"), G = E.summary();
let n = 0, bad = 0;
const eq = (label, got, exp) => { n++; if (JSON.stringify(got) !== JSON.stringify(exp)) { bad++; console.log("MISMATCH", label, "\n  got", JSON.stringify(got), "\n  exp", JSON.stringify(exp)); } };
Object.keys(X.company).forEach((k) => eq("company " + k, G.company[k], X.company[k]));
X.depts.forEach((x, i) => Object.keys(x).forEach((k) => eq(x.id + " " + k, G.depts[i][k], x[k])));
X.campaigns.forEach((x, i) => Object.keys(x).forEach((k) => eq(x.id + " " + k, G.campaigns[i][k], x[k])));
["by_click", "by_risk", "mfa_multiple", "fastest_reporter", "most_reports", "most_clicks"].forEach((k) => eq(k, G[k], X[k]));
const K = E.checks(); K.forEach((c) => { if (!c.ok) { bad++; console.log("CHECK FAILED", c.id, c.name, c.got); } });
console.log((n - (bad - K.filter((c) => !c.ok).length)) + " of " + n + " comparisons match the Python reference model; " + K.filter((c) => c.ok).length + " of " + K.length + " known-answer checks pass");
process.exit(bad ? 1 : 0);
