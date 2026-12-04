import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
// Clear only the output dir's CONTENTS, never the dir itself.
for (const name of readdirSync(outDir)) {
  rmSync(join(outDir, name), { recursive: true, force: true });
}
const entryPath = fileURLToPath(new URL("./entry.txt", import.meta.url));
const entry = readFileSync(entryPath, "utf8");
// Loud-fail gate: entry must be 1-199 chars of non-whitespace text.
const len = [...entry].length;
if (len < 1 || len > 199 || entry.trim().length === 0) {
  throw new Error(`entry.txt fails the 1-199 char gate: ${len} chars`);
}
const destPath = join(outDir, "entry.txt");
copyFileSync(entryPath, destPath);
// Post-write verification: written file must byte-match the source entry.
const written = readFileSync(destPath);
const source = readFileSync(entryPath);
if (!written.equals(source)) {
  throw new Error("written entry.txt does not byte-match entry.txt");
}
console.log(`entry.txt written and verified: ${len} chars`);
