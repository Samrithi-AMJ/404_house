// The Bolt House - Level Definitions & Deterministic Level Generator
import { createMulberry32 } from './prng.js';
import { solveBoard, isBoardSolved } from './solver.js';

export const SYMBOLS = [
  { id: 1, name: 'moon', glyph: '☾', label: 'Crescent Moon' },
  { id: 2, name: 'key', glyph: '⚷', label: 'Skeleton Key' },
  { id: 3, name: 'eye', glyph: '◎', label: 'Watching Eye' },
  { id: 4, name: 'bell', glyph: '▲', label: 'Foundry Bell' },
  { id: 5, name: 'flame', glyph: '✦', label: 'Ember Flame' },
  { id: 6, name: 'spiral', glyph: '꩜', label: 'Spiral Thread' },
  { id: 7, name: 'candle', glyph: '🜂', label: 'Tallow Candle' },
  { id: 8, name: 'cog', glyph: '⚙', label: 'Rusted Cog' }
];

export const LEVEL_SPECS = [
  { level: 1, colors: 3, capacity: 3, empty: 2, hidden: 0, hanoi: false, candle: null, cursed: false, rusted: false, fogged: false },
  { level: 2, colors: 4, capacity: 4, empty: 2, hidden: 0, hanoi: false, candle: null, cursed: false, rusted: false, fogged: false },
  { level: 3, colors: 5, capacity: 4, empty: 2, hidden: 1, hanoi: false, candle: null, cursed: false, rusted: false, fogged: false },
  { level: 4, colors: 5, capacity: 4, empty: 2, hidden: 2, hanoi: false, candle: 150, cursed: false, rusted: false, fogged: false },
  { level: 5, colors: 6, capacity: 4, empty: 2, hidden: 2, hanoi: false, candle: 140, cursed: false, rusted: false, fogged: false },
  { level: 6, colors: 6, capacity: 4, empty: 2, hidden: 3, hanoi: false, candle: 130, cursed: true, rusted: false, fogged: false },
  { level: 7, colors: 4, capacity: 3, empty: 2, hidden: 1, hanoi: true, candle: 120, cursed: false, rusted: false, fogged: false },
  { level: 8, colors: 5, capacity: 3, empty: 2, hidden: 2, hanoi: true, candle: 110, cursed: false, rusted: false, fogged: false },
  { level: 9, colors: 6, capacity: 4, empty: 2, hidden: 3, hanoi: false, candle: 105, cursed: false, rusted: true, fogged: false },
  { level: 10, colors: 7, capacity: 4, empty: 2, hidden: 3, hanoi: false, candle: 95, cursed: false, rusted: false, fogged: false },
  { level: 11, colors: 6, capacity: 3, empty: 2, hidden: 2, hanoi: true, candle: 90, cursed: true, rusted: false, fogged: false },
  { level: 12, colors: 8, capacity: 4, empty: 2, hidden: 3, hanoi: false, candle: 90, cursed: false, rusted: false, fogged: true }
];

// Helper to shuffle array with PRNG
function shuffleArray(arr, prng) {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(prng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Deterministically generates a solvable board for the given level.
 */
export function generateLevel(levelNum, baseSeed) {
  const spec = LEVEL_SPECS[levelNum - 1] || LEVEL_SPECS[0];
  let attempt = 0;

  while (attempt < 80) {
    // Derive sub-seed per attempt to guarantee reproducibility
    const subSeed = (baseSeed + levelNum * 7919 + attempt * 1013) >>> 0;
    const prng = createMulberry32(subSeed);

    // Build solved pool of nuts
    const allNuts = [];
    let nutIdCounter = 1;

    for (let c = 1; c <= spec.colors; c++) {
      for (let s = 1; s <= spec.capacity; s++) {
        // In Hanoi levels: bottom nut is size spec.capacity (L), top is 1 (S)
        const size = spec.hanoi ? (spec.capacity - s + 1) : 1;
        allNuts.push({
          id: nutIdCounter++,
          color: c,
          size,
          symbol: SYMBOLS[c - 1]
        });
      }
    }

    // Scramble nuts using legal reverse moves from solved state to guarantee high quality solvable board
    // Initialize solved board: one bolt per color, plus empty bolts
    const bolts = [];
    let nutIdx = 0;
    for (let c = 0; c < spec.colors; c++) {
      const bolt = [];
      for (let s = 0; s < spec.capacity; s++) {
        bolt.push(allNuts[nutIdx++]);
      }
      bolts.push(bolt);
    }
    for (let e = 0; e < spec.empty; e++) {
      bolts.push([]);
    }

    // Perform scramble steps (valid moves)
    const scrambleSteps = 15 + spec.colors * 4;
    for (let step = 0; step < scrambleSteps; step++) {
      // Pick random non-empty source
      const nonEmpties = [];
      for (let i = 0; i < bolts.length; i++) {
        if (bolts[i].length > 0) nonEmpties.push(i);
      }
      const fromIdx = nonEmpties[Math.floor(prng() * nonEmpties.length)];

      // Pick random target with room
      const validTargets = [];
      for (let j = 0; j < bolts.length; j++) {
        if (j !== fromIdx && bolts[j].length < spec.capacity) {
          validTargets.push(j);
        }
      }

      if (validTargets.length > 0) {
        const toIdx = validTargets[Math.floor(prng() * validTargets.length)];
        bolts[toIdx].push(bolts[fromIdx].pop());
      }
    }

    // Verify it is not already solved and solver confirms it is solvable
    if (!isBoardSolved(bolts, spec.capacity, spec.hanoi)) {
      const solution = solveBoard(bolts, spec.capacity, spec.hanoi, 3000);
      if (solution.solvable && solution.moves.length >= 3) {
        // Tag hidden depth and special bolts
        const totalBolts = bolts.length;
        const cursedBoltIndex = spec.cursed ? Math.floor(prng() * totalBolts) : -1;
        const rustedBoltIndex = spec.rusted ? (totalBolts - 1) : -1;
        const foggedBoltIndex = spec.fogged ? Math.floor(prng() * totalBolts) : -1;

        return {
          level: spec.level,
          spec,
          bolts,
          capacity: spec.capacity,
          cursedBoltIndex,
          rustedBoltIndex,
          foggedBoltIndex,
          solutionSteps: solution.moves.length,
          initialSolution: solution.moves
        };
      }
    }

    attempt++;
  }

  // Fallback: If 80 attempts didn't meet strict move count, generate simple solvable board
  const prngFallback = createMulberry32(baseSeed + levelNum);
  const fallbackBolts = [];
  for (let c = 1; c <= spec.colors; c++) {
    const bolt = [];
    for (let s = 1; s <= spec.capacity; s++) {
      const size = spec.hanoi ? (spec.capacity - s + 1) : 1;
      bolt.push({ id: (c - 1) * spec.capacity + s, color: c, size, symbol: SYMBOLS[c - 1] });
    }
    fallbackBolts.push(bolt);
  }
  for (let e = 0; e < spec.empty; e++) {
    fallbackBolts.push([]);
  }
  // Simple swap between first two bolts
  if (fallbackBolts[0].length > 0 && fallbackBolts.length > spec.colors) {
    fallbackBolts[spec.colors].push(fallbackBolts[0].pop());
  }

  return {
    level: spec.level,
    spec,
    bolts: fallbackBolts,
    capacity: spec.capacity,
    cursedBoltIndex: -1,
    rustedBoltIndex: -1,
    foggedBoltIndex: -1,
    solutionSteps: 1,
    initialSolution: [{ from: spec.colors, to: 0 }]
  };
}
