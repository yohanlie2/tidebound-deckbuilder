// Branching run map: 7 rows of rooms plus a boss row at the top. Edges go upward.
export const NODE_META = {
  battle: { icon: '⚔', label: 'Battle' },
  elite: { icon: '♆', label: 'Elite' },
  rest: { icon: '☾', label: 'Rest' },
  shop: { icon: '◉', label: 'Shop' },
  event: { icon: '?', label: 'Event' },
  boss: { icon: '☀', label: 'The Drowned Sun' },
};
export function generateMap(rng, rows = 7, cols = 4) {
  const nodes = [];
  const byId = {};
  let n = 0;
  const add = (row, col, type) => {
    const node = {
      id: 'n' + (n++), row, col, type,
      x: 12 + col * (76 / Math.max(1, cols - 1)) + rng.int(-4, 4),
      y: 91 - row * (76 / rows),
      next: [], visited: false,
    };
    nodes.push(node); byId[node.id] = node;
    return node;
  };
  const grid = [];
  for (let row = 0; row < rows; row++) {
    const line = [];
    const count = row === 0 ? 3 : rng.int(3, cols);
    const usedCols = rng.shuffle([0, 1, 2, 3]).slice(0, count).sort((a, b) => a - b);
    for (const col of usedCols) {
      let type = 'battle';
      if (row === 0) type = 'battle';
      else if (row === rows - 1) type = rng.chance(0.6) ? 'rest' : 'shop';
      else {
        const roll = rng.next();
        if (roll < 0.45) type = 'battle';
        else if (roll < 0.58) type = row >= 2 ? 'elite' : 'battle';
        else if (roll < 0.72) type = 'event';
        else if (roll < 0.86) type = 'rest';
        else type = 'shop';
      }
      line.push(add(row, col, type));
    }
    grid.push(line);
  }
  const boss = add(rows, 1.5, 'boss');
  boss.x = 50; boss.y = 8;
  // Connect each node to 1-2 nearest nodes in the row above; guarantee every upper node has a parent.
  for (let row = 0; row < rows; row++) {
    const above = row + 1 < rows ? grid[row + 1] : [boss];
    for (const node of grid[row]) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
      node.next = [...new Set(node.next)];
    }
    for (const up of above) {
      const hasParent = grid[row].some((node) => node.next.includes(up.id));
      if (!hasParent) {
        const nearest = grid[row].slice().sort((a, b) => Math.abs(a.col - up.col) - Math.abs(b.col - up.col))[0];
        nearest.next.push(up.id);
      }
    }
  }
  return { nodes, byId, rows, bossId: boss.id, startIds: grid[0].map((x) => x.id) };
}
export function reachableIds(map, currentId) {
  if (!currentId) return map.startIds.slice();
  const cur = map.byId[currentId];
  return cur ? cur.next.slice() : [];
}
