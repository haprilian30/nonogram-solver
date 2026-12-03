// Nonogram solver: exact line DP, probing, and a search on a work budget.
//
// Line solving alone cannot finish the puzzles this is given, so every line is
// solved exactly, propagation runs as a queue so only the lines a change
// touches are solved again, the tightest undecided cells are probed (a value
// whose line becomes impossible is refuted), and only then does the search
// branch.  Every budget here counts DP states, never a clock, so two runs on
// the same set do the same work and write the same bytes.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from "node:fs";

const IN = "/input";
const OUT = "/output";

const UND = 0;
const EMPTY = 1;
const FILLED = 2;

// Work units for the whole set; a unit is one state of one line's DP.
const TOTAL = 800000000;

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
  used: number = 0;
  limit: number;
  start: number;
  cap: number;
  constructor(limit: number, start: number, cap: number) {
    this.limit = limit;
    this.start = start;
    this.cap = cap;
  }
  left(): boolean {
    return this.used < this.limit && this.used - this.start < this.cap;
  }
  spend(n: number): boolean {
    this.used += n;
    return this.left();
  }
}

// Reused buffers: a line solve allocates nothing once they are big enough.
class Scratch {
  F: Uint8Array = new Uint8Array(1024);
  B: Uint8Array = new Uint8Array(1024);
  nf: Int32Array = new Int32Array(128);
  ne: Int32Array = new Int32Array(128);
  cv: Int32Array = new Int32Array(128);
  me: Uint8Array = new Uint8Array(128);
  take(size: number, n: number): void {
    if (this.F.length < size) {
      this.F = new Uint8Array(size);
      this.B = new Uint8Array(size);
    } else {
      this.F.fill(0, 0, size);
      this.B.fill(0, 0, size);
    }
    if (this.nf.length < n + 1) {
      this.nf = new Int32Array(n + 1);
      this.ne = new Int32Array(n + 1);
    }
    if (this.cv.length < n + 1) {
      this.cv = new Int32Array(n + 1);
      this.me = new Uint8Array(n + 1);
    } else {
      this.cv.fill(0, 0, n + 1);
      this.me.fill(0, 0, n);
    }
  }
}

const SCRATCH = new Scratch();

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

