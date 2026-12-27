/**
 * Decodes the base64 text copies of the A Day at Aurelia photographs
 * (assets/day-experience/*.webp.b64) into public/images/day-experience/.
 *
 * Why: the GitHub snapshot push used for this repo is UTF-8 text only and
 * cannot carry binary .webp files, so the photographs travel as base64
 * text and are restored here before dev/build. If the .webp files are
 * later uploaded to GitHub directly, this script, the .b64 files and the
 * prebuild/predev hooks can be removed.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const names = ["dawn", "morning", "golden-hour", "twilight", "night"];
const sets = ["", "mobile"];

for (const set of sets) {
  const outDir = path.join(root, "public/images/day-experience", set);
  await mkdir(outDir, { recursive: true });
  for (const name of names) {
    const src = path.join(root, "assets/day-experience", set, `${name}.webp.b64`);
    const b64 = (await readFile(src, "utf8")).replace(/\s+/g, "");
    const buf = Buffer.from(b64, "base64");
    const isWebp =
      buf.length > 12 &&
      buf.toString("ascii", 0, 4) === "RIFF" &&
      buf.toString("ascii", 8, 12) === "WEBP";
    if (!isWebp) {
      throw new Error(`Decoded ${src} is not a valid WebP file (${buf.length} bytes)`);
    }
    await writeFile(path.join(outDir, `${name}.webp`), buf);
  }
}
console.log("day-experience images decoded (10 files)");
