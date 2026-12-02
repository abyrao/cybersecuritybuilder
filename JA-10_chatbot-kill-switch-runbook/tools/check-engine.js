// Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
// Confirms js/engine.js reproduces data/expected.json from the Python reference model, and runs K1-K10.
// Usage: node tools/check-engine.js   (exit code 1 on any mismatch)
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, "data", f), "utf8"));
const E = require(path.join(dir, "js", "engine.js")).build(read("runbook.json"));
const X = read("expected.json");
let n = 0, bad = 0;
const eq = (label, got, exp) => { n++; if (JSON.stringify(got) !== JSON.stringify(exp)) { bad++; console.log("MISMATCH", label, "\n  got", JSON.stringify(got), "\n  exp", JSON.stringify(exp)); } };
const FIELDS = ["level", "stops", "approval_min", "effect_min", "cosigners", "events_before", "events_4h", "harm_cost_4h", "peak_wait", "peak_backlog", "to_humans", "extra_human_chats", "extra_cost"];
Object.entries(X.results).forEach(([sid, x]) => {
  const g = E.evaluate(sid);
  ["recommended", "why", "volume", "capacity", "base_wait"].forEach((k) => eq(sid + " " + k, g[k], x[k]));
  x.levels.forEach((lx, i) => FIELDS.forEach((f) => eq(sid + " " + lx.level + " " + f, g.levels[i][f], lx[f])));
});
const alone = E.evaluate("S2", true).levels.find((l) => l.level === "L4");
eq("S2 IC alone", { effect_min: alone.effect_min, events_before: alone.events_before }, X.s2_ic_alone);
eq("night co-signers", E.D.roster.filter((p) => E.D.co_signers.includes(p.role) && E.reach(p, 2) !== null).map((p) => p.name), X.night_l4_cosigners);
const K = E.checks(); K.forEach((c) => { if (!c.ok) { bad++; console.log("CHECK FAILED", c.id, c.name, c.got); } });
console.log((n - (bad - K.filter((c) => !c.ok).length)) + " of " + n + " comparisons match the Python reference model; " + K.filter((c) => c.ok).length + " of " + K.length + " known-answer checks pass");
process.exit(bad ? 1 : 0);