// One line solved exactly: -1 when no arrangement fits the cells already
// decided, 0 when nothing new is decided, 1 when a cell was (and where).
function line(
  b: Uint8Array,
  idx: Int32Array,
  blocks: number[],
  n: number,
  budget: Budget,
  changed: number[],
): number {
  const m = blocks.length;
  const M = m + 1;
  const size = (n + 1) * M;
  if (!budget.spend(size)) return 1; // out of budget: decide nothing
  const sc = SCRATCH;
  sc.take(size, n);
  const F = sc.F;
  const B = sc.B;
  const nf = sc.nf;
  const ne = sc.ne;
  const cv = sc.cv;
  const me = sc.me;

  for (let k = 0; k < n; k++) {
    const v = b[idx[k]];
    nf[k + 1] = nf[k] + (v === EMPTY ? 1 : 0);
    ne[k + 1] = ne[k] + (v === FILLED ? 1 : 0);
  }
  const allFill = (a: number, z: number) => nf[z] - nf[a] === 0;
  const allEmpty = (i: number) => ne[i + 1] - ne[i] === 0;

  // F[i*M+j]: blocks 0..j-1 fit in cells 0..i-1 with cell i-1 empty
  F[0] = 1;
  for (let i = 0; i < n; i++) {
    const base = i * M;
    const empty = allEmpty(i);
    for (let j = 0; j <= m; j++) {
      if (!F[base + j]) continue;
      if (empty) F[base + M + j] = 1;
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

  // B[i*M+j]: from that state the rest of the line can be finished
  B[n * M + m] = 1;
  for (let i = n; i >= 0; i--) {
    const base = i * M;
    const empty = i < n && allEmpty(i);
    for (let j = m; j >= 0; j--) {
      if (i === n && j === m) continue;
      let v = 0;
      if (empty && B[base + M + j]) v = 1;
      if (!v && i < n && j < m) {
        const e = i + blocks[j];
        if (e <= n && allFill(i, e)) {
          if (e === n) {
            if (j + 1 === m && B[n * M + m]) v = 1;
          } else if (allEmpty(e) && B[(e + 1) * M + j + 1]) v = 1;
        }
      }
      B[base + j] = v;
    }
  }

  // walk the arrangements that reach the end: a cell none of them leave out
  // must be filled, a cell none of them fill must be empty
  for (let i = 0; i < n; i++) {
    const base = i * M;
    const empty = allEmpty(i);
    for (let j = 0; j <= m; j++) {
      if (!F[base + j] || !B[base + j]) continue;
      if (empty && B[base + M + j]) me[i] = 1;
      if (j < m) {
        const e = i + blocks[j];
        if (e <= n && allFill(i, e)) {
          if (e === n) {
            if (j + 1 === m && B[n * M + m]) {
              cv[i]++;
              cv[n]--;
            }
          } else if (allEmpty(e) && B[(e + 1) * M + j + 1]) {
            cv[i]++;
            cv[e]--;
            me[e] = 1;
          }
        }
      }
    }
  }

  let cov = 0;
  let changedAny = 0;
  for (let k = 0; k < n; k++) {
    cov += cv[k];
    const at = idx[k];
    const v = b[at];
    if (cov > 0 && !me[k]) {
      if (v === EMPTY) return -1;
      if (v === UND) {
        b[at] = FILLED;
        changed.push(at);
        changedAny = 1;
      }
    } else if (cov === 0 && me[k]) {
      if (v === FILLED) return -1;
      if (v === UND) {
        b[at] = EMPTY;
        changed.push(at);
        changedAny = 1;
      }
    } else if (cov === 0 && !me[k]) {
      return -1;
    }
  }
  return changedAny;
}

let INQ: Uint8Array = new Uint8Array(0);
const QUEUE: number[] = [];
const CHANGED: number[] = [];
const DIRTY: number[] = [];

// -1 contradiction, 0 fixpoint reached, 1 open (no budget left).
// With `seeds` the queue starts at those lines instead of all of them, which is
// what a branch needs: only the lines a changed cell crosses can have moved.
function propagate(p: Puzzle, b: Uint8Array, budget: Budget, seeds: number[] | null): number {
  const total = p.h + p.w;
  if (INQ.length < total) INQ = new Uint8Array(total);
  const inq = INQ;
  inq.fill(0, 0, total);
  QUEUE.length = 0;
  if (seeds === null) {
    for (let i = 0; i < total; i++) {
      QUEUE.push(i);
      inq[i] = 1;
    }
  } else {
    for (const s of seeds) {
      if (!inq[s]) {
        inq[s] = 1;
        QUEUE.push(s);
      }
    }
  }
  while (QUEUE.length > 0) {
    if (!budget.left()) return 1;
    const k = QUEUE.pop() as number;
    inq[k] = 0;
    CHANGED.length = 0;
    let r: number;
    if (k < p.h) r = line(b, p.rowIdx[k], p.rows[k], p.w, budget, CHANGED);
    else r = line(b, p.colIdx[k - p.h], p.cols[k - p.h], p.h, budget, CHANGED);
    if (r < 0) return -1;
    if (r === 0) continue;
    const row = k < p.h;
    for (const at of CHANGED) {
      const y = (at / p.w) | 0;
      const x = at - y * p.w;
      const next = row ? p.h + x : y;
      if (!inq[next]) {
        inq[next] = 1;
        QUEUE.push(next);
      }
    }
  }
  return 0;
}

function solved(p: Puzzle, b: Uint8Array): boolean {
  for (let i = 0; i < p.cells; i++) if (b[i] === UND) return false;
  return true;
}

// The middle undecided cell of the tightest line: fewest open cells branches
// least, and the middle is the cell both directions constrain most.  A scan of
// the board is charged to the ledger, or the search would run millions of
// nodes that never show up in the count.
function pick(p: Puzzle, b: Uint8Array, budget: Budget): number {
  if (!budget.spend(p.cells)) return -1;
  let kind = 0;
  let at = -1;
  let best = 1 << 30;
  for (let i = 0; i < p.h; i++) {
    let open = 0;
    const row = i * p.w;
    for (let k = 0; k < p.w; k++) if (b[row + k] === UND) open++;
    if (open > 0 && open < best) {
      best = open;
      kind = 1;
      at = i;
    }
  }
  for (let k = 0; k < p.w; k++) {
    let open = 0;
    for (let i = 0; i < p.h; i++) if (b[i * p.w + k] === UND) open++;
    if (open > 0 && open < best) {
      best = open;
      kind = 2;
      at = k;
    }
  }
  let mid = -1;
  let dist = 1 << 30;
  if (kind === 1) {
    const row = at * p.w;
    for (let k = 0; k < p.w; k++) {
      if (b[row + k] !== UND) continue;
      const d = Math.abs(2 * k - p.w + 1);
      if (d < dist) {
        dist = d;
        mid = row + k;
      }
    }
  } else if (kind === 2) {
    for (let i = 0; i < p.h; i++) {
      const c = i * p.w + at;
      if (b[c] !== UND) continue;
      const d = Math.abs(2 * i - p.h + 1);
      if (d < dist) {
        dist = d;
        mid = c;
      }
    }
  }
  return mid;
}

// A value whose row or column cannot be finished is a fact.  Only the two
// lines the cell sits on are solved, so a whole pass over the board costs about
// what a dozen full propagations would.
// -1 contradiction, 0 nothing deduced, 1 a cell decided.
function localProbe(p: Puzzle, b: Uint8Array, budget: Budget): number {
  let progress = 0;
  for (let at = 0; at < p.cells; at++) {
    if (b[at] !== UND) continue;
    if (!budget.left()) return progress;
    const y = (at / p.w) | 0;
    const x = at - y * p.w;
    let canFill = false;
    let canEmpty = false;
    for (const v of [FILLED, EMPTY]) {
      const t = b.slice();
      t[at] = v;
      CHANGED.length = 0;
      const r1 = line(t, p.rowIdx[y], p.rows[y], p.w, budget, CHANGED);
      if (r1 >= 0) {
        CHANGED.length = 0;
        const r2 = line(t, p.colIdx[x], p.cols[x], p.h, budget, CHANGED);
        if (r2 >= 0) {
          if (v === FILLED) canFill = true;
          else canEmpty = true;
        }
      }
      if (!budget.left()) break;
    }
    if (!budget.left()) return progress; // a half-tested cell proves nothing
    if (!canFill && !canEmpty) return -1;
    if (!canFill) {
      b[at] = EMPTY;
      progress = 1;
      DIRTY.push(y, p.h + x);
    } else if (!canEmpty) {
      b[at] = FILLED;
      progress = 1;
      DIRTY.push(y, p.h + x);
    }
  }
  return progress;
}

// 1 solved, 0 given up, -1 contradiction
function search(p: Puzzle, b: Uint8Array, budget: Budget, depth: number, seeds: number[] | null): number {
  let start = seeds;
  if (depth === 0) {
    // once, before any branch: probe the whole board to a fixpoint.  A pass
    // costs a line solve for every open cell, so it is not paid at a node.
    for (;;) {
      const r = propagate(p, b, budget, start);
      start = null;
      if (r < 0) return -1;
      if (solved(p, b)) return 1;
      if (!budget.left()) return 0;
      DIRTY.length = 0;
      const d = localProbe(p, b, budget);
      if (d < 0) return -1;
      if (d === 0) break;
      start = DIRTY.slice();
    }
  } else {
    const r = propagate(p, b, budget, start);
    if (r < 0) return -1;
    if (solved(p, b)) return 1;
    if (!budget.left() || depth > 400) return 0;
  }
  const at = pick(p, b, budget);
  if (at < 0) return 0;
  const y = (at / p.w) | 0;
  const cross = [y, p.h + (at - y * p.w)];
  for (const v of [FILLED, EMPTY]) {
    if (!budget.left()) return 0;
    const copy = b.slice();
    copy[at] = v;
    if (search(p, copy, budget, depth + 1, cross) === 1) {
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
    const row = i * p.w;
    for (let k = 0; k < p.w; k++) s += b[row + k] === FILLED ? "#" : ".";
    out.push(s);
  }
  return out.join("\n") + "\n";
}

// The clues, read back off the grid: a solver that reports itself done on a
// grid that does not satisfy them has a bug in a line solve, and this says so.
function valid(p: Puzzle, b: Uint8Array): boolean {
  const runs = (get: (j: number) => number, n: number, want: number[]): boolean => {
    const out: number[] = [];
    let run = 0;
    for (let j = 0; j < n; j++) {
      if (b[get(j)] === FILLED) run++;
      else if (run > 0) {
        out.push(run);
        run = 0;
      }
    }
    if (run > 0) out.push(run);
    return out.join(",") === want.join(",");
  };
  for (let i = 0; i < p.h; i++) {
    if (!runs((j) => i * p.w + j, p.w, p.rows[i])) return false;
  }
  for (let k = 0; k < p.w; k++) {
    if (!runs((i) => i * p.w + k, p.h, p.cols[k])) return false;
  }
  return true;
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
  let areaLeft = 0;
  for (const id of list) {
    let text = "";
    try {
      text = readFileSync(`${IN}/${id}/puzzle.txt`, "utf8");
    } catch {
      continue; // an instance with no puzzle is not this program's to answer
    }
    const p = parse(text);
    if (p.cells <= 0) continue;
    work.push({ id, p });
    areaLeft += p.cells;
  }
  // Each instance gets its share of the ledger by size up front, so a board
  // that cannot be finished spends only its own share and the rest still run.
  const ledger = new Budget(TOTAL, 0, TOTAL);
  for (const item of work) {
    const p = item.p;
    const share = Math.max(2000000, Math.floor((TOTAL * p.cells) / Math.max(1, areaLeft)));
    areaLeft -= p.cells;
    const budget = new Budget(TOTAL, ledger.used, share);
    budget.used = ledger.used;
    const b = new Uint8Array(p.cells);
    try {
      search(p, b, budget, 0, null);
    } catch {
      // an answer in the right format beats none, whatever happened
    }
    ledger.used = budget.used;
    mkdirSync(`${OUT}/${item.id}`, { recursive: true });
    writeFileSync(`${OUT}/${item.id}/solution.txt`, render(p, b));
    console.log(
      `${item.id} ${p.w}x${p.h} units ${budget.used - (budget.start)} solved ${solved(p, b) ? 1 : 0} valid ${valid(p, b) ? 1 : 0}`,
    );
  }
}

main();
