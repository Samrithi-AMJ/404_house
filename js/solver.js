// The Bolt House - Nut Sort Solver (BFS with symmetry pruning)

export function isBoltSolved(bolt, capacity, isHanoi = false) {
  if (bolt.length === 0) return true;
  if (bolt.length !== capacity) return false;

  const targetColor = bolt[0].color;
  for (let i = 1; i < bolt.length; i++) {
    if (bolt[i].color !== targetColor) return false;
    if (isHanoi && bolt[i - 1].size < bolt[i].size) {
      // Hanoi requires larger or equal on the bottom
      return false;
    }
  }
  return true;
}

export function isBoardSolved(bolts, capacity, isHanoi = false) {
  for (const bolt of bolts) {
    if (!isBoltSolved(bolt, capacity, isHanoi)) {
      return false;
    }
  }
  return true;
}

export function isMoveLegal(fromBolt, toBolt, capacity, isHanoi = false) {
  if (!fromBolt || fromBolt.length === 0) return false;
  if (!toBolt || toBolt.length >= capacity) return false;

  const movingNut = fromBolt[fromBolt.length - 1];

  if (toBolt.length === 0) {
    return true; // Can always move to an empty bolt
  }

  const targetNut = toBolt[toBolt.length - 1];

  // Must match color
  if (targetNut.color !== movingNut.color) {
    return false;
  }

  // Hanoi size check: cannot put larger nut on top of smaller nut
  if (isHanoi && movingNut.size > targetNut.size) {
    return false;
  }

  return true;
}

// Canonical state key for symmetry pruning
export function serializeState(bolts) {
  const boltKeys = bolts.map(bolt => {
    if (bolt.length === 0) return '_';
    return bolt.map(nut => `${nut.color}${nut.size || ''}`).join(',');
  });
  // Sort keys to collapse identical/symmetric board states
  boltKeys.sort();
  return boltKeys.join('|');
}

// Deep clone of board state
export function cloneBolts(bolts) {
  return bolts.map(bolt => bolt.map(nut => ({ ...nut })));
}

/**
 * Solves the board from current true state.
 * Returns { solvable: boolean, moves: Array<{from: number, to: number}>, nodesExplored: number }
 */
export function solveBoard(initialBolts, capacity, isHanoi = false, maxNodes = 4000) {
  if (isBoardSolved(initialBolts, capacity, isHanoi)) {
    return { solvable: true, moves: [], nodesExplored: 0 };
  }

  const queue = [{
    bolts: cloneBolts(initialBolts),
    moves: []
  }];

  const visited = new Set();
  visited.add(serializeState(initialBolts));

  let nodesExplored = 0;

  while (queue.length > 0) {
    nodesExplored++;
    if (nodesExplored > maxNodes) {
      break;
    }

    const { bolts, moves } = queue.shift();

    // Check all possible moves between bolts
    for (let i = 0; i < bolts.length; i++) {
      if (bolts[i].length === 0) continue;

      // Don't disturb an already fully solved bolt unless necessary
      if (isBoltSolved(bolts[i], capacity, isHanoi)) {
        continue;
      }

      for (let j = 0; j < bolts.length; j++) {
        if (i === j) continue;

        if (isMoveLegal(bolts[i], bolts[j], capacity, isHanoi)) {
          // Do move
          const nextBolts = cloneBolts(bolts);
          const movingNut = nextBolts[i].pop();
          nextBolts[j].push(movingNut);

          const nextMoves = [...moves, { from: i, to: j }];

          if (isBoardSolved(nextBolts, capacity, isHanoi)) {
            return {
              solvable: true,
              moves: nextMoves,
              nodesExplored
            };
          }

          const stateKey = serializeState(nextBolts);
          if (!visited.has(stateKey)) {
            visited.add(stateKey);
            queue.push({
              bolts: nextBolts,
              moves: nextMoves
            });
          }
        }
      }
    }
  }

  return { solvable: false, moves: [], nodesExplored };
}

// Find the immediate next hint move
export function getNextHint(bolts, capacity, isHanoi = false) {
  const result = solveBoard(bolts, capacity, isHanoi, 3500);
  if (result.solvable && result.moves.length > 0) {
    return result.moves[0];
  }
  return null;
}
