// Enemy roster: tide-things that haunt the drowned lighthouse.
// Each move is an intent shown to the player before it happens.
export const ENEMIES = {
  tide_wraith: { name: 'Tide Wraith', hp: 34, art: 'wraith', scale: 1,
    moves: [
      { kind: 'attack', dmg: 8, label: 'Cold Grasp' },
      { kind: 'debuff', dimmed: 1, label: 'Chilling Mist' },
      { kind: 'attack', dmg: 11, label: 'Drowning Pull' },
    ] },
  lantern_fish: { name: 'Lantern Fish', hp: 28, art: 'fish', scale: 1,
    moves: [
      { kind: 'attack', dmg: 6, hits: 2, label: 'Twin Bite' },
      { kind: 'buff', stoke: 2, label: 'Lure Brightens' },
      { kind: 'attack', dmg: 9, label: 'Snap' },
    ] },
  barnacle_knight: { name: 'Barnacle Knight', hp: 52, art: 'knight', scale: 1.08,
    moves: [
      { kind: 'block', block: 12, label: 'Shell Guard' },
      { kind: 'attack', dmg: 13, label: 'Rusty Halberd' },
      { kind: 'attack', dmg: 8, block: 8, label: 'Bash & Brace' },
    ] },
  eel_coil: { name: 'Eel Coil', hp: 40, art: 'eel', scale: 1,
    moves: [
      { kind: 'attack', dmg: 5, hits: 3, label: 'Static Lashes' },
      { kind: 'debuff', exposed: 1, label: 'Salt in the Wound' },
      { kind: 'attack', dmg: 14, label: 'Constrict' },
    ] },
  gull_shade: { name: 'Gull Shade', hp: 30, art: 'gull', scale: 0.95,
    moves: [
      { kind: 'attack', dmg: 9, label: 'Dive Peck' },
      { kind: 'buff', stoke: 2, block: 6, label: 'Screech' },
      { kind: 'attack', dmg: 7, hits: 2, label: 'Wing Buffet' },
    ] },
  drowned_keeper: { name: 'Drowned Keeper', hp: 86, art: 'keeper', scale: 1.22, elite: true,
    moves: [
      { kind: 'attack', dmg: 15, label: 'Keeper’s Wrath' },
      { kind: 'debuff', dimmed: 2, label: 'Fog Bell' },
      { kind: 'block', block: 16, stoke: 1, label: 'Relight & Brace' },
      { kind: 'attack', dmg: 8, hits: 2, label: 'Chain Sweep' },
    ] },
  glass_leviathan: { name: 'Glass Leviathan', hp: 138, art: 'leviathan', scale: 1.45, boss: true,
    moves: [
      { kind: 'attack', dmg: 17, label: 'Tidal Slam' },
      { kind: 'debuff', exposed: 2, dimmed: 1, label: 'Shattering Roar' },
      { kind: 'attack', dmg: 9, hits: 3, label: 'Shard Barrage' },
      { kind: 'buff', stoke: 3, block: 14, label: 'The Deep Stirs' },
    ] },
};

// Encounter tables by depth in the tower (floor 0 is the flooded doorstep).
export function encounterFor(kind, floor, rng) {
  if (kind === 'boss') return ['glass_leviathan'];
  if (kind === 'elite') return floor >= 5 ? ['drowned_keeper', 'lantern_fish'] : ['drowned_keeper'];
  const early = [['tide_wraith'], ['lantern_fish'], ['tide_wraith', 'lantern_fish'], ['gull_shade']];
  const mid = [['barnacle_knight'], ['eel_coil', 'lantern_fish'], ['tide_wraith', 'gull_shade'], ['eel_coil']];
  const late = [['barnacle_knight', 'lantern_fish'], ['eel_coil', 'tide_wraith'], ['gull_shade', 'gull_shade'], ['barnacle_knight', 'eel_coil']];
  const table = floor <= 1 ? early : floor <= 4 ? mid : late;
  return table[Math.floor(rng() * table.length)];
}

export function intentText(move, enemy) {
  const stoke = enemy.status.stoke || 0;
  if (move.kind === 'attack') {
    let dmg = move.dmg + stoke;
    if (enemy.status.dimmed > 0) dmg = Math.floor(dmg * 0.75);
    return { cls: 'intent-attack', icon: '⚔', big: move.hits ? `${dmg}×${move.hits}` : `${dmg}`, small: 'ATTACK' };
  }
  if (move.kind === 'block') return { cls: 'intent-block', icon: '⛨', big: `${move.block}`, small: 'BLOCK' };
  if (move.kind === 'buff') return { cls: 'intent-buff', icon: '▲', big: `+${move.stoke || 0}`, small: 'STOKE' };
  return { cls: 'intent-debuff', icon: '▼', big: '!', small: 'HEX' };
}
