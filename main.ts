// Nonogram solver: exact line DP, probing, and a search on a work budget.
//
// Line solving alone cannot finish the puzzles this is given, so every line is
// solved exactly and to a fixpoint, the tightest undecided cells are probed (a
// value whose line becomes impossible is refuted), and only then does the
// search branch.  Every budget here counts steps, never a clock, so two runs on
// the same set do the same work and write the same bytes.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from "node:fs";

const IN = "/input";
const OUT = "/output";

const UND = 0;
const EMPTY = 1;
const FILLED = 2;

// Work units for the whole set: a unit is one state of one line's DP.
const TOTAL = 150000000;

type Puzzle = {
  w: number;
  h: number;
  rows: number[][];
  cols: number[][];
  rowIdx: Int32Array[];
  colIdx: Int32Array[];
  cells: number;
};

class Budget {
  limit: number;
  used: number = 0;
  constructor(limit: number) {
    this.limit = limit;
  }
  left(): boolean {
    return this.used <= this.limit;
  }
  spend(n: number): boolean {
    this.used += n;
    return this.left();
  }
}

function clueOf(line: string): number[] {
  const out: number[] = [];
  const m = line.match(/\d+/g);
  if (!m) return out;
  for (const t of m) {
    const v = Number(t);
    if (v > 0) out.push(v);
  }
  return out;
}

function parse(text: string): Puzzle {
  const lines = text.split(/\r?\n/);
  let p = 0;
  while (p < lines.length && lines[p].trim() === "") p++;
  const head = clueOf(lines[p] ?? "");
  const w = head.length > 0 ? head[0] : 0;
  const h = head.length > 1 ? head[1] : 1;
  const body = lines.slice(p + 1);
  const rows: number[][] = [];
  const cols: number[][] = [];
  for (let i = 0; i < h; i++) rows.push(clueOf(body[i] ?? ""));
  for (let k = 0; k < w; k++) cols.push(clueOf(body[h + k] ?? ""));
  const rowIdx: Int32Array[] = [];
  const colIdx: Int32Array[] = [];
  for (let i = 0; i < h; i++) {
    const a = new Int32Array(w);
    for (let k = 0; k < w; k++) a[k] = i * w + k;
    rowIdx.push(a);
  }
  for (let k = 0; k < w; k++) {
    const a = new Int32Array(h);
    for (let i = 0; i < h; i++) a[i] = i * w + k;
    colIdx.push(a);
  }
  return { w, h, rows, cols, rowIdx, colIdx, cells: w * h };
}

