// Placeholder entrypoint: real solver lands in the next commit.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
const root = process.env.MAKEFUN_INPUT ?? "/input";
const out = process.env.MAKEFUN_OUTPUT ?? "/output";
for (const id of readdirSync(root)) {
  const puzzle = readFileSync(`${root}/${id}/puzzle.txt`, "utf8");
  const [w, h] = puzzle.trim().split(/\s+/).slice(0, 2).map(Number);
  mkdirSync(`${out}/${id}`, { recursive: true });
  writeFileSync(`${out}/${id}/solution.txt`, (".".repeat(w) + "\n").repeat(h));
}
