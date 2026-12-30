import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const slug = process.argv[2] ?? "";
if (!/^[a-z0-9][a-z0-9-]{0,62}$/.test(slug)) {
  throw new Error("Use npm run client -- hotel-name with a lowercase folder name.");
}
const git = (...args) => execFileSync("git", args, { cwd: root, maxBuffer: 100 * 1024 * 1024 });
const commit = git("rev-parse", "HEAD").toString().trim();
const paths = git("ls-tree", "-rz", "--name-only", commit, "--",
  "src", "public", "assets", "scripts", "package.json", "package-lock.json",
  "next.config.ts", "tsconfig.json", "eslint.config.mjs", ".gitignore",
  "ASSETS.md", "README.md", "CLIENT_SETUP.md", "AGENTS.md"
).toString().split("\0").filter(Boolean);

const target = resolve(root, "..", slug);
// Exclusive creation protects existing projects, including an empty folder.
mkdirSync(target);
for (const path of paths) {
  if (path.split("/").some(part => part.startsWith(".env") || part === ".vercel")) continue;
  const dest = join(target, path);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, git("show", commit + ":" + path), { flag: "wx" });
}
execFileSync("git", ["init", "-b", "main"], { cwd: target });
console.log("Created", target, "from", commit);
console.log("No remote or deployment is linked. Read CLIENT_SETUP.md before publishing.");