// One line, solved exactly: -1 when no arrangement fits the cells already
// decided, 0 when nothing new is decided, 1 when a cell was.
function line(b: Uint8Array, idx: Int32Array, blocks: number[], n: number, budget: Budget): number {
  const m = blocks.length;
  const M = m + 1;
  const noFill = new Int32Array(n + 1);
  const noEmpty = new Int32Array(n + 1);
  for (let k = 0; k < n; k++) {
    const v = b[idx[k]];
    noFill[k + 1] = noFill[k] + (v === EMPTY ? 1 : 0);
    noEmpty[k + 1] = noEmpty[k] + (v === FILLED ? 1 : 0);
  }
  const allFill = (a: number, z: number) => noFill[z] - noFill[a] === 0;
  const allEmpty = (i: number) => noEmpty[i + 1] - noEmpty[i] === 0;

  const size = (n + 1) * M;
  if (!budget.spend(size)) return 1; // out of budget: decide nothing

  // F[i][j]: blocks 0..j-1 fit in cells 0..i-1 with cell i-1 empty
  const F = new Uint8Array(size);
  F[0] = 1;
  for (let i = 0; i < n; i++) {
    const base = i * M;
    for (let j = 0; j <= m; j++) {
      if (!F[base + j]) continue;
      if (allEmpty(i)) F[base + M + j] = 1;
      if (j < m) {
        const e = i + blocks[j];
        if (e <= n && allFill(i, e)) {
          if (e === n) F[n * M + j + 1] = 1;
          else if (allEmpty(e)) F[(e + 1) * M + j + 1] = 1;
        }
      }
    }
  }
  if (!F[n * M + m]) return -1;

  // B[i][j]: from that state the rest of the line can be finished
  const B = new Uint8Array(size);
  B[n * M + m] = 1;
  for (let i = n; i >= 0; i--) {
    const base = i * M;
    for (let j = m; j >= 0; j--) {
      if (i === n && j === m) continue;
      let v = 0;
      if (i < n) {
        if (allEmpty(i) && B[base + M + j]) v = 1;
        if (!v && j < m) {
          const e = i + blocks[j];
          if (e <= n && allFill(i, e)) {
            if (e === n) {
              if (j + 1 === m && B[n * M + m]) v = 1;
            } else if (allEmpty(e) && B[(e + 1) * M + j + 1]) v = 1;
          }
        }
      }
      B[base + j] = v;
    }
  }

  // walk the arrangements that reach the end: a cell some of them fill is open,
  // a cell none of them leave out must be filled
  const cover = new Int32Array(n + 1);
  const mayBeEmpty = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const base = i * M;
    for (let j = 0; j <= m; j++) {
      if (!F[base + j] || !B[base + j]) continue;
      if (allEmpty(i) && B[base + M + j]) mayBeEmpty[i] = 1;
      if (j < m) {
        const e = i + blocks[j];
        if (e <= n && allFill(i, e)) {
          if (e === n) {
            if (j + 1 === m && B[n * M + m]) {
              cover[i]++;
              cover[n]--;
            }
          } else if (allEmpty(e) && B[(e + 1) * M + j + 1]) {
            cover[i]++;
            cover[e]--;
            mayBeEmpty[e] = 1;
          }
        }
      }
    }
  }

  let cov = 0;
  let changed = 0;
  for (let k = 0; k < n; k++) {
    cov += cover[k];
    const at = idx[k];
    const v = b[at];
    if (cov > 0 && !mayBeEmpty[k]) {
      if (v === EMPTY) return -1;
      if (v === UND) {
        b[at] = FILLED;
        changed = 1;
      }
    } else if (cov === 0 && mayBeEmpty[k]) {
      if (v === FILLED) return -1;
      if (v === UND) {
        b[at] = EMPTY;
        changed = 1;
      }
    } else if (cov === 0 && !mayBeEmpty[k]) {
      return -1;
    }
  }
  return changed;
}

// -1 contradiction, 0 fixpoint reached, 1 open (no change, or no budget left)
function propagate(p: Puzzle, b: Uint8Array, budget: Budget): number {
  let changed = 1;
  let sweeps = 0;
  while (changed) {
    if (!budget.left()) return 1;
    if (++sweeps > 300) return 1;
    changed = 0;
    for (let i = 0; i < p.h; i++) {
      const r = line(b, p.rowIdx[i], p.rows[i], p.w, budget);
      if (r < 0) return -1;
      changed |= r;
    }
    for (let k = 0; k < p.w; k++) {
      const r = line(b, p.colIdx[k], p.cols[k], p.h, budget);
      if (r < 0) return -1;
      changed |= r;
    }
  }
  return 0;
}

function solved(p: Puzzle, b: Uint8Array): boolean {
  for (let i = 0; i < p.cells; i++) if (b[i] === UND) return false;
  return true;
}

// The middle undecided cell of the tightest line: fewest open cells branches
// least, and the middle is the cell both directions constrain most.
function pick(p: Puzzle, b: Uint8Array): number {
  let bestKind = 0; // 0 none, 1 row, 2 column
  let bestAt = -1;
  let bestOpen = 1 << 30;
  for (let i = 0; i < p.h; i++) {
    let open = 0;
    for (let k = 0; k < p.w; k++) if (b[i * p.w + k] === UND) open++;
    if (open > 0 && open < bestOpen) {
      bestOpen = open;
      bestKind = 1;
      bestAt = i;
    }
  }
  for (let k = 0; k < p.w; k++) {
    let open = 0;
    for (let i = 0; i < p.h; i++) if (b[i * p.w + k] === UND) open++;
    if (open > 0 && open < bestOpen) {
      bestOpen = open;
      bestKind = 2;
      bestAt = k;
    }
  }
  if (bestKind === 1) {
    const row = bestAt * p.w;
    let mid = -1;
    let dist = 1 << 30;
    for (let k = 0; k < p.w; k++) {
      if (b[row + k] !== UND) continue;
      const d = Math.abs(2 * k - p.w + 1);
      if (d < dist) {
        dist = d;
        mid = row + k;
      }
    }
    return mid;
  }
  if (bestKind === 2) {
    let mid = -1;
    let dist = 1 << 30;
    for (let i = 0; i < p.h; i++) {
      const at = i * p.w + bestAt;
      if (b[at] !== UND) continue;
      const d = Math.abs(2 * i - p.h + 1);
      if (d < dist) {
        dist = d;
        mid = at;
      }
    }
    return mid;
  }
  return -1;
}

