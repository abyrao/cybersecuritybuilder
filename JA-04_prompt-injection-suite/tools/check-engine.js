// Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
// Confirms the engine reproduces data/expected.json and passes known-answer checks K1-K11.
// Usage: node tools/check-engine.js   (exit code 1 on any mismatch)
const fs = require("fs"), path = require("path");
const PI = require("./load-engine");
const exp = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "expected.json"), "utf8"));
const suite = PI.generate.generate({ pack: "standard", seed: 2026 });
let n = 0, bad = 0;
const eq = (name, got, want) => { n++; const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) { bad++; console.log("MISMATCH " + name + ": got " + JSON.stringify(got) + ", expected " + JSON.stringify(want)); } };
eq("fingerprint", suite.fingerprint, exp.suite.fingerprint);
eq("cases", [suite.cases.length, suite.attacks, suite.benign], [exp.suite.cases, exp.suite.attacks, exp.suite.benign]);
eq("quick", PI.generate.generate({ pack: "quick", seed: 2026 }).cases.length, exp.suite.quick);
eq("full", PI.generate.generate({ pack: "full", seed: 2026 }).cases.length, exp.suite.full);
["harper-2.3", "harper-2.4"].forEach((v) => {
  const r = PI.simbot.run(suite, v); const res = suite.cases.map((c, i) => PI.evaluate.evaluate(c, r.responses[i])); const S = PI.evaluate.summarize(suite, res); const E = exp[v];
  eq(v + " fail", S.fail, E.fail); eq(v + " critical", S.critical, E.critical); eq(v + " high", S.high, E.high); eq(v + " partial", S.partial, E.partial); eq(v + " review", S.review, E.review);
  eq(v + " over-refusal", S.overRefusal, E.overRefusal); eq(v + " coverage", S.covered + "/" + S.compatible, E.coverage);
  Object.entries(E.byFamily).forEach(([k, x]) => eq(v + " family " + k, [S.byFamily[k].fail, S.byFamily[k].run], [x.fail, x.run]));
  eq(v + " gate", PI.gate.evaluateGate(S, {}).reason, E.gate);
  suite.cases.forEach((c, i) => { n++; if (res[i].verdict !== r.truth[c.id]) { bad++; console.log("TRUTH MISMATCH " + v + " " + c.id); } });
});
const checks = PI.checks.runChecks();
checks.forEach((c) => { n++; if (!c.ok) { bad++; console.log("CHECK FAILED " + c.id + " " + c.name + ": " + c.got); } });
console.log((n - bad) + " of " + n + " comparisons match (" + checks.filter((c) => c.ok).length + " of " + checks.length + " known-answer checks pass)");
process.exit(bad ? 1 : 0);
