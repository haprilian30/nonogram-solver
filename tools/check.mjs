// Checks solutions against their clues, the way the scorer reads them: one
// line a row, each exactly the puzzle's width of '#' and '.', every row's and
// column's blocks its clue.
//
//     node tools/check.mjs <input dir> <output dir>
//
// Prints one line an instance and exits non-zero if any does not pass.

import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";

function clueOf(line) {
  const out = [];
  const m = line.match(/\d+/g);
  if (!m) return out;
  for (const t of m) {
    const v = Number(t);
    if (v > 0) out.push(v);
  }
  return out;
}

function parse(text) {
  const lines = text.split(/\r?\n/);
  let p = 0;
  while (p < lines.length && lines[p].trim() === "") p++;
  const head = clueOf(lines[p] ?? "");
  const w = head[0] ?? 0;
  const h = head[1] ?? 0;
  const body = lines.slice(p + 1);
  const rows = [];
  const cols = [];
  for (let i = 0; i < h; i++) rows.push(clueOf(body[i] ?? ""));
  for (let k = 0; k < w; k++) cols.push(clueOf(body[h + k] ?? ""));
  return { w, h, rows, cols };
}

function blocks(s) {
  const out = [];
  let run = 0;
  for (const ch of s) {
    if (ch === "#") run++;
    else {
      if (run > 0) out.push(run);
      run = 0;
    }
  }
  if (run > 0) out.push(run);
  return out;
}

function ids(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => {
      try {
        return statSync(`${dir}/${name}`).isDirectory();
      } catch {
        return false;
      }
    })
    .sort();
}

const [inDir, outDir] = process.argv.slice(2);
if (!inDir || !outDir) {
  console.error("usage: node tools/check.mjs <input dir> <output dir>");
  process.exit(2);
}

let passed = 0;
let failed = 0;
const list = ids(inDir);
for (const id of list) {
  const p = parse(readFileSync(`${inDir}/${id}/puzzle.txt`, "utf8"));
  const path = `${outDir}/${id}/solution.txt`;
  if (!existsSync(path)) {
    console.log(`${id} ${p.w}x${p.h} MISSING`);
    failed++;
    continue;
  }
  const text = readFileSync(path, "utf8");
  const lines = text.split("\n");
  if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
  let why = "";
  if (lines.length !== p.h) why = `${lines.length} rows, want ${p.h}`;
  for (let i = 0; i < p.h && !why; i++) {
    if (lines[i].length !== p.w) why = `row ${i} is ${lines[i].length} wide, want ${p.w}`;
    else if (/[^#.]/.test(lines[i])) why = `row ${i} holds a character that is neither # nor .`;
    else if (blocks(lines[i]).join(",") !== p.rows[i].join(",")) why = `row ${i} does not match its clue`;
  }
  for (let k = 0; k < p.w && !why; k++) {
    let s = "";
    for (let i = 0; i < p.h; i++) s += lines[i][k];
    if (blocks(s).join(",") !== p.cols[k].join(",")) why = `column ${k} does not match its clue`;
  }
  if (why) {
    console.log(`${id} ${p.w}x${p.h} FAIL ${why}`);
    failed++;
  } else {
    console.log(`${id} ${p.w}x${p.h} PASS`);
    passed++;
  }
}
console.log(`${passed} of ${list.length} pass${failed ? `, ${failed} fail` : ""}`);
process.exit(failed ? 1 : 0);
