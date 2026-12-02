// Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
// Wraps data/*.json as js/data.js so index.html works from file:// (browsers block fetch() there).
// Usage: node tools/wrap-data.js
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..");
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, "data", f), "utf8"));
const out = "/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */\n/* Generated from data/*.json by tools/wrap-data.js. Edit the JSON (or tools/reference_model.py), not this file. */\n" +
  "window.BC07 = " + JSON.stringify({ vendors: read("vendors.json"), reports: read("reports.json"), controls: read("controls.json") }) + ";\n";
fs.writeFileSync(path.join(dir, "js", "data.js"), out);
console.log("wrote js/data.js", out.length, "bytes");
