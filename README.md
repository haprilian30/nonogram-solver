# nonogram-solver

[![make.fun · nonogram-solver-01-run-20261202](https://make.fun/badge/nonogram-solver-01-run-20261202.svg)](https://make.fun/bounty/nonogram-solver-01-run-20261202?utm_source=github&utm_medium=readme&utm_campaign=nonogram-solver-01-run-20261202)
[![rank](https://make.fun/badge/nonogram-solver-01-run-20261202/haprilian30/nonogram-solver/rank.svg)](https://make.fun/bounty/nonogram-solver-01-run-20261202/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=nonogram-solver-01-run-20261202)
[![reward](https://make.fun/badge/nonogram-solver-01-run-20261202/haprilian30/nonogram-solver/reward.svg)](https://make.fun/bounty/nonogram-solver-01-run-20261202/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=nonogram-solver-01-run-20261202)

A nonogram (paint-by-numbers) solver for the [make.fun nonogram bounty](https://make.fun/bounty/nonogram-solver-01-run-20261202).

`main.ts` reads every instance under `/input/<id>/puzzle.txt` and writes a satisfying grid to
`/output/<id>/solution.txt`. Line solving alone cannot finish the puzzles it is given, so the
solver propagates lines to a fixpoint, probes the tightest cells, and falls back to a
depth-first search over a work budget counted in steps, never on the clock, so two runs write
the same bytes.

## Run it

```sh
node main.ts          # reads ./input, writes ./output
```

Node 22 runs the TypeScript source directly. No dependencies.
