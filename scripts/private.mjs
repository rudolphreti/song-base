// Bundle a user-supplied JSON collection locally, outside the publishable site.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { schema } from "../src/music.ts";
const read = (file) => readFileSync(file, "utf8");
const url = (file, type) =>
  "data:" + type + ";base64," + readFileSync("dist/" + file).toString("base64");
const tracks = JSON.parse(read(process.argv[2])).map((s) => schema.parse(s));
const files = readdirSync("dist/assets");
function one(ext) {
  const names = files.filter((f) => f.endsWith(ext));
  if (names.length !== 1) throw Error("Expected one " + ext + " bundle");
  return "assets/" + names[0];
}
const css = read("dist/" + one(".css")).replace(
  /url\(\.\/([\w.-]+\.woff2)\)/g,
  (_, file) => "url(" + url("assets/" + file, "font/woff2") + ")",
);
const logo = url("logo.svg", "image/svg+xml");
const js = read("dist/" + one(".js")).replaceAll("./logo.svg", logo);
const credits = read("public/credits.txt");
const html =
  "<!doctype html><!--" +
  credits +
  '--><html lang="de-AT"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Glockenspiel</title><link rel="icon" href="' +
  logo +
  '"><style>' +
  css +
  '</style><body style="margin:0"><div id="root"></div><script id="private-repertoire" type="application/json">' +
  JSON.stringify(tracks).replaceAll("<", "\\u003c") +
  '</script><script type="module" src="data:text/javascript;base64,' +
  Buffer.from(js).toString("base64") +
  '"></script></body></html>';
mkdirSync("private", { recursive: true });
writeFileSync("private/Glockenspiel.html", html, { mode: 0o600 });
