// Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
// Loads the page's pure engine modules into Node (same files the browser uses).
const path = require("path");
const dir = path.join(__dirname, "..", "js");
["taxonomy", "target", "generate", "simbot", "evaluate", "gate", "export", "checks"].forEach((f) => require(path.join(dir, f + ".js")));
module.exports = globalThis.PI;
