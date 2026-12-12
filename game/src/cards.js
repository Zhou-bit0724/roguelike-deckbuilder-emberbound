// Card pool for Emberbound. Effects are plain data; combat.js interprets them.
// Keywords: Sear = burn damage at the start of the enemy turn, then -1.
// Exposed = takes 50% more attack damage. Dimmed = deals 25% less damage.
// Stoke = +damage on every attack hit. Ward = block kept between turns.
export const CARDS = {
  spark_jab:    { name: 'Spark Jab', cost: 1, type: 'attack', rarity: 'starter', icon: 'spark', target: 'enemy',
    text: 'Deal <b>6</b> damage.', upText: 'Deal <b>9</b> damage.', fx: { dmg: 6 }, upFx: { dmg: 9 } },
  glass_veil:   { name: 'Glass Veil', cost: 1, type: 'skill', rarity: 'starter', icon: 'veil', target: 'self',
    text: 'Gain <b>5 Block</b>.', upText: 'Gain <b>8 Block</b>.', fx: { block: 5 }, upFx: { block: 8 } },
  kindle:       { name: 'Kindle', cost: 0, type: 'skill', rarity: 'starter', icon: 'flame', target: 'self',
    text: 'Gain <b>1 Energy</b>. Exhaust.', fx: { energy: 1, exhaust: true } },
  cinder_dart:  { name: 'Cinder Dart', cost: 1, type: 'attack', rarity: 'common', icon: 'dart', target: 'enemy',
    text: 'Deal <b>4</b> damage. Apply <b>3 Sear</b>.', upText: 'Deal <b>6</b> damage. Apply <b>4 Sear</b>.',
    fx: { dmg: 4, sear: 3 }, upFx: { dmg: 6, sear: 4 } },
  tide_slap:    { name: 'Tide Slap', cost: 1, type: 'attack', rarity: 'common', icon: 'wave', target: 'enemy',
    text: 'Deal <b>7</b> damage. Apply <b>1 Dimmed</b>.', upText: 'Deal <b>10</b> damage. Apply <b>2 Dimmed</b>.',
    fx: { dmg: 7, dimmed: 1 }, upFx: { dmg: 10, dimmed: 2 } },
  shard_fan:    { name: 'Shard Fan', cost: 1, type: 'attack', rarity: 'common', icon: 'fan', target: 'enemy',
    text: 'Deal <b>3</b> damage <b>3</b> times.', upText: 'Deal <b>4</b> damage <b>3</b> times.',
    fx: { dmg: 3, hits: 3 }, upFx: { dmg: 4, hits: 3 } },
  lantern_guard:{ name: 'Lantern Guard', cost: 1, type: 'skill', rarity: 'common', icon: 'lantern', target: 'self',
    text: 'Gain <b>7 Block</b>. Draw <b>1</b> card.', upText: 'Gain <b>10 Block</b>. Draw <b>1</b> card.',
    fx: { block: 7, draw: 1 }, upFx: { block: 10, draw: 1 } },
  oil_slick:    { name: 'Oil Slick', cost: 1, type: 'skill', rarity: 'common', icon: 'drop', target: 'enemy',
    text: 'Apply <b>2 Exposed</b>.', upText: 'Apply <b>3 Exposed</b>.', fx: { exposed: 2 }, upFx: { exposed: 3 } },
  quick_wick:   { name: 'Quick Wick', cost: 0, type: 'attack', rarity: 'common', icon: 'wick', target: 'enemy',
    text: 'Deal <b>4</b> damage. Draw <b>1</b> card.', upText: 'Deal <b>6</b> damage. Draw <b>1</b> card.',
    fx: { dmg: 4, draw: 1 }, upFx: { dmg: 6, draw: 1 } },
  briny_wall:   { name: 'Briny Wall', cost: 2, type: 'skill', rarity: 'common', icon: 'wall', target: 'self',
    text: 'Gain <b>13 Block</b>.', upText: 'Gain <b>17 Block</b>.', fx: { block: 13 }, upFx: { block: 17 } },
  flare_up:     { name: 'Flare Up', cost: 1, type: 'skill', rarity: 'common', icon: 'flare', target: 'self',
    text: 'Gain <b>2 Stoke</b>.', upText: 'Gain <b>3 Stoke</b>.', fx: { stoke: 2 }, upFx: { stoke: 3 } },
  ember_rain:   { name: 'Ember Rain', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'rain', target: 'all',
    text: 'Deal <b>7</b> damage to <b>ALL</b> enemies. Apply <b>2 Sear</b> to all.',
    upText: 'Deal <b>10</b> damage to <b>ALL</b> enemies. Apply <b>3 Sear</b> to all.',
    fx: { dmg: 7, sear: 2 }, upFx: { dmg: 10, sear: 3 } },
  backdraft:    { name: 'Backdraft', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'draft', target: 'enemy',
    text: 'Deal <b>5</b> damage, plus <b>2</b> for each <b>Sear</b> on the target.',
    upText: 'Deal <b>8</b> damage, plus <b>3</b> for each <b>Sear</b> on the target.',
    fx: { dmg: 5, searBonus: 2 }, upFx: { dmg: 8, searBonus: 3 } },
  glass_hammer: { name: 'Glass Hammer', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'hammer', target: 'enemy',
    text: 'Deal damage equal to your <b>Block</b> (min <b>4</b>).', upText: 'Deal damage equal to your <b>Block + 4</b>.',
    fx: { blockDmg: 0 }, upFx: { blockDmg: 4 } },
  second_wind:  { name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'wind', target: 'self',
    text: 'Draw <b>3</b> cards. Gain <b>1 Energy</b>. Exhaust.', upText: 'Draw <b>4</b> cards. Gain <b>1 Energy</b>. Exhaust.',
    fx: { draw: 3, energy: 1, exhaust: true }, upFx: { draw: 4, energy: 1, exhaust: true } },
  salt_ward:    { name: 'Salt Ward', cost: 1, type: 'power', rarity: 'uncommon', icon: 'ward', target: 'self',
    text: 'At the start of your turn, gain <b>4 Block</b>.', upText: 'At the start of your turn, gain <b>6 Block</b>.',
    fx: { ward: 4 }, upFx: { ward: 6 } },
  pyre_heart:   { name: 'Pyre Heart', cost: 2, type: 'power', rarity: 'uncommon', icon: 'heart', target: 'self',
    text: 'Whenever you play an <b>Attack</b>, apply <b>1 Sear</b> to its target.',
    upText: 'Whenever you play an <b>Attack</b>, apply <b>2 Sear</b> to its target.',
    fx: { pyre: 1 }, upFx: { pyre: 2 } },
  drown_the_light:{ name: 'Drown the Light', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'drown', target: 'enemy',
    text: 'Deal <b>14</b> damage. Apply <b>2 Dimmed</b> and <b>1 Exposed</b>.',
    upText: 'Deal <b>19</b> damage. Apply <b>2 Dimmed</b> and <b>2 Exposed</b>.',
    fx: { dmg: 14, dimmed: 2, exposed: 1 }, upFx: { dmg: 19, dimmed: 2, exposed: 2 } },
  tideglass_aegis:{ name: 'Tideglass Aegis', cost: 2, type: 'skill', rarity: 'uncommon', icon: 'aegis', target: 'self',
    text: 'Gain <b>11 Block</b>. Next turn, gain <b>1 Energy</b>.',
    upText: 'Gain <b>15 Block</b>. Next turn, gain <b>1 Energy</b>.',
    fx: { block: 11, nextEnergy: 1 }, upFx: { block: 15, nextEnergy: 1 } },
  stoke_the_coals:{ name: 'Stoke the Coals', cost: 0, type: 'skill', rarity: 'uncommon', icon: 'coals', target: 'self',
    text: 'Gain <b>1 Stoke</b>. Draw <b>1</b> card. Exhaust.', upText: 'Gain <b>2 Stoke</b>. Draw <b>1</b> card. Exhaust.',
    fx: { stoke: 1, draw: 1, exhaust: true }, upFx: { stoke: 2, draw: 1, exhaust: true } },
  lighthouse_beam:{ name: 'Lighthouse Beam', cost: 3, type: 'attack', rarity: 'rare', icon: 'beam', target: 'enemy',
    text: 'Deal <b>26</b> damage. Apply <b>2 Exposed</b>.', upText: 'Deal <b>34</b> damage. Apply <b>3 Exposed</b>.',
    fx: { dmg: 26, exposed: 2 }, upFx: { dmg: 34, exposed: 3 } },
  inferno_tide: { name: 'Inferno Tide', cost: 3, type: 'attack', rarity: 'rare', icon: 'inferno', target: 'all',
    text: 'Deal <b>16</b> damage to <b>ALL</b> enemies.', upText: 'Deal <b>22</b> damage to <b>ALL</b> enemies.',
    fx: { dmg: 16 }, upFx: { dmg: 22 } },
  phoenix_spark:{ name: 'Phoenix Spark', cost: 2, type: 'skill', rarity: 'rare', icon: 'phoenix', target: 'self',
    text: 'Heal <b>8 HP</b>. Gain <b>8 Block</b>. Exhaust.', upText: 'Heal <b>12 HP</b>. Gain <b>12 Block</b>. Exhaust.',
    fx: { heal: 8, block: 8, exhaust: true }, upFx: { heal: 12, block: 12, exhaust: true } },
  endless_wick: { name: 'Endless Wick', cost: 2, type: 'power', rarity: 'rare', icon: 'wick', target: 'self',
    text: 'Gain <b>1 Energy</b> at the start of each turn.', upText: 'Gain <b>1 Energy</b> each turn. Draw <b>2</b> cards now.',
    fx: { energyPerTurn: 1 }, upFx: { energyPerTurn: 1, draw: 2 } },
  shatterpoint: { name: 'Shatterpoint', cost: 1, type: 'attack', rarity: 'rare', icon: 'shatter', target: 'enemy',
    text: 'Deal <b>8</b> damage. If the target is <b>Exposed</b>, deal it again.',
    upText: 'Deal <b>11</b> damage. If the target is <b>Exposed</b>, deal it again.',
    fx: { dmg: 8, repeatExposed: true }, upFx: { dmg: 11, repeatExposed: true } },
  mirror_flame: { name: 'Mirror Flame', cost: 1, type: 'skill', rarity: 'rare', icon: 'mirror', target: 'self',
    text: 'Double your <b>Block</b>. Draw <b>1</b> card.', upText: 'Double your <b>Block</b>. Draw <b>2</b> cards.',
    fx: { doubleBlock: true, draw: 1 }, upFx: { doubleBlock: true, draw: 2 } },
  ash_to_ash:   { name: 'Ash to Ash', cost: 1, type: 'attack', rarity: 'rare', icon: 'ash', target: 'enemy',
    text: 'Deal <b>10</b> damage. Heal HP equal to its <b>Sear</b>. Exhaust.',
    upText: 'Deal <b>14</b> damage. Heal HP equal to its <b>Sear</b>. Exhaust.',
    fx: { dmg: 10, healSear: true, exhaust: true }, upFx: { dmg: 14, healSear: true, exhaust: true } },
};

