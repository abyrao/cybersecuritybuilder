// Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
// Wraps data/exceptions.json as js/data.js so index.html works from file:// (browsers block fetch() there).
// Usage: node tools/wrap-data.js
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..");
const data = JSON.parse(fs.readFileSync(path.join(dir, "data", "exceptions.json"), "utf8"));
const out = "/* Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder */\n/* Generated from data/exceptions.json by tools/wrap-data.js. Edit tools/reference_model.py, not this file. */\nwindow.OC09 = " + JSON.stringify(data) + ";\n";
fs.writeFileSync(path.join(dir, "js", "data.js"), out);
console.log("wrote js/data.js", out.length, "bytes");