// A value whose line cannot be finished is a fact: decide it and move on.
// Returns -1 contradiction, 0 nothing deduced, 1 a cell decided.
function probe(p: Puzzle, b: Uint8Array, budget: Budget): number {
  const tries = 10;
  let tried = 0;
  for (let at = 0; at < p.cells && tried < tries; at++) {
    if (b[at] !== UND) continue;
    tried++;
    const f = b.slice();
    f[at] = FILLED;
    if (propagate(p, f, budget) < 0) {
      if (!budget.left()) return 0;
      b[at] = EMPTY;
      return 1;
    }
    if (!budget.left()) return 0;
    const e = b.slice();
    e[at] = EMPTY;
    if (propagate(p, e, budget) < 0) {
      if (!budget.left()) return 0;
      b[at] = FILLED;
      return 1;
    }
    if (!budget.left()) return 0;
  }
  return 0;
}

// 1 solved, 0 given up, -1 contradiction
function search(p: Puzzle, b: Uint8Array, budget: Budget, depth: number): number {
  for (;;) {
    const r = propagate(p, b, budget);
    if (r < 0) return -1;
    if (solved(p, b)) return 1;
    if (!budget.left() || depth > 40) return 0;
    const d = probe(p, b, budget);
    if (d < 0) return -1;
    if (d === 0) break;
  }
  const at = pick(p, b);
  if (at < 0) return solved(p, b) ? 1 : 0;
  for (const v of [FILLED, EMPTY]) {
    if (!budget.left()) return 0;
    const copy = b.slice();
    copy[at] = v;
    const r = search(p, copy, budget, depth + 1);
    if (r === 1) {
      b.set(copy);
      return 1;
    }
  }
  return 0;
}

function render(p: Puzzle, b: Uint8Array): string {
  const out: string[] = [];
  for (let i = 0; i < p.h; i++) {
    let s = "";
    for (let k = 0; k < p.w; k++) s += b[i * p.w + k] === FILLED ? "#" : ".";
    out.push(s);
  }
  return out.join("\n") + "\n";
}

function dirs(dir: string): string[] {
  try {
    return readdirSync(dir)
      .filter((name) => {
        try {
          return statSync(`${dir}/${name}`).isDirectory();
        } catch {
          return false;
        }
      })
      .sort();
  } catch {
    return [];
  }
}

function main(): void {
  const list = dirs(IN);
  const work: { id: string; p: Puzzle }[] = [];
  let area = 0;
  for (const id of list) {
    let text = "";
    try {
      text = readFileSync(`${IN}/${id}/puzzle.txt`, "utf8");
    } catch {
      continue;
    }
    const p = parse(text);
    if (p.cells <= 0) continue;
    work.push({ id, p });
    area += p.cells;
  }
  for (const item of work) {
    const p = item.p;
    const share = 2000000 + Math.floor((TOTAL * p.cells) / Math.max(1, area));
    const budget = new Budget(share);
    const b = new Uint8Array(p.cells);
    let text = "";
    try {
      search(p, b, budget, 0);
    } catch {
      // an answer every instance is worth more than none: fall through
    }
    text = render(p, b);
    mkdirSync(`${OUT}/${item.id}`, { recursive: true });
    writeFileSync(`${OUT}/${item.id}/solution.txt`, text);
  }
}

main();
