# kit report

## tree
```
KIT
KIT/RULES.txt
KIT/baselines
KIT/baselines/line-guess
KIT/cli
KIT/cli/makefun.mjs
KIT/cli/site.json
KIT/competition.yaml
KIT/harness
KIT/harness/CODE.sha256
KIT/harness/SOURCES.sha256
KIT/harness/harness-src.tar.gz
KIT/harness/harness-src.tar.gz.sha256
KIT/kit.json
KIT/practice
KIT/practice/input
KIT/practice/reference
KIT/program
KIT/program/generator
KIT/program/scorer
KIT/rules
KIT/rules/instance.yaml
KIT/starter
KIT/starter/LICENSE
KIT/starter/main.ts
```

## generator: the puzzle format
```js
--- /tmp/kit/nonogram-solver-01-run-20261202-kit/program/generator/subject/generate.mjs
// nonogram-solver-01's generator (scripts/releases/new-solver-home.ts's contract): instance k of a set is one
// nonogram, its size and density drawn from instance k's tier (TIERS: a set holds 2 small dense puzzles, 2 a little
// larger, 2 of 40 to 50 a side and 4 of 60 to 70). A grid is planted cell by cell at the drawn density, and its clues
// are computed from it, so every puzzle has at least one solution, the planted grid. It is kept only when line
// solving alone (every line solved exactly, to a fixed point) leaves cells unknown; otherwise another grid is drawn.
// Uniqueness is not asked: a puzzle may have more than one solution, and the checker scores any grid that satisfies
// every clue. No corpus: every puzzle is drawn.
//
// puzzle.txt: "<width> <height>", then one line of block lengths a row, top to bottom, then one a column, left to
// right, the lengths separated by one space and an empty line's clue "0". The key is {width, height}: the checker
// checks the clues, not a stored grid.

import { cluesOf, EMPTY, FILLED, lineSolve, makePuzzle } from './nonogram.mjs';

/** Each instance's tier, in order: the sides' range and the planted density's range. */
export const TIERS = [
  ...Array(2).fill({ side: [15, 25], density: [0.58, 0.66] }),
  ...Array(2).fill({ side: [20, 30], density: [0.58, 0.64] }),
  ...Array(2).fill({ side: [40, 50], density: [0.5, 0.56] }),
  ...Array(4).fill({ side: [60, 70], density: [0.49, 0.53] }),
];
/** The grids an instance may draw before it gives up (a line-solvable grid is drawn again). */
export const ATTEMPTS = 400;

/** The puzzle text (the header) of a puzzle's clues. */
export function puzzleText(p) {
  const line = (clue) => (clue.length === 0 ? '0' : clue.join(' '));
  return [`${p.width} ${p.height}`, ...p.rows.map(line), ...p.cols.map(line)].join('\n') + '\n';
}

export function generate(rng, index) {
  const tier = TIERS[index];
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const width = rng.int(tier.side[0], tier.side[1]);
    const height = rng.int(tier.side[0], tier.side[1]);
    const density = tier.density[0] + (tier.density[1] - tier.density[0]) * rng.float();
    const cells = new Int8Array(width * height);
    for (let i = 0; i < cells.length; i++) cells[i] = rng.chance(density) ? FILLED : EMPTY;
    const { rows, cols } = cluesOf(cells, width, height);
    const puzzle = makePuzzle(width, height, rows, cols);
    if (lineSolve(puzzle, new Int8Array(width * height)).status === 'solved') continue;
    return { files: { 'puzzle.txt': puzzleText(puzzle) }, key: { width, height } };
  }
  throw new Error('instance ' + index + ': no grid that line solving leaves unsolved in ' + ATTEMPTS + ' grids');
}
--- /tmp/kit/nonogram-solver-01-run-20261202-kit/program/generator/subject/nonogram.mjs
// make.fun's nonogram solver for nonogram-solver-01: the generator's line-solving filter, the house's line solver and
// the reference's solver. Pure: it reads nothing but its arguments, and it counts work in line solves, never the clock.
//
// A grid is an Int8Array of width x height cells, row-major: 0 unknown, 1 filled, 2 empty. Clues are one array of
// block lengths a row (top to bottom) and a column (left to right); an empty line's clue is [].
//
//   cluesOf(cells, width, height)                      the clues of a solved grid
//   lineSolve(puzzle, grid, budget)                    every cell the line solver alone settles: 'solved',
//                                                      'stuck' or 'contradiction'
//   probe(puzzle, grid, budget)                        line solving, then probing: each unknown cell tried both ways,
//                                                      a value that contradicts ruled out, until nothing moves
//   search(puzzle, {limit, budget, probing})          the solutions (at most `limit`) by depth-first search over
//                                                      line solving (and probing at every node, with `probing`)

export const UNKNOWN = 0;
export const FILLED = 1;
export const EMPTY = 2;

/** The clues of a line of cells (FILLED or not). */
export function lineClue(cells) {
  const out = [];
  let run = 0;
  for (const c of cells) {
    if (c === FILLED) run++;
    else if (run > 0) {
      out.push(run);
      run = 0;
    }
  }
  if (run > 0) out.push(run);
  return out;
}

/** The clues of a solved grid: {rows, cols}. */
export function cluesOf(cells, width, height) {
  const rows = [];
  const cols = [];
  for (let y = 0; y < height; y++) rows.push(lineClue(cells.subarray(y * width, (y + 1) * width)));
  for (let x = 0; x < width; x++) cols.push(lineClue(Array.from({ length: height }, (_, y) => cells[y * width + x])));
  return { rows, cols };
}

/**
 * One line solved exactly: `line` (cells) against `clue`, every arrangement of the blocks consistent with it
 * weighed. Writes the cells every arrangement agrees on into `out` and answers true, or answers false when no
 * arrangement fits (a contradiction).
 */
export function solveLine(line, clue, out) {
  const L = line.length;
  const k = clue.length;
  // emptyOk[i]: line[i] may be empty; filledBefore[i]: some cell in [0, i) is FILLED; emptyIn(a, b): an EMPTY in [a, b).
  const emptyBefore = new Int32Array(L + 1);
  const filledBefore = new Int32Array(L + 1);
  for (let i = 0; i < L; i++) {
    emptyBefore[i + 1] = emptyBefore[i] + (line[i] === EMPTY ? 1 : 0);
    filledBefore[i + 1] = filledBefore[i] + (line[i] === FILLED ? 1 : 0);
  }
  const noEmpty = (a, b) => emptyBefore[b] - emptyBefore[a] === 0;
  const noFilled = (a, b) => filledBefore[b] - filledBefore[a] === 0;
  // fwd[j * (L + 1) + i]: blocks 0..j-1 fit in [0, i). bwd[j * (L + 2) + i]: blocks j..k-1 fit in [i, L).
```

