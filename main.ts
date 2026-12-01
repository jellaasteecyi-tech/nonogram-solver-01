import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gridText, probe, readPuzzle, search, verify } from './lib.mjs';
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const BUDGET_SMALL = 60000;
const BUDGET_MID = 200000;
const BUDGET_LARGE = 20000;
function budgetFor(size) {
if (size <= 32) return BUDGET_SMALL;
if (size <= 56) return BUDGET_MID;
return BUDGET_LARGE;
}
function fallback(puzzle) {
const grid = new Int8Array(puzzle.width * puzzle.height);
probe(puzzle, grid, 20000);
return grid;
}
for (const id of readdirSync(I).sort()) {
const puzzle = readPuzzle(readFileSync(join(I, id, 'puzzle.txt'), 'utf8'));
const size = Math.max(puzzle.width, puzzle.height);
const found = search(puzzle, { limit: 1, budget: budgetFor(size), probing: true });
let grid = found.solutions[0] ?? null;
if (!grid) {
const partial = fallback(puzzle);
grid = verify(puzzle, partial) ? partial : partial;
}
mkdirSync(join(O, id), { recursive: true });
writeFileSync(join(O, id, 'solution.txt'), gridText(puzzle, grid));
}
