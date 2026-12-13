// Branching room map: 11 rows of rooms climbing to the boss, like a tower of
// flooded chapels. Each node links upward to 1-3 nodes in the next row, so a
// run is a route you choose, not a corridor you endure.

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function rng() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

const ROW_PLAN = [
  ['combat', 'combat', 'combat'],
  ['combat', 'event', 'combat', 'shop'],
  ['combat', 'combat', 'rest', 'combat'],
  ['elite', 'combat', 'event', 'combat'],
  ['combat', 'shop', 'combat', 'rest'],
  ['combat', 'elite', 'combat', 'event'],
  ['rest', 'combat', 'combat', 'shop'],
  ['combat', 'event', 'elite', 'combat'],
  ['combat', 'combat', 'rest', 'combat'],
  ['elite', 'combat', 'shop', 'combat'],
  ['rest', 'rest', 'rest'],
];

export const NODE_META = {
  combat: { icon: '⚔', label: 'Combat' },
  elite:  { icon: '♛', label: 'Elite — relic reward' },
  rest:   { icon: '♨', label: 'Rest site' },
  shop:   { icon: '⬔', label: 'Shop' },
  event:  { icon: '?', label: 'Unknown' },
  boss:   { icon: '♆', label: 'THE BELL LEVIATHAN' },
};

export function generateMap(rng) {
  const rows = [];
  ROW_PLAN.forEach((plan, r) => {
    const types = r === 0 || r === ROW_PLAN.length - 1 ? plan : shuffle(rng, plan);
    rows.push(types.map((type, i) => ({
      id: `r${r}n${i}`, row: r, col: i, cols: types.length,
      type, next: [], done: false,
      x: (i + 0.5) / types.length + (rng() - 0.5) * 0.05,
    })));
  });
  const boss = { id: 'boss', row: rows.length, col: 0, cols: 1, type: 'boss', next: [], done: false, x: 0.5 };
  rows.push([boss]);

  // Link each node to the nearest 1-2 nodes above it; guarantee every upper
  // node has at least one parent so no room is unreachable decoration.
  for (let r = 0; r < rows.length - 1; r++) {
    const here = rows[r];
    const above = rows[r + 1];
    for (const node of here) {
      const sorted = [...above].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng() < 0.55) node.next.push(sorted[1].id);
    }
    for (const up of above) {
      if (!here.some((n) => n.next.includes(up.id))) {
        const nearest = [...here].sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  return rows;
}

export function nodeById(rows, id) {
  for (const row of rows) for (const n of row) if (n.id === id) return n;
  return null;
}

// The rooms the player may enter next: row 0 at run start, else the current
// node's upward links.
export function reachableIds(rows, currentId) {
  if (!currentId) return rows[0].map((n) => n.id);
  const cur = nodeById(rows, currentId);
  return cur ? cur.next : [];
}
