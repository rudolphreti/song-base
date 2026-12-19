import { readdirSync, readFileSync } from "node:fs";
import { schema } from "../src/music.ts";
const ids = new Set();
for (const path of readdirSync("src/data")) {
  const song = schema.parse(
    JSON.parse(readFileSync("src/data/" + path, "utf8")),
  );
  if (!song.publish || ids.has(song.id)) throw new Error(path);
  ids.add(song.id);
}
for (const path of readdirSync("public", { recursive: true })) {
  if (/(\.docx|\.private\.json|\.html)$/i.test(path)) throw Error(path);
}
