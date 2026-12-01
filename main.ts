// nonogram-solver-01 entry: line solving to a fixed point, cell probing, then a depth-first search
// whose budget is counted in line solves, never on the clock, so two runs answer byte for byte the
// same and the run cannot be cut off by the wall.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gridText, probe, readPuzzle, search, verify } from './lib.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// One pool of line solves for the whole set, spent in the order the instances come, plus a ceiling
// per instance so one hard drawing cannot eat the pool the others need. A set is 2 tiny, 2 small,
// 2 mid and 4 drawings of 60 a side or more; the drawings are random 50% fill, which line solving
// barely touches, so they get only a token budget and the search goes where it decides something.
const POOL = 1500000;
const CEILING_SMALL = 150000;
const CEILING_MID = 1500000;
const CEILING_LARGE = 2000;

function ceilingFor(size: number): number {
  if (size <= 32) return CEILING_SMALL;
  if (size <= 56) return CEILING_MID;
  return CEILING_LARGE;
}

let pool = POOL;
for (const id of readdirSync(I).sort()) {
  const puzzle = readPuzzle(readFileSync(join(I, id, 'puzzle.txt'), 'utf8'));
  const ceiling = ceilingFor(Math.max(puzzle.width, puzzle.height));
  const budget = Math.min(ceiling, pool);
  const found = budget > 0 ? search(puzzle, { limit: 1, budget, probing: true }) : { solutions: [], work: 0 };
  pool -= Math.min(found.work, budget);
  let grid = found.solutions[0];
  if (!grid) {
    // The partial grid line solving and probing settle, unknown cells written empty: a valid answer
    // in the stated format that earns nothing, rather than no answer at all.
    grid = new Int8Array(puzzle.width * puzzle.height);
    probe(puzzle, grid, 4000);
    if (verify(puzzle, grid)) grid = grid;
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), gridText(puzzle, grid));
}
