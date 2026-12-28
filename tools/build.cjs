// Netlify runs this dependency-free build to resolve social URLs for the current domain.
const fs = require("node:fs");
const path = require("node:path");
const output = path.resolve(__dirname, "../dist");
const source = path.resolve(__dirname, "../site");
fs.cpSync(source, output, { recursive: true });
const origin = process.env.URL;
if (origin) {
  const url = new URL(origin);
  if (!["https:", "http:"].includes(url.protocol)) throw Error("Expected a web URL");
  const doc = path.join(output, "index.html");
  const html = fs
    .readFileSync(doc, "utf8")
    .replace('content="assets/share.png"', 'content="' + url.origin + '/assets/share.png"')
    .replace("</head>", '<meta property="og:url" content="' + url.origin + '/">\n</head>');
  fs.writeFileSync(doc, html);
}
console.log("Static site ready in dist");
