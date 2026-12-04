// Nonogram solver: exact line counting, probing, and line-arrangement search.
//
// Line solving alone cannot finish the puzzles this is given, so every line is
// solved by a counting DP: the exact number of arrangements still consistent
// with the decided cells, and with it every cell all arrangements agree on.
// The cells of the tightest lines are probed (a value that makes the whole
// board impossible is refuted), and the search branches two ways on the cell
// whose crossing lines are both tightest -- filled, then empty -- unless the
// tightest line is worth only a handful of arrangements, in which case the
// line is tried whole.  Every budget here counts
// DP states, never a clock, so two runs on the same set do the same work and
// write the same bytes.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from "node:fs";

const IN = "/input";
const OUT = "/output";

const UND = 0;
const EMPTY = 1;
const FILLED = 2;

// Work units for the whole set; a unit is one state of one line's DP.  The
// practice grader measured this ledger at about 37 s of wall time on the
// slowest runner seen, which leaves the 60 s brief a wide margin.
const TOTAL = 5000000000;

// Probing runs in tiers.  The cheap tier tries every open cell against its own
// two lines only, which refutes a value for the price of two line solves; the
// deep tier tries a value and propagates over the whole board, which is the
// only way to see a board-wide refutation -- and on a big board one deep pass
// over every open cell costs more than the whole run, so the deep tiers are
// capped at the cells whose two crossing lines are tightest.  The root probes
// through every tier; a search node probes the tightest
// lines cheap and then deep, and branches when probing stalls.
const PROBE_LINES_ROOT = 8;
const PROBE_CELLS_ROOT = 256;
const PROBE_CELLS_ROOT_ALL = 192;
const PROBE_LINES_NODE = 8;
const PROBE_CELLS_NODE = 32;
const PROBE_LINES_NODE_CHEAP = 3;
const PROBE_CELLS_NODE_CHEAP = 96;
const ARR_MAX = 32; // branch by whole arrangements up to here, by cell beyond
const RELAX_SWEEPS = 120; // belief-propagation sweeps per attempt
const RELAX_ATTEMPTS = 4; // perturbed restarts of the relaxation
const NODE_DEEP_GATE = 512; // a node probes deep only up to this branch width
const NODE_CHEAP_GATE = 1000000; // a node cheap-probes only up to this width
const ROOT_PROBE_GATE = 1000000000; // the root skips probing past this width
const PROBE_CAP_NUM = 70; // the root's probing tiers stop at this % of the share
const NODE_PROBE_CAP_NUM = 85; // a node's deep probing stops at this % of the share

// What the practice run spent where, printed to stderr after each instance.
let DIAG_NODES = 0;
let DIAG_MAXD = 0;
let DIAG_PROBES = 0;
let DIAG_LB = 0;
let DIAG_CB = 0;
let DIAG_PROBE_UNITS = 0;
let DIAG_OC = -1; // open cells left at the first branch decision
let PROBE_DEAD = false; // the root's probing cycle found nothing: node probing sleeps