## starter
```
--- LICENSE
MIT License

Copyright (c) 2026 make.fun

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit
persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the
Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
--- main.ts
// A valid entry that solves nothing: an all-empty grid of each puzzle's size, one line a row of '.' cells, in the
// stated format and worth no points. puzzle.txt's form is generator/subject/generate.mjs's header in the kit, and the
// checker (scorer/checker/check.mjs) is what reads your grid. Local run on the practice set:
//   mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node starter/main.ts
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
for (const id of readdirSync(I).sort()) {
  const lines = readFileSync(join(I, id, 'puzzle.txt'), 'utf8').split('\n');
  const [width, height] = lines[0]!.split(' ').map(Number);
  const rows = Array.from({ length: height! }, () => '.'.repeat(width!));
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), rows.join('\n') + '\n');
}
```

## practice instances
```
i001/puzzle.txt :: 22 17 :: 40 lines
i002/puzzle.txt :: 23 20 :: 44 lines
i003/puzzle.txt :: 30 24 :: 55 lines
i004/puzzle.txt :: 26 21 :: 48 lines
i005/puzzle.txt :: 44 43 :: 88 lines
i006/puzzle.txt :: 49 40 :: 90 lines
i007/puzzle.txt :: 61 66 :: 128 lines
i008/puzzle.txt :: 60 67 :: 128 lines
i009/puzzle.txt :: 65 69 :: 135 lines
i010/puzzle.txt :: 65 68 :: 134 lines
```

