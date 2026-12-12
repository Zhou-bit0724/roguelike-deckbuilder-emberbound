// The drowned lighthouse as a branching node map: 8 floors, then the boss.
import { pick } from './rng.js';

export const NODE_INFO = {
  fight:    { glyph: '⚔', label: 'FIGHT', name: 'Tide-thing' },
  elite:    { glyph: '☠', label: 'ELITE', name: 'Elite — big reward' },
  rest:     { glyph: '♨', label: 'REST', name: 'Rest — heal or upgrade' },
  shop:     { glyph: '◉', label: 'SHOP', name: 'Wreck-shop' },
  event:    { glyph: '?', label: 'EVENT', name: 'Strange event' },
  treasure: { glyph: '✦', label: 'RELIC', name: 'Relic cache' },
  boss:     { glyph: '♛', label: 'BOSS', name: 'The Glass Leviathan' },
  start:    { glyph: '●', label: 'YOU', name: 'Flooded doorstep' },
};

export function generateMap(rng) {
  const floors = [];
  const widthPlan = [2, 3, 3, 2, 3, 3, 2, 2];
  for (let f = 0; f < widthPlan.length; f++) {
    const row = [];
    for (let i = 0; i < widthPlan[f]; i++) {
      row.push({ id: `f${f}n${i}`, floor: f, slot: i, kind: 'fight', next: [], done: false });
    }
    floors.push(row);
  }
  // Assign kinds with a hand-tuned rhythm so every run has real choices.
  const kindsByFloor = [
    ['fight', 'fight'],
    ['fight', 'event', 'fight'],
    ['elite', 'fight', 'shop'],
    ['rest', 'fight'],
    ['fight', 'treasure', 'elite'],
    ['shop', 'fight', 'event'],
    ['elite', 'rest'],
    ['rest', 'shop'],
  ];
  floors.forEach((row, f) => {
    const kinds = [...kindsByFloor[f]];
    // Shuffle within the floor so routes differ between runs.
    for (let i = kinds.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
    }
    row.forEach((node, i) => { node.kind = kinds[i]; });
  });
  const boss = { id: 'boss', floor: 8, slot: 0, kind: 'boss', next: [], done: false };
  const all = [...floors.flat(), boss];
  // Connect each node to 1-2 nodes on the floor above (nearest slots).
  for (let f = 0; f < floors.length; f++) {
    const above = f + 1 < floors.length ? floors[f + 1] : [boss];
    for (const node of floors[f]) {
      const sorted = [...above].sort((a, b) =>
        Math.abs(a.slot / Math.max(1, above.length - 1 || 1) - node.slot / Math.max(1, floors[f].length - 1 || 1)) -
        Math.abs(b.slot / Math.max(1, above.length - 1 || 1) - node.slot / Math.max(1, floors[f].length - 1 || 1)));
      node.next = [sorted[0].id];
      if (sorted[1] && rng() < 0.65) node.next.push(sorted[1].id);
    }
    // Guarantee every node above is reachable from somewhere below.
    for (const up of above) {
      if (!floors[f].some(n => n.next.includes(up.id))) {
        pick(rng, floors[f]).next.push(up.id);
      }
    }
  }
  return { floors, boss, byId: Object.fromEntries(all.map(n => [n.id, n])) };
}

// Position of a node on the map board, as percentages (floor 0 at the bottom).
export function nodePos(map, node) {
  const row = node.kind === 'boss' ? [node] : map.floors[node.floor];
  // Two-room floors sit inboard of three-room floors, so routes visibly branch.
  const x = row.length === 1 ? 50 : row.length === 2 ? 30 + 40 * node.slot : 16 + 34 * node.slot;
  const y = 93 - node.floor * 10.6;
  return { x, y };
}