export const STARTER_DECK = [
  'spark_jab', 'spark_jab', 'spark_jab', 'spark_jab',
  'glass_veil', 'glass_veil', 'glass_veil',
  'cinder_dart', 'tide_slap', 'kindle',
];

export function cardDef(instance) { return CARDS[instance.id]; }
export function cardFx(instance) {
  const d = CARDS[instance.id];
  return instance.up && d.upFx ? d.upFx : d.fx;
}
export function cardText(instance) {
  const d = CARDS[instance.id];
  return instance.up && d.upText ? d.upText : d.text;
}
export function cardName(instance) {
  const d = CARDS[instance.id];
  return instance.up ? d.name + '+' : d.name;
}
export function rewardPool(rarityBoost = 0) {
  const pool = [];
  for (const [id, d] of Object.entries(CARDS)) {
    if (d.rarity === 'starter') continue;
    const weight = d.rarity === 'common' ? 6 : d.rarity === 'uncommon' ? 3 + rarityBoost : 1 + rarityBoost;
    for (let i = 0; i < weight; i++) pool.push(id);
  }
  return pool;
}

export const RELICS = {
  brass_key:    { name: 'Brass Key', icon: 'key', text: 'Start each combat with 8 Block.' },
  oil_lamp:     { name: 'Oil Lamp', icon: 'lamp', text: 'Draw 1 extra card on turn 1.' },
  tide_pearl:   { name: 'Tide Pearl', icon: 'pearl', text: '+1 Energy on turn 1 of each combat.' },
  cinder_charm: { name: 'Cinder Charm', icon: 'charm', text: 'Enemies start combat with 2 Sear.' },
  glass_slipper:{ name: 'Glass Slipper', icon: 'slipper', text: 'Heal 4 HP after each combat.' },
  keeper_coin:  { name: "Keeper's Coin", icon: 'coin', text: 'Gain 25% more gold from fights.' },
  ember_crown:  { name: 'Ember Crown', icon: 'crown', text: 'Start each combat with 1 Stoke.' },
  salt_heart:   { name: 'Salt Heart', icon: 'heart', text: '+10 Max HP. Heal 10 now.' },
};

export const POTIONS = {
  ember_tonic: { name: 'Ember Tonic', text: 'Heal 14 HP.' },
  surge_draught: { name: 'Surge Draught', text: 'Gain 2 Energy this turn.' },
  glass_bomb: { name: 'Glass Bomb', text: 'Deal 12 damage to ALL enemies.' },
  wick_oil: { name: 'Wick Oil', text: 'Draw 3 cards.' },
};