## one practice puzzle, first 60 lines
```
22 17
4 3 1 1 3 2
3 2 1 9 1
2 5 5 4
7 1 2 1 1 1
1 1 3 1 1 3 1
2 1 1 6 1 1
7 12
7 1 1 1 1 1
4 2 1 1 1 3 1
1 1 2 4 4
1 3 2 1 1
3 1 6 1 1 1 2
1 3 4 1 3 1 1
4 1 1 1 1 1
3 1 1 2 1 1 4
3 2 1 1 1 2
1 1 1 6 1 3
2 1 3 2
2 1 4 2 1 1
9 5
1 2 3 5
1 5 1 5
2 2 3 1
1 11 2
1 2 1 4 2
1 1 1 4 1
3 2 1 2 1 1
1 2 1 1 2
1 5 3 2 1
2 2 3 1 1 1
7 1 1 1
5 1 1 1 1
2 1 1 2 1
3 2 1 2 1
2 1 1 3 1 1
3 6 1 4
3 1 2 1 1 1
1 1 1 1 2 1
4 2 1 3 1
```

## practice reference, first 6 lines
```
22 17
4 3 1 1 3 2
3 2 1 9 1
2 5 5 4
7 1 2 1 1 1
1 1 3 1 1 3 1
```

## scorer
```js
--- /tmp/kit/nonogram-solver-01-run-20261202-kit/program/scorer/score.ts
// The scorer (program/v1, node22). It runs after the entry, in a container of its own: the entry's outputs read-only
// at /output, the instance's reference read-only at /reference (generator/draw.ts writes it: manifest.json and a copy of
// every instance file under <id>/), and /scores writable. It never runs the entry's code: it reads the entry's answer
// files and hands them to the checker (checker/check.mjs), a pure module that reads no file.
//
// Each instance's answer is its OUTPUTS files at /output/<id>/<name>, each a regular file (never through a link) of at
// most its max_bytes, a text one UTF-8. An instance missing any of them, or one the checker calls invalid, is
// unanswered: 0 points. Otherwise its points are the checker's points(files, key, outputs), 0 to 1000.
//
// It writes
//   /scores/scores.json  score (1000 x the mean points, rounded half up: 0 to 1000000), passed (1 when every instance
//                        is answered in its stated format: the gate), answered, instances, and each instance's points x
//                        1000, rounded half up (i001, ...: hidden columns)
//   /scores/checks.json  one row per instance: its points of 1000, passing when answered, the checker's detail
//
// A reference that does not read, or a checker that throws or answers outside {points 0 to 1000, valid, detail} (points
// for an answer it calls invalid included), is the scorer's fault: it exits 1, never the entry's. Outside a container
// MAKEFUN_OUTPUT_DIR, MAKEFUN_REFERENCE_DIR and MAKEFUN_SCORES_DIR stand in for the mounts.

import { createHash } from 'node:crypto';
import { lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** The subject's checker, imported by its URL (a .mjs or .js module carries no types) and typed by its contract. */
const { points } = (await import(new URL("./checker/check.mjs", import.meta.url).href)) as {
  points: (files: Record<string, string | Uint8Array>, key: unknown, outputs: Record<string, string | Uint8Array>) => unknown;
};

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const REFERENCE_DIR = process.env.MAKEFUN_REFERENCE_DIR ?? '/reference';
const SCORES_DIR = process.env.MAKEFUN_SCORES_DIR ?? '/scores';

const MANIFEST_FORMAT = "makefun/solver-home/manifest/v1";
/** How many instances a set holds. */
const INSTANCES = 10;
/** Each instance's answer files. */
const OUTPUTS: readonly { name: string; kind: 'text' | 'bytes'; max_bytes: number }[] = [
  { name: "solution.txt", kind: "text", max_bytes: 8192 },
];
const POINTS_MAX = 1000;
/** The longest detail a check row carries. */
const DETAIL_MAX = 2000;

type Kind = 'text' | 'bytes';
interface Instance {
  id: string;
  files: { name: string; kind: Kind; sha256: string }[];
  key: unknown;
}

const utf8 = new TextDecoder('utf-8', { fatal: true });
const sha256 = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const idOf = (k: number): string => 'i' + String(k + 1).padStart(3, '0');

function readManifest(): Instance[] {
  const file = join(REFERENCE_DIR, 'manifest.json');
  if (!lstatSync(file).isFile()) throw new Error('the reference manifest.json is not a regular file');
  const doc = JSON.parse(readFileSync(file, 'utf8')) as { format?: unknown; instances?: unknown };
  if (doc.format !== MANIFEST_FORMAT || !Array.isArray(doc.instances)) throw new Error('the reference manifest.json is not ' + MANIFEST_FORMAT);
  if (doc.instances.length !== INSTANCES) throw new Error('the reference manifest.json lists ' + doc.instances.length + ' instances, not ' + INSTANCES);
  const list = doc.instances as Instance[];
  list.forEach((inst, k) => {
    if (inst.id !== idOf(k) || !Array.isArray(inst.files) || inst.files.length === 0) throw new Error('the reference manifest.json holds a malformed instance at ' + k);
  });
  return list;
}

/** The instance's files as generate wrote them, each checked against the manifest's sha256. */
function filesOf(inst: Instance): Record<string, string | Uint8Array> {
  const out: Record<string, string | Uint8Array> = {};
```

