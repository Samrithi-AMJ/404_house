import assert from 'node:assert';
import { generateLevel, LEVEL_SPECS } from '../js/levels.js';
import { solveBoard, isBoardSolved, isBoltSolved } from '../js/solver.js';
import { hashString } from '../js/prng.js';

console.log('====================================================');
console.log('The Bolt House - Solver & Level Generator Unit Tests');
console.log('====================================================\n');

// 25 distinct URL path test seeds
const TEST_SEEDS = [
  hashString('/ghost'),
  hashString('/deep/lost/page'),
  hashString('/404'),
  hashString('/forgotten/subcorridor/rack-9'),
  hashString('/a/b/c/d/e'),
  hashString('/mechanical/failure'),
  hashString('/haunted/iron'),
  hashString('/whisper/dark'),
  hashString('/archive/tallow'),
  hashString('/copper/pins'),
  hashString('/machine/broken-gear'),
  hashString('/lost/spindle'),
  hashString('/cold/foundry'),
  hashString('/rust/deposit'),
  hashString('/depot/relay-89'),
  hashString('/hax/baby'),
  hashString('/bolt/house'),
  hashString('/secret/keeper'),
  hashString('/unmapped/route-404'),
  hashString('/subbasement/three'),
  hashString('/workshop/lamp'),
  hashString('/lost/beacon'),
  hashString('/broken/collar'),
  hashString('/tomb/unmapped'),
  hashString('/harbor/phosphor')
];

let totalLevelsTested = 0;
let solvableCount = 0;
let hanoiTested = 0;

console.log(`Testing all 12 levels across ${TEST_SEEDS.length} distinct URL seeds (300 total configurations)...`);

for (let sIdx = 0; sIdx < TEST_SEEDS.length; sIdx++) {
  const seed = TEST_SEEDS[sIdx];

  for (let lvl = 1; lvl <= 12; lvl++) {
    totalLevelsTested++;
    const generated = generateLevel(lvl, seed);

    assert(generated.bolts.length >= generated.spec.colors + 1, `Level ${lvl} should have enough bolts`);
    assert(generated.capacity === generated.spec.capacity, `Level ${lvl} capacity mismatch`);

    // Verify Hanoi size constraints in Hanoi levels
    if (generated.spec.hanoi) {
      hanoiTested++;
      for (const bolt of generated.bolts) {
        for (const nut of bolt) {
          assert(nut.size >= 1 && nut.size <= generated.capacity, `Nut size should be valid for Hanoi`);
        }
      }
    }

    // Verify Solvability
    const solution = solveBoard(generated.bolts, generated.capacity, generated.spec.hanoi, 4000);
    assert(solution.solvable === true, `Level ${lvl} (seed index ${sIdx}) MUST be solvable!`);
    solvableCount++;
  }
}

console.log(`\nResults:`);
console.log(`  Total level configurations tested: ${totalLevelsTested}`);
console.log(`  Successfully solved configurations: ${solvableCount} / ${totalLevelsTested}`);
console.log(`  Hanoi size rule checks passed:     ${hanoiTested}`);

assert.strictEqual(solvableCount, totalLevelsTested, 'All generated levels must be solvable!');
console.log('\n====================================================');
console.log('ALL SOLVER & GENERATOR UNIT TESTS PASSED (100% SOLVABLE)');
console.log('====================================================');
