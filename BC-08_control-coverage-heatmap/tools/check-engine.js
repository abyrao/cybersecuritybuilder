// Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
// Confirms js/engine.js reproduces data/expected.json from the Python reference model, and runs K1-K8.
// Usage: node tools/check-engine.js   (exit code 1 on any mismatch)
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, "data", f), "utf8"));
const E = require(path.join(dir, "js", "engine.js")).build(read("coverage.json")), X = read("expected.json");
let n = 0, bad = 0;
const eq = (label, got, exp) => { n++; if (JSON.stringify(got) !== JSON.stringify(exp)) { bad++; console.log("MISMATCH", label, "\n  got", JSON.stringify(got), "\n  exp", JSON.stringify(exp)); } };
Object.entries(X.cells).forEach(([k, v]) => { const c = E.CELLS[k]; eq("cell " + k, [c.pct, c.band, c.source], v); });
Object.entries(X.per_unit).forEach(([k, v]) => eq("unit " + k, E.PER_UNIT[k], v));
Object.entries(X.per_area).forEach(([k, v]) => eq("area " + k, E.PER_AREA[k], v));
["soc2_cells", "iso_cells", "arr_total", "arr_outside_soc2", "arr_outside_soc2_pct", "arr_outside_iso", "requests_total", "requests_outside_soc2", "acc_low_rows"].forEach((k) => eq(k, E.SUM[k], X[k]));
const K = E.checks(); K.forEach((c) => { if (!c.ok) { bad++; console.log("CHECK FAILED", c.id, c.name, c.got); } });
console.log((n - (bad - K.filter((c) => !c.ok).length)) + " of " + n + " comparisons match the Python reference model; " + K.filter((c) => c.ok).length + " of " + K.length + " known-answer checks pass");
process.exit(bad ? 1 : 0);