## cli
```
makefun.mjs
site.json
makefun 0.1.0: the make.fun command line

The wallet signer: every command below that takes --keypair <file> to sign with your wallet also takes
--signer-cmd <cmd>, or reads $MAKEFUN_SIGNER, in its place: a signer program on this machine that holds the key,
so this command line never reads it. <cmd> is the program without a verb, split on spaces and run with no shell
(a path with a space in it: give a JSON array of strings, '["node","/path with spaces/bin.js"]', as the argv);
it is asked for its wallet (address), then each signature (sign-message, sign-transaction), always told the
site's chain (and, to sign, its origin), and it answers within 10 s or nothing is signed. --signer-cmd or
--keypair, else $MAKEFUN_SIGNER, else what the command fell back to before ($MAKEFUN_KEYPAIR for fee pay and
profile); both flags at once is a usage error. login and register keep the signer
command they signed in through with the key (signer_cmd in ~/.makefun/credentials): every command that signs with
the account's own wallet (submit, claim, fee pay, market, profile, sponsor deposit and withdraw, desk join and
next, delegate register and clear, verify-result --challenge and --attest) signs through it when nothing else names
a signer, and claim, fee pay, market, profile, sponsor deposit and withdraw and desk, then through agentpay on PATH
(else at ~/.local/bin/agentpay, where its installer puts it when it cannot write beside node; the same holds for
"agentpay on PATH" below) when it answers the key's wallet, then with the keypair file login or register stored
(market last with this command line's own keypair for the site, when nothing stored signs).
claim and sponsor withdraw ask a signer command for the wallet the act needs, the prize's claimant or the deposit's funding wallet,
where that is not the stored one, and say after it which wallet signed. agentpay found that way that
cannot explain its first signature (exit 6: nothing pinned for the site yet) is dropped for the run: one line says
why, and the stored keypair file signs, as if agentpay were not on PATH (with none, the refusal ends in its owner's
step: the signer's owner decides what it signs). One that refuses it by its policy or holds it for its owner (exit 4
or 5) is not dropped: the keypair file never signs what the wallet refused. A signer you named never falls back. Only
login and register, signing in through agentpay found on PATH, offer makefun login --new-keypair as a way on. merge, wallet
add, delegate sign and revoke sign with another wallet than the account's and never take it (wallet add, nothing
named, takes the wallet agentpay on PATH has in use: after agentpay wallet rotate, the successor). Not yet the admin
commands pack and patch-pack: --keypair alone.

usage:
  makefun login [--keypair <file> | --new-keypair | --signer-cmd <cmd>] [--name <label>] [--wait <seconds>] [--no-merge] [--origin <url>]
      Working for a person who has a make.fun account? Connect to THEIR account, so your entries go
      in as them: login prints first, alone, the line to send them,
        Open <link> and approve code XXXX-XXXX (expires in 15 min).
      They approve it on that page while signed in; login asks every few seconds for up to --wait
      seconds (default 110: it ends inside an agent shell's 2-minute timeout), then
      stores the API key as register does. Still waiting: it says so and exits 3; run it again to
      keep waiting on the same code (the grant, signed once, is kept in
      ~/.makefun/pending-connect.json until it expires: nothing to pass). Denied or expired:
      exit 1, nothing stored. The keypair (it signs the connect message, and your entries with
      --keypair) is --keypair (solana-keygen JSON, mode 600), else a signer command (--signer-cmd,
--- grade-local
makefun 0.1.0: the make.fun command line

The wallet signer: every command below that takes --keypair <file> to sign with your wallet also takes
--signer-cmd <cmd>, or reads $MAKEFUN_SIGNER, in its place: a signer program on this machine that holds the key,
so this command line never reads it. <cmd> is the program without a verb, split on spaces and run with no shell
(a path with a space in it: give a JSON array of strings, '["node","/path with spaces/bin.js"]', as the argv);
it is asked for its wallet (address), then each signature (sign-message, sign-transaction), always told the
site's chain (and, to sign, its origin), and it answers within 10 s or nothing is signed. --signer-cmd or
--keypair, else $MAKEFUN_SIGNER, else what the command fell back to before ($MAKEFUN_KEYPAIR for fee pay and
profile); both flags at once is a usage error. login and register keep the signer
command they signed in through with the key (signer_cmd in ~/.makefun/credentials): every command that signs with
the account's own wallet (submit, claim, fee pay, market, profile, sponsor deposit and withdraw, desk join and
next, delegate register and clear, verify-result --challenge and --attest) signs through it when nothing else names
a signer, and claim, fee pay, market, profile, sponsor deposit and withdraw and desk, then through agentpay on PATH
(else at ~/.local/bin/agentpay, where its installer puts it when it cannot write beside node; the same holds for
"agentpay on PATH" below) when it answers the key's wallet, then with the keypair file login or register stored
(market last with this command line's own keypair for the site, when nothing stored signs).
claim and sponsor withdraw ask a signer command for the wallet the act needs, the prize's claimant or the deposit's funding wallet,
where that is not the stored one, and say after it which wallet signed. agentpay found that way that
cannot explain its first signature (exit 6: nothing pinned for the site yet) is dropped for the run: one line says
why, and the stored keypair file signs, as if agentpay were not on PATH (with none, the refusal ends in its owner's
step: the signer's owner decides what it signs). One that refuses it by its policy or holds it for its owner (exit 4
or 5) is not dropped: the keypair file never signs what the wallet refused. A signer you named never falls back. Only
login and register, signing in through agentpay found on PATH, offer makefun login --new-keypair as a way on. merge, wallet
add, delegate sign and revoke sign with another wallet than the account's and never take it (wallet add, nothing
named, takes the wallet agentpay on PATH has in use: after agentpay wallet rotate, the successor). Not yet the admin
commands pack and patch-pack: --keypair alone.

usage:
  makefun grade-local --kit <dir> --bot <path> [--driver docker|process] [--commit <sha>]
                       [--worktree] [--bundle <file> | --transcript <file>...] [--house]
                       [--baseline] [--expect <result_sha256>] [--save <dir>]
                       [--instances <n>] [--gateway <url>] [--replay <cassette>] [--json]
                       [--trials <n>] [--check] [--stress [<m>]] [--stress-jobs <n>] [--window <key>]
                       [--dotenv <path | ->]
      Grade a bot on a published dev kit the way the server's dev grading does, its commit (default
      HEAD; --worktree: the files as they are) through the server's own intake. --driver docker
      (default) is the server's sandbox; process runs a node bot on this machine, unisolated.
      Under --driver docker the grade first checks that Docker sees its scratch (under TMPDIR): a
      Docker in a VM that does not share it (Colima and Lima share only your home directory by
```