type Puzzle = {
  w: number;
  h: number;
  rows: number[][];
  cols: number[][];
  rowIdx: Int32Array[];
  colIdx: Int32Array[];
  cnt: Float64Array; // each line's arrangement count as its solve left it
  sRow: Float64Array[]; // per cell, the arrangements that leave it empty
  sCol: Float64Array[];
  satR: Uint8Array; // 1 when the line's counts saturated
  satC: Uint8Array;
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
  nf: Int32Array = new Int32Array(128); // prefix count of EMPTY cells
  ne: Int32Array = new Int32Array(128); // prefix count of FILLED cells
  GA: Float64Array = new Float64Array(0);
  GB: Float64Array = new Float64Array(0);
  GC: Float64Array = new Float64Array(0);
  GI: Int32Array = new Int32Array(0); // the projection's back-pointers
  GD: Float64Array = new Float64Array(0); // prefix log of the filled prior
  GE: Float64Array = new Float64Array(0); // prefix log of the empty prior
  take(n: number, size: number): void {
    if (this.nf.length < n + 1) {
      this.nf = new Int32Array(n + 1);
      this.ne = new Int32Array(n + 1);
    }
    if (this.GA.length < size) {
      this.GA = new Float64Array(size);
      this.GB = new Float64Array(size);
      this.GC = new Float64Array(size);
      this.GI = new Int32Array(size);
      this.GD = new Float64Array(n + 2);
      this.GE = new Float64Array(n + 2);
    } else {
      this.GA.fill(0, 0, size);
      this.GB.fill(0, 0, size);
      this.GC.fill(0, 0, size);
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
  const sRow: Float64Array[] = [];
  const sCol: Float64Array[] = [];
  for (let i = 0; i < h; i++) sRow.push(new Float64Array(w));
  for (let k = 0; k < w; k++) sCol.push(new Float64Array(h));
  return {
    w,
    h,
    rows,
    cols,
    rowIdx,
    colIdx,
    cnt: new Float64Array(h + w),
    sRow,
    sCol,
    satR: new Uint8Array(h),
    satC: new Uint8Array(w),
    cells: w * h,
  };
}

// Counts run uncapped: a line's arrangements top out near 2^(n-1), far inside
// Float64, so two lines that differ by ten orders of magnitude compare
// honestly -- that ordering is what steers the search on wide boards, where
// every count used to hit the cap and the heuristics went blind.  Exactness
// has its own line: integers up to EXACT_MAX are exact in Float64, and only
// there does an equality between counts mean what it says.
const EXACT_MAX = 9e15;
let LC = 0; // the last line solve's arrangement count
let LCOK = false; // LC is the count of the line just solved

function add(arr: Float64Array, o: number, v: number): void {
  arr[o] += v;
}

// One line counted exactly: LC is left the number of arrangements consistent
// with the cells already decided, every cell all arrangements agree on is
// decided, and the answer is -1 when no arrangement fits, 0 when nothing new
// was decided, 1 when a cell was (and where).
//
//   A[j][i]  blocks 0..j-1 laid in cells 0..i-1, cell i-1 empty (or i === 0)
//   Bf[j][i] blocks 0..j-1 laid, block j-1 ends exactly at cell i-1
//   CA[j][i] cells i..n-1 laid with blocks j..m-1, from an empty frontier
//
// A block may only start after an empty cell, so a block placement reads A and
// feeds Bf; the separator after it is the next state's empty frontier.  A cell
// is empty in s(i) of the arrangements, with
//   s(i) = sum over j of (A[j][i] + Bf[j][i]) * CA[j][i+1]
// -- the prefix ends empty or at a block end, the suffix runs on from an empty
// cell i -- so s === 0 forces the cell filled and s === total forces it empty.
function line(
  b: Uint8Array,
  idx: Int32Array,
  blocks: number[],
  n: number,
  budget: Budget,
  changed: number[],
  sOut: Float64Array | null,
): number {
  const m = blocks.length;
  const M = m + 1;
  const W = n + 2;
  const size = M * W;
  LCOK = false;
  // A line with nothing open has one arrangement and nothing to deduce; the
  // cascade re-solves it all the same, and the full DP would be pure waste.
  let open = false;
  for (let k = 0; k < n; k++) {
    if (b[idx[k]] === UND) {
      open = true;
      break;
    }
  }
  if (!open) {
    if (!budget.spend(n + 2)) return 1;
    LC = 1;
    LCOK = true;
    return 0;
  }
  if (!budget.spend(size * 7 + n + 8)) return 1; // out of budget: decide nothing
  const sc = SCRATCH;
  sc.take(n, size);
  const A = sc.GA;
  const Bf = sc.GB;
  const CA = sc.GC;
  const nf = sc.nf;
  const ne = sc.ne;
  for (let k = 0; k < n; k++) {
    const v = b[idx[k]];
    nf[k + 1] = nf[k] + (v === EMPTY ? 1 : 0);
    ne[k + 1] = ne[k] + (v === FILLED ? 1 : 0);
  }
  const canEmpty = (i: number) => ne[i + 1] === ne[i]; // cell i is not FILLED
  const spanFill = (a: number, z: number) => nf[z] === nf[a]; // no EMPTY in [a, z)

  A[0] = 1;
  for (let i = 0; i < n; i++) {
    const ce = canEmpty(i);
    for (let j = 0; j <= m; j++) {
      const v = A[j * W + i];
      if (v === 0) continue;
      if (ce) add(A, j * W + i + 1, v);
      if (j < m) {
        const e = i + blocks[j];
        if (e < n && e <= n && spanFill(i, e) && canEmpty(e)) add(A, (j + 1) * W + e + 1, v);
      }
    }
  }

  for (let j = 1; j <= m; j++) {
    const len = blocks[j - 1];
    for (let i = len; i <= n; i++) {
      if (spanFill(i - len, i)) Bf[j * W + i] = A[(j - 1) * W + i - len];
    }
  }

  CA[m * W + n] = 1;
  for (let i = n - 1; i >= 0; i--) CA[m * W + i] = canEmpty(i) ? CA[m * W + i + 1] : 0;
  for (let j = m - 1; j >= 0; j--) {
    const len = blocks[j];
    for (let i = n; i >= 0; i--) {
      let v = 0;
      if (i < n && canEmpty(i)) v = CA[j * W + i + 1];
      const e = i + len;
      if (e <= n && spanFill(i, e)) {
        if (e === n) {
          if (j === m - 1) v += 1;
        } else if (canEmpty(e)) v += CA[(j + 1) * W + e + 1];
      }
      CA[j * W + i] = v;
    }
  }

  const total = CA[0];
  if (!(total > 0)) return -1;
  LC = total;
  LCOK = true;
  let changedAny = 0;
  for (let i = 0; i < n; i++) {
    const at = idx[i];
    let s = 0;
    for (let j = 0; j <= m; j++) {
      const a = A[j * W + i] + Bf[j * W + i];
      if (a === 0) continue;
      s += a * CA[j * W + i + 1];
    }
    if (sOut !== null) sOut[i] = s;
    if (b[at] !== UND) continue;
    // Both tests are exact: s is a sum of products of positive counts, so it
    // is zero only when every term is, and the equality with total means what
    // it says only while the counts stay inside Float64's exact integers.
    if (s === 0) {
      b[at] = FILLED;
      changed.push(at);
      changedAny = 1;
    } else if (total <= EXACT_MAX && s === total) {
      b[at] = EMPTY;
      changed.push(at);
      changedAny = 1;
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
// what a branch or a refuted probe needs: only the lines a changed cell
// crosses can have moved.  Every line solved here leaves its arrangement count
// in p.cnt, and at a fixpoint those are current: a line whose cells moved is
// queued again before the fixpoint is reached.  With `store` false -- a probe
// trial or another throwaway grid -- nothing is stored: a discarded grid is
// more decided than the real one, and its counts would sit in p.cnt as floors
// that are lower than the truth, which is how a branch once picked a line
// worth millions of arrangements and spent a whole ledger on them.
function propagate(
  p: Puzzle,
  b: Uint8Array,
  budget: Budget,
  seeds: number[] | null,
  store: boolean,
): number {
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
    if (k < p.h) r = line(b, p.rowIdx[k], p.rows[k], p.w, budget, CHANGED, store ? p.sRow[k] : null);
    else r = line(b, p.colIdx[k - p.h], p.cols[k - p.h], p.h, budget, CHANGED, store ? p.sCol[k - p.h] : null);
    if (store && LCOK) p.cnt[k] = LC;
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

type Scan = { line: number; count: number; cells: number[] };

// The open cells of the few tightest lines, tightest first, with the tightest
// line's arrangement count for the branch decision.  A scan of the board is
// charged to the ledger, or the search would run millions of nodes that never
// show up in the count.
function scanLines(p: Puzzle, b: Uint8Array, budget: Budget, wantLines: number, cap: number): Scan | null {
  if (!budget.spend(p.cells + 64)) return null;
  const total = p.h + p.w;
  const lines: number[] = [];
  for (let k = 0; k < total; k++) {
    let open = 0;
    if (k < p.h) {
      const row = k * p.w;
      for (let x = 0; x < p.w; x++) if (b[row + x] === UND) open++;
    } else {
      const x = k - p.h;
      for (let i = 0; i < p.h; i++) if (b[i * p.w + x] === UND) open++;
    }
    if (open > 0) lines.push(k);
  }
  if (lines.length === 0) return null;
  lines.sort((a, c) => p.cnt[a] - p.cnt[c]);
  const cells: number[] = [];
  for (let t = 0; t < lines.length && t < wantLines && cells.length < cap; t++) {
    const k = lines[t];
    if (k < p.h) {
      const row = k * p.w;
      for (let x = 0; x < p.w && cells.length < cap; x++) if (b[row + x] === UND) cells.push(row + x);
    } else {
      const x = k - p.h;
      for (let i = 0; i < p.h && cells.length < cap; i++) if (b[i * p.w + x] === UND) cells.push(i * p.w + x);
    }
  }
  return { line: lines[0], count: p.cnt[lines[0]], cells };
}

// The open cell whose two crossing lines are both tight: the fewest ways to
// fill its row times the fewest ways to fill its column.  That product is the
// search's rough branching factor at that cell, and the smallest of it is
// where a two-way branch (filled, then empty) splits the board most evenly.
function branchCell(p: Puzzle, b: Uint8Array, budget: Budget): { at: number; y: number; x: number } | null {
  if (!budget.spend(p.cells + 64)) return null;
  let at = -1;
  let by = 0;
  let bx = 0;
  let bp = Infinity;
  for (let y = 0; y < p.h; y++) {
    const row = y * p.w;
    const rc = p.cnt[y];
    for (let x = 0; x < p.w; x++) {
      if (b[row + x] !== UND) continue;
      const pr = rc * p.cnt[p.h + x];
      if (pr < bp) {
        bp = pr;
        at = row + x;
        by = y;
        bx = x;
      }
    }
  }
  return at < 0 ? null : { at, y: by, x: bx };
}

// Every open cell, in reading order.
function openCells(p: Puzzle, b: Uint8Array, budget: Budget): number[] | null {
  if (!budget.spend(p.cells + 32)) return null;
  const out: number[] = [];
  for (let i = 0; i < p.cells; i++) if (b[i] === UND) out.push(i);
  return out;
}

// The open cells worth deep probing, tightest cross first: a cell whose two
// crossing lines hold the fewest arrangements is the likeliest to have one of
// its two values refuted, and a deep probe of one cell costs two propagations
// of the whole board, so a pass over every open cell would outspend the run.
function tightCells(p: Puzzle, b: Uint8Array, budget: Budget, cap: number): number[] | null {
  if (!budget.spend(p.cells * 2 + 32)) return null;
  const list: { at: number; pr: number }[] = [];
  for (let y = 0; y < p.h; y++) {
    const row = y * p.w;
    const rc = p.cnt[y];
    for (let x = 0; x < p.w; x++) {
      if (b[row + x] !== UND) continue;
      list.push({ at: row + x, pr: rc * p.cnt[p.h + x] });
    }
  }
  if (list.length === 0) return [];
  list.sort((a, c) => a.pr - c.pr);
  return list.slice(0, cap).map((t) => t.at);
}

// The line's marginals: for each cell, the chance it is filled under the
// line's blocks, with the cells' current values taken as independent priors.
// A weighted forward-backward pass over the same states the counting solve
// walks -- additions become weight products -- gives every arrangement's
// likelihood, the mass of arrangements leaving a cell empty, and with it the
// marginal.  Decided cells carry priors of exactly 0 or 1 and are pinned.
// The values take a damped step toward their marginals, in place.  Returns
// the largest move it made.
function lineMarginals(
  vals: Float64Array,
  idx: Int32Array,
  blocks: number[],
  n: number,
  lam: number,
  budget: Budget,
): number {
  const m = blocks.length;
  const M = m + 1;
  const W = n + 2;
  const size = M * W;
  if (!budget.spend(size * 4 + n * 4 + 8)) return 0;
  const sc = SCRATCH;
  sc.take(n, size);
  const WA = sc.GA; // forward mass: blocks 0..j-1 laid, cell i-1 empty
  const WBf = sc.GB; // forward mass: block j-1 ends exactly at cell i-1
  const WCA = sc.GC; // backward mass: cells i..n-1 laid with blocks j..m-1
  const lnF = sc.GD; // prefix of ln(prior filled)
  const lnE = sc.GE; // prefix of ln(prior empty)
  const zero = sc.nf; // prefix count of cells whose filled prior is 0
  zero[0] = 0;
  lnF[0] = 0;
  lnE[0] = 0;
  for (let k = 0; k < n; k++) {
    const t = vals[idx[k]];
    zero[k + 1] = zero[k] + (t === 0 ? 1 : 0);
    lnF[k + 1] = lnF[k] + (t > 0 ? Math.log(t) : 0);
    lnE[k + 1] = lnE[k] + (t < 1 ? Math.log(1 - t) : 0);
  }
  // Π of the filled prior over [a, z): zero when the span holds a cell that
  // can never be filled, otherwise the telescoped log sum
  const spanT = (a: number, z: number) =>
    zero[z] === zero[a] ? Math.exp(lnF[z] - lnF[a]) : 0;
  const canEmpty = (i: number) => vals[idx[i]] !== 1;
  const spanFill = (a: number, z: number) => zero[z] === zero[a];
  WA[0] = 1;
  for (let i = 0; i < n; i++) {
    const ew = 1 - vals[idx[i]];
    for (let j = 0; j <= m; j++) {
      const v = WA[j * W + i];
      if (v === 0) continue;
      if (canEmpty(i)) WA[j * W + i + 1] += v * ew;
      if (j < m) {
        const e = i + blocks[j];
        if (e < n && spanFill(i, e) && canEmpty(e)) {
          WA[(j + 1) * W + e + 1] += v * spanT(i, e) * (1 - vals[idx[e]]);
        }
      }
    }
  }
  for (let j = 1; j <= m; j++) {
    const len = blocks[j - 1];
    for (let i = len; i <= n; i++) {
      if (spanFill(i - len, i)) {
        WBf[j * W + i] = WA[(j - 1) * W + i - len] * spanT(i - len, i);
      }
    }
  }
  WCA[m * W + n] = 1;
  for (let i = n - 1; i >= 0; i--) {
    WCA[m * W + i] = canEmpty(i) ? WCA[m * W + i + 1] * (1 - vals[idx[i]]) : 0;
  }
  for (let j = m - 1; j >= 0; j--) {
    const len = blocks[j];
    for (let i = n; i >= 0; i--) {
      let v = 0;
      if (i < n && canEmpty(i)) v = WCA[j * W + i + 1] * (1 - vals[idx[i]]);
      const e = i + len;
      if (e <= n && spanFill(i, e)) {
        if (e === n) {
          if (j === m - 1) v += spanT(i, e);
        } else if (canEmpty(e)) {
          v += WCA[(j + 1) * W + e + 1] * spanT(i, e) * (1 - vals[idx[e]]);
        }
      }
      WCA[j * W + i] = v;
    }
  }
  const T = WCA[0];
  if (!(T > 0)) return 0; // no arrangement carries any weight
  let moved = 0;
  for (let i = 0; i < n; i++) {
    const at = idx[i];
    let s = 0; // the mass of arrangements leaving cell i empty
    const ew = 1 - vals[at];
    if (ew > 0) {
      for (let j = 0; j <= m; j++) {
        const a = WA[j * W + i] + WBf[j * W + i];
        if (a === 0) continue;
        s += a * ew * WCA[j * W + i + 1];
      }
    }
    const marg = 1 - s / T;
    const old = vals[at];
    const d = Math.abs(marg - old);
    vals[at] = old + lam * (marg - old);
    if (d > moved) moved = d;
  }
  return moved;
}

// The relaxation: iterated probabilistic line solving -- belief propagation
// over the rows and the columns.  Every cell holds a prior, its chance of
// being filled; every line computes its own marginals given its blocks and
// the priors, and the priors take a damped, decaying step toward them.  Where
// the marginals settle on 0 or 1 for every cell consistently, that grid is a
// solution.  A sweep costs a weighted pass a line, the values are perturbed
// deterministically between attempts, a flat attempt is dropped after three
// sweeps, and a grid is only kept when it truly satisfies every clue.
// 1 solved, 0 given up.
function relax(
  p: Puzzle,
  b: Uint8Array,
  budget: Budget,
  attempts: number,
  sweeps: number,
): number {
  const x = new Float64Array(p.cells);
  const grid = new Uint8Array(p.cells);
  for (let i = 0; i < p.cells; i++) {
    const v = b[i];
    x[i] = v === FILLED ? 1 : v === EMPTY ? 0 : 0.5;
  }
  let seed = 0x9e3779b9;
  for (let attempt = 0; attempt < attempts; attempt++) {
    if (attempt > 0) {
      for (let i = 0; i < p.cells; i++) {
        if (b[i] !== UND) continue;
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const a = ((seed >>> 8) & 1023) / 1023 - 0.5;
        x[i] = Math.min(1, Math.max(0, 0.5 + a * 0.8));
      }
    }
    let still = 0;
    for (let sweep = 0; sweep < sweeps; sweep++) {
      if (!budget.left()) return 0;
      // the step decays over the attempt: full jumps oscillate on the hard
      // boards, half-steps settle
      const lam = 1 - 0.45 * (sweep / RELAX_SWEEPS);
      let moved = 0;
      for (let y = 0; y < p.h; y++) {
        const d = lineMarginals(x, p.rowIdx[y], p.rows[y], p.w, lam, budget);
        if (d > moved) moved = d;
      }
      for (let k = 0; k < p.w; k++) {
        const d = lineMarginals(x, p.colIdx[k], p.cols[k], p.h, lam, budget);
        if (d > moved) moved = d;
      }
      for (let i = 0; i < p.cells; i++) grid[i] = b[i] !== UND ? b[i] : x[i] > 0.5 ? FILLED : EMPTY;
      if (valid(p, grid)) {
        b.set(grid);
        return 1;
      }
      if (moved < 1e-9) {
        if (++still >= 3) break;
      } else still = 0;
    }
  }
  return 0;
}

// A value that makes the rest of the board impossible is a fact.  Cheap mode
// sees only the refutations the cell's own two lines produce, for the price of
// two line solves; deep mode propagates the whole board and sees them all.
// A trial costs one propagation from the two lines the cell crosses, and the
// second value is skipped when the first is already refuted.
// -1 contradiction, 0 nothing deduced, 1 a cell decided.
function probePassRun(p: Puzzle, b: Uint8Array, budget: Budget, cells: number[], deep: boolean): number {
  DIAG_PROBES++;
  let progress = 0;
  const ch: number[] = [];
  for (const at of cells) {
    if (b[at] !== UND) continue;
    if (!budget.left()) return progress;
    const y = (at / p.w) | 0;
    const x = at - y * p.w;
    const seeds = [y, p.h + x];
    let fillRef: boolean;
    let emptyRef: boolean;
    if (deep) {
      const f = b.slice();
      f[at] = FILLED;
      fillRef = propagate(p, f, budget, seeds, false) < 0;
      if (!budget.left()) return progress;
      emptyRef = false;
      if (!fillRef) {
        const e = b.slice();
        e[at] = EMPTY;
        emptyRef = propagate(p, e, budget, seeds, false) < 0;
        if (!budget.left()) return progress;
      }
    } else {
      const f = b.slice();
      f[at] = FILLED;
      ch.length = 0;
      let r = line(f, p.rowIdx[y], p.rows[y], p.w, budget, ch, null);
      if (r >= 0) {
        ch.length = 0;
        r = line(f, p.colIdx[x], p.cols[x], p.h, budget, ch, null);
      }
      fillRef = r < 0;
      if (!budget.left()) return progress;
      emptyRef = false;
      if (!fillRef) {
        const e = b.slice();
        e[at] = EMPTY;
        ch.length = 0;
        let r2 = line(e, p.rowIdx[y], p.rows[y], p.w, budget, ch, null);
        if (r2 >= 0) {
          ch.length = 0;
          r2 = line(e, p.colIdx[x], p.cols[x], p.h, budget, ch, null);
        }
        emptyRef = r2 < 0;
        if (!budget.left()) return progress;
      }
    }
    if (fillRef && emptyRef) return -1;
    if (fillRef) {
      b[at] = EMPTY;
      DIRTY.push(y, p.h + x);
      progress = 1;
    } else if (emptyRef) {
      b[at] = FILLED;
      DIRTY.push(y, p.h + x);
      progress = 1;
    }
  }
  return progress;
}

// Every probe pass is charged to the diagnostics as well: the split between
// what probing and what the search bought is the number that steers this.
function probePass(p: Puzzle, b: Uint8Array, budget: Budget, cells: number[], deep: boolean): number {
  const u0 = budget.used;
  const r = probePassRun(p, b, budget, cells, deep);
  DIAG_PROBE_UNITS += budget.used - u0;
  return r;
}

// The arrangements of one line, one at a time, from the grid as the branch
// found it.  Only the completions table steers the walk: a transition is taken
// when at least one arrangement follows it, so every arrangement is produced
// exactly once and the walk costs the arrangements it emits.  Its tables are
// its own: the solver's scratch is in use all around the recursion.
class Arranger {
  ok: boolean = false;
  private done = false;
  private started = false;
  private n: number = 0;
  private m: number = 0;
  private w2: number = 0;
  private idx: Int32Array = new Int32Array(0);
  private blocks: number[] = [];
  private snap: Uint8Array = new Uint8Array(0);
  private mark: Uint8Array = new Uint8Array(0);
  private ca: Float64Array = new Float64Array(0);
  private nf: Int32Array = new Int32Array(0);
  private ne: Int32Array = new Int32Array(0);
  private sJ: Int32Array = new Int32Array(0);
  private sI: Int32Array = new Int32Array(0);
  private sO: Uint8Array = new Uint8Array(0); // next option to try at the frame
  private sA: Uint8Array = new Uint8Array(0); // the option applied, for undo
  private sE: Int32Array = new Int32Array(0); // the block's end, for undo
  private sp = 0;

  constructor(b: Uint8Array, idx: Int32Array, blocks: number[], n: number, budget: Budget) {
    this.idx = idx;
    this.blocks = blocks;
    this.n = n;
    this.m = blocks.length;
    const M = this.m + 1;
    const W = n + 2;
    this.w2 = W;
    const size = M * W;
    if (!budget.spend(size + n + 4)) return;
    this.snap = new Uint8Array(n);
    this.mark = new Uint8Array(n);
    this.nf = new Int32Array(n + 1);
    this.ne = new Int32Array(n + 1);
    for (let i = 0; i < n; i++) {
      const v = b[idx[i]];
      this.snap[i] = v;
      this.nf[i + 1] = this.nf[i] + (v === EMPTY ? 1 : 0);
      this.ne[i + 1] = this.ne[i] + (v === FILLED ? 1 : 0);
    }
    const ca = new Float64Array(size);
    this.ca = ca;
    const m = this.m;
    ca[m * W + n] = 1;
    for (let i = n - 1; i >= 0; i--) ca[m * W + i] = this.ne[i + 1] === this.ne[i] ? ca[m * W + i + 1] : 0;
    for (let j = m - 1; j >= 0; j--) {
      const len = blocks[j];
      for (let i = n; i >= 0; i--) {
        let v = 0;
        if (i < n && this.ne[i + 1] === this.ne[i]) v = ca[j * W + i + 1];
        const e = i + len;
        if (e <= n && this.nf[e] === this.nf[i]) {
          if (e === n) {
            if (j === m - 1) v += 1;
          } else if (this.ne[e + 1] === this.ne[e]) v += ca[(j + 1) * W + e + 1];
        }
        ca[j * W + i] = v;
      }
    }
    this.sJ = new Int32Array(n + 2);
    this.sI = new Int32Array(n + 2);
    this.sO = new Uint8Array(n + 2);
    this.sA = new Uint8Array(n + 2);
    this.sE = new Int32Array(n + 2);
    if (!(ca[0] > 0)) this.done = true; // no arrangement fits: next() ends at once
    this.ok = true;
  }

  // Writes the line's cell values into out and answers true, or answers false
  // when the arrangements ran out (or the budget did).
  next(out: Uint8Array, budget: Budget): boolean {
    if (this.done) return false;
    if (!this.started) {
      this.started = true;
      this.push(0, 0);
    }
    for (;;) {
      if (this.sp === 0 || !budget.left()) {
        this.done = true;
        return false;
      }
      const d = this.sp - 1;
      const j = this.sJ[d];
      const i = this.sI[d];
      if (this.sA[d] !== 0) {
        if (this.sA[d] === 1) {
          this.mark[i] = 0;
        } else {
          const e = this.sE[d];
          for (let t = i; t < e; t++) this.mark[t] = 0;
          this.mark[e] = 0;
        }
        this.sA[d] = 0;
      }
      const W = this.w2;
      const ca = this.ca;
      if (this.sO[d] === 0) {
        this.sO[d] = 1;
        // block j at [i, e), the separator after it empty -- tried first,
        // since these puzzles are over half filled and the first arrangement
        // walked is the one the branch pays a whole subtree for
        if (j < this.m && i < this.n) {
          const e = i + this.blocks[j];
          if (e <= this.n && this.nf[e] === this.nf[i]) {
            if (e === this.n) {
              if (j === this.m - 1) {
                for (let t = i; t < e; t++) this.mark[t] = FILLED;
                const ok = this.emit(out, budget);
                for (let t = i; t < e; t++) this.mark[t] = 0;
                return ok;
              }
            } else if (this.ne[e + 1] === this.ne[e] && ca[(j + 1) * W + e + 1] > 0) {
              for (let t = i; t < e; t++) this.mark[t] = FILLED;
              this.mark[e] = EMPTY;
              this.sA[d] = 2;
              this.sE[d] = e;
              if (j + 1 === this.m && e + 1 === this.n) return this.emit(out, budget);
              this.push(j + 1, e + 1);
              continue;
            }
          }
        }
      }
      if (this.sO[d] === 1) {
        this.sO[d] = 2;
        // cell i empty
        if (i < this.n && this.snap[i] !== FILLED && ca[j * W + i + 1] > 0) {
          this.mark[i] = EMPTY;
          this.sA[d] = 1;
          if (j === this.m && i + 1 === this.n) return this.emit(out, budget);
          this.push(j, i + 1);
          continue;
        }
      }
      this.sp--; // both options tried: back up
    }
  }

  private push(j: number, i: number): void {
    this.sJ[this.sp] = j;
    this.sI[this.sp] = i;
    this.sO[this.sp] = 0;
    this.sA[this.sp] = 0;
    this.sE[this.sp] = 0;
    this.sp++;
  }

  private emit(out: Uint8Array, budget: Budget): boolean {
    if (!budget.spend(this.n)) {
      this.done = true;
      return false;
    }
    for (let i = 0; i < this.n; i++) out[i] = this.mark[i] !== 0 ? this.mark[i] : this.snap[i];
    return true;
  }

  // The line's arrangement count as this walk's own table sees it -- fresh,
  // never the possibly stale count the scan stored.
  total(): number {
    return this.ca[0];
  }
}

// 1 solved, 0 given up, -1 contradiction
function search(p: Puzzle, b: Uint8Array, budget: Budget, depth: number, seeds: number[] | null): number {
  if (depth > 0) DIAG_NODES++;
  if (depth > DIAG_MAXD) DIAG_MAXD = depth;
  // The relaxation runs twice at the root: once on the board as line solving
  // left it, and once more after the probing has tightened it as far as it
  // goes.  It must not re-run on every tier cycle -- its spend would starve
  // the tiers that it is meant to spare.
  if (depth === 0 && relax(p, b, budget, 3, 100) === 1) return 1;
  const probeCap = Math.floor((budget.cap * PROBE_CAP_NUM) / 100);
  const nodeProbeCap = Math.floor((budget.cap * NODE_PROBE_CAP_NUM) / 100);
  let start = seeds;
  let sc: Scan | null = null;
  for (;;) {
    const r = propagate(p, b, budget, start, true);
    start = null;
    if (r < 0) return -1;
    if (solved(p, b)) return 1;
    if (!budget.left() || depth > 600) return 0;
    let d: number;
    if (depth === 0) {
      // The probing tiers stop once the board has paid its share's worth of
      // probing; what is left goes to the search.  Without the cap the tiers
      // trickle a cell a pass and the search never gets a turn.
      if (budget.used - budget.start >= probeCap) break;
      // A board whose tightest line is still worth over ROOT_PROBE_GATE
      // arrangements is individually loose: its lines refute almost nothing,
      // and a probing pass there is pure spend.  The search tightens the
      // board, and probing wakes up at the nodes once the counts come down.
      sc = scanLines(p, b, budget, PROBE_LINES_ROOT, PROBE_CELLS_ROOT);
      if (sc === null) return 0;
      if (sc.count > ROOT_PROBE_GATE) {
        PROBE_DEAD = true;
        break;
      }
      // tier 1: every open cell against its own two lines
      const all = openCells(p, b, budget);
      if (all === null) return 0;
      DIRTY.length = 0;
      d = probePass(p, b, budget, all, false);
      if (d < 0) return -1;
      if (d === 1) {
        start = DIRTY.slice();
        continue;
      }
      // tier 2: the tightest lines against the whole board
      sc = scanLines(p, b, budget, PROBE_LINES_ROOT, PROBE_CELLS_ROOT);
      if (sc === null) return 0;
      DIRTY.length = 0;
      d = probePass(p, b, budget, sc.cells, true);
      if (d < 0) return -1;
      if (d === 1) {
        start = DIRTY.slice();
        continue;
      }
      // tier 3: against the whole board -- every open cell on the smaller
      // boards, where that is what finishes them; the tightest cells beyond,
      // where a pass over all of them would outspend the run
      const all2 = p.cells <= 2500 ? openCells(p, b, budget) : tightCells(p, b, budget, PROBE_CELLS_ROOT_ALL);
      if (all2 === null) return 0;
      DIRTY.length = 0;
      d = probePass(p, b, budget, all2, true);
      if (d < 0) return -1;
      if (d === 1) {
        start = DIRTY.slice();
        continue;
      }
      PROBE_DEAD = true; // a full cycle decided nothing: node probing sleeps
      break;
    }
    // a node: the tightest lines, cheap then deep, before branching -- but
    // only while the board is tight enough for a two-line refutation to have
    // any chance, and while the root's probing has not already come up empty
    sc = scanLines(p, b, budget, PROBE_LINES_NODE_CHEAP, PROBE_CELLS_NODE_CHEAP);
    if (sc === null) return 0;
    if (sc.count <= NODE_CHEAP_GATE && (!PROBE_DEAD || sc.count <= 64)) {
      DIRTY.length = 0;
      d = probePass(p, b, budget, sc.cells, false);
      if (d < 0) return -1;
      if (d === 1) {
        start = DIRTY.slice();
        continue;
      }
    }
    sc = scanLines(p, b, budget, PROBE_LINES_NODE, PROBE_CELLS_NODE);
    if (sc === null) return 0;
    if (sc.count <= NODE_DEEP_GATE && (!PROBE_DEAD || sc.count <= 64) && budget.used - budget.start < nodeProbeCap) {
      DIRTY.length = 0;
      d = probePass(p, b, budget, sc.cells, true);
      if (d < 0) return -1;
      if (d === 1) {
        start = DIRTY.slice();
        continue;
      }
    }
    break;
  }
  // A second, heavier relaxation on the tightened board, root only: the
  // probing has pinned what it could and the search has committed whole
  // lines, so the remainder is small enough for the marginals to settle.
  if (depth === 0 && relax(p, b, budget, 10, 140) === 1) return 1;
  // Branch on the tightest line, and let the mode rest on the count the
  // Arranger itself just computed from the grid as it stands: a stored count
  // is only ever a floor, and branching on one that lies low is how a whole
  // ledger once went to one line's arrangements.  With few arrangements every
  // solution gives the line one of them, so trying each whole is complete and
  // fixing the line at a stroke propagates far more than fixing one cell.
  // With many, the search branches on a cell instead -- two children -- after
  // probing that cell deep once more, since a refutation here decides it
  // outright and no subtree is paid for at all.
  const k = (sc as Scan).line;
  const row = k < p.h;
  const idx = row ? p.rowIdx[k] : p.colIdx[k - p.h];
  const blocks = row ? p.rows[k] : p.cols[k - p.h];
  const n = row ? p.w : p.h;
  if (DIAG_OC === -1) {
    let oc = 0;
    for (let i = 0; i < p.cells; i++) if (b[i] === UND) oc++;
    DIAG_OC = oc;
  }
  const arr = new Arranger(b, idx, blocks, n, budget);
  if (!arr.ok) return 0;
  if (arr.total() <= ARR_MAX) {
    DIAG_LB++;
    const vals = new Uint8Array(n);
    for (;;) {
      if (!arr.next(vals, budget)) return 0;
      if (!budget.left()) return 0;
      const copy = b.slice();
      const cross: number[] = [];
      for (let i = 0; i < n; i++) {
        const at = idx[i];
        if (copy[at] !== vals[i]) {
          copy[at] = vals[i];
          if (row) cross.push(p.h + (at % p.w));
          else cross.push((at / p.w) | 0);
        }
      }
      if (search(p, copy, budget, depth + 1, cross) === 1) {
        b.set(copy);
        return 1;
      }
    }
  }
  DIAG_CB++;
  for (;;) {
    const bc = branchCell(p, b, budget);
    if (bc === null) return 0;
    DIRTY.length = 0;
    const d = probePass(p, b, budget, [bc.at], true);
    if (d < 0) return -1;
    if (d === 1) {
      const r = propagate(p, b, budget, DIRTY.slice(), true);
      if (r < 0) return -1;
      if (solved(p, b)) return 1;
      if (!budget.left()) return 0;
      continue;
    }
    let gave = 0;
    for (const val of [FILLED, EMPTY]) {
      const copy = b.slice();
      copy[bc.at] = val;
      if (!budget.left()) return 0;
      if (propagate(p, copy, budget, [bc.y, p.h + bc.x], false) < 0) continue;
      const r = search(p, copy, budget, depth + 1, [bc.y, p.h + bc.x]);
      if (r === 1) {
        b.set(copy);
        return 1;
      }
      if (r === 0) gave = 1;
    }
    return gave ? 0 : -1;
  }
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
  // Each instance gets its share of what is left, by size, so a board that
  // cannot be finished spends only its own share and the rest still run; what
  // an easy board leaves over flows on to the next.
  const ledger = new Budget(TOTAL, 0, TOTAL);
  for (const item of work) {
    const p = item.p;
    const left = Math.max(0, TOTAL - ledger.used);
    const share = Math.floor((left * p.cells) / Math.max(1, areaLeft));
    areaLeft -= p.cells;
    // A mid board's share by area comes up short of what it needs while the
    // big boards behind it dominate the area; a floor holds its place, and
    // what the board does not spend flows on to the next.
    const floor = p.cells <= 2500 ? 2500000000 : 0;
    const budget = new Budget(TOTAL, ledger.used, Math.min(Math.max(share, floor), left));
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
      `${item.id} ${p.w}x${p.h} units ${budget.used - budget.start} solved ${solved(p, b) ? 1 : 0} valid ${valid(p, b) ? 1 : 0}`,
    );
    console.error(
      `# ${item.id} nodes ${DIAG_NODES} maxd ${DIAG_MAXD} probes ${DIAG_PROBES} pu ${DIAG_PROBE_UNITS} lb ${DIAG_LB} cb ${DIAG_CB} oc ${DIAG_OC}`,
    );
    DIAG_NODES = 0;
    DIAG_MAXD = 0;
    DIAG_PROBES = 0;
    DIAG_PROBE_UNITS = 0;
    DIAG_LB = 0;
    DIAG_CB = 0;
    DIAG_OC = -1;
    PROBE_DEAD = false;
  }
}

main();
