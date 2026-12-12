// Turn-based card combat: energy, piles, block, statuses and enemy intents.
import { cardDef, cardFx, cardName } from './cards.js';
import { ENEMIES } from './enemies.js';
import { shuffle } from './rng.js';

function blankStatus() { return { sear: 0, exposed: 0, dimmed: 0, stoke: 0 }; }

export function startCombat(run, enemyKeys, rng, floor) {
  const scaleHp = 1 + floor * 0.05;
  const enemies = enemyKeys.map((key, i) => {
    const def = ENEMIES[key];
    const hp = Math.round(def.hp * (def.boss ? 1 : scaleHp));
    return {
      key, name: def.name, art: def.art, scale: def.scale, elite: !!def.elite, boss: !!def.boss,
      hp, maxHp: hp, block: 0, status: blankStatus(), moveIdx: i % def.moves.length,
      intent: def.moves[i % def.moves.length],
    };
  });
  const c = {
    enemies, floor, turn: 1, energy: 3, maxEnergy: 3, block: 0,
    status: { ...blankStatus(), ward: 0, pyre: 0, energyPerTurn: 0 },
    draw: shuffle(rng, run.deck.map(card => ({ ...card }))),
    hand: [], discard: [], exhaust: [], log: [], over: false, won: false,
    nextEnergy: 0, cardsPlayed: 0, damageDealt: 0,
  };
  if (run.relics.includes('brass_key')) c.block += 8;
  if (run.relics.includes('ember_crown')) c.status.stoke += 1;
  if (run.relics.includes('tide_pearl')) c.energy += 1;
  if (run.relics.includes('cinder_charm')) enemies.forEach(e => { e.status.sear += 2; });
  drawCards(c, run.relics.includes('oil_lamp') ? 6 : 5, rng);
  c.log.push('The tide-things turn toward your light…');
  return c;
}

export function drawCards(c, n, rng) {
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (c.draw.length === 0) {
      if (c.discard.length === 0) return;
      c.draw = shuffle(rng, c.discard);
      c.discard = [];
      c.log.push('Discard shuffled back into the deck.');
    }
    c.hand.push(c.draw.pop());
  }
}

function damageEnemy(c, enemy, raw, events, idx) {
  let dmg = raw;
  if (enemy.status.exposed > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  c.damageDealt += dealt;
  events.push({ type: 'dmg', who: 'enemy', idx, amount: dealt, blocked });
  if (enemy.hp <= 0) { enemy.hp = 0; c.log.push(`<b>${enemy.name}</b> dissolves into foam.`); }
  return dealt;
}

function damagePlayer(c, run, raw, events) {
  let dmg = raw;
  if (c.status.exposed > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  const dealt = dmg - blocked;
  run.hp -= dealt;
  events.push({ type: 'dmg', who: 'player', amount: dealt, blocked });
  return dealt;
}

export function livingEnemies(c) { return c.enemies.filter(e => e.hp > 0); }

export function playCard(c, run, handIdx, targetIdx, rng) {
  const events = [];
  const inst = c.hand[handIdx];
  if (!inst || c.over) return events;
  const def = cardDef(inst);
  if (def.cost > c.energy) return events;
  const fx = cardFx(inst);
  const target = targetIdx != null ? c.enemies[targetIdx] : null;
  if (def.target === 'enemy' && (!target || target.hp <= 0)) return events;
  c.energy -= def.cost;
  c.hand.splice(handIdx, 1);
  c.cardsPlayed++;
  c.log.push(`You play <b>${cardName(inst)}</b>.`);
  events.push({ type: 'play', cardType: def.type });

  const targets = def.target === 'all' ? livingEnemies(c) : target ? [target] : [];
  if (fx.dmg != null || fx.blockDmg != null) {
    const hits = fx.hits || 1;
    for (const enemy of targets) {
      const idx = c.enemies.indexOf(enemy);
      let base = fx.dmg != null ? fx.dmg + c.status.stoke : Math.max(4, c.block + (fx.blockDmg || 0));
      if (fx.searBonus) base += fx.searBonus * enemy.status.sear;
      if (c.status.dimmed > 0) base = Math.floor(base * 0.75);
      for (let h = 0; h < hits && enemy.hp > 0; h++) damageEnemy(c, enemy, base, events, idx);
      if (fx.repeatExposed && enemy.hp > 0 && enemy.status.exposed > 0) {
        damageEnemy(c, enemy, base, events, idx);
        c.log.push('Shatterpoint strikes again!');
      }
      if (fx.healSear && enemy.status.sear > 0) {
        run.hp = Math.min(run.maxHp, run.hp + enemy.status.sear);
        events.push({ type: 'heal', who: 'player', amount: enemy.status.sear });
      }
    }
  }
  for (const enemy of targets) {
    if (enemy.hp <= 0) continue;
    if (fx.sear) enemy.status.sear += fx.sear;
    if (fx.exposed) enemy.status.exposed += fx.exposed;
    if (fx.dimmed) enemy.status.dimmed += fx.dimmed;
    if (def.type === 'attack' && c.status.pyre > 0) enemy.status.sear += c.status.pyre;
  }
  if (fx.block) { c.block += fx.block; events.push({ type: 'block', who: 'player', amount: fx.block }); }
  if (fx.doubleBlock) { c.block *= 2; events.push({ type: 'block', who: 'player', amount: c.block }); }
  if (fx.stoke) c.status.stoke += fx.stoke;
  if (fx.ward) c.status.ward += fx.ward;
  if (fx.pyre) c.status.pyre += fx.pyre;
  if (fx.energyPerTurn) c.status.energyPerTurn += fx.energyPerTurn;
  if (fx.energy) c.energy += fx.energy;
  if (fx.nextEnergy) c.nextEnergy += fx.nextEnergy;
  if (fx.heal) {
    run.hp = Math.min(run.maxHp, run.hp + fx.heal);
    events.push({ type: 'heal', who: 'player', amount: fx.heal });
  }
  if (fx.draw) drawCards(c, fx.draw, rng);
  if (fx.exhaust || def.type === 'power') c.exhaust.push(inst); else c.discard.push(inst);
  checkOver(c, run);
  return events;
}

export function usePotion(c, run, potionId, rng) {
  const events = [{ type: 'play', cardType: 'skill' }];
  if (potionId === 'ember_tonic') {
    run.hp = Math.min(run.maxHp, run.hp + 14);
    events.push({ type: 'heal', who: 'player', amount: 14 });
  } else if (potionId === 'surge_draught') c.energy += 2;
  else if (potionId === 'wick_oil') drawCards(c, 3, rng);
  else if (potionId === 'glass_bomb') {
    for (const enemy of livingEnemies(c)) damageEnemy(c, enemy, 12, events, c.enemies.indexOf(enemy));
  }
  c.log.push('You quaff a potion.');
  checkOver(c, run);
  return events;
}

function checkOver(c, run) {
  if (livingEnemies(c).length === 0) { c.over = true; c.won = true; }
  if (run.hp <= 0) { run.hp = 0; c.over = true; c.won = false; }
}

// Enemy phase, then the next player turn begins. Returns floater events.
export function endTurn(c, run, rng) {
  const events = [];
  if (c.over) return events;
  c.discard.push(...c.hand);
  c.hand = [];
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0) continue;
    const idx = c.enemies.indexOf(enemy);
    if (enemy.status.sear > 0) {
      const burn = enemy.status.sear;
      enemy.hp -= burn;
      events.push({ type: 'sear', who: 'enemy', idx, amount: burn });
      c.log.push(`<b>${enemy.name}</b> burns for ${burn}.`);
      enemy.status.sear = Math.max(0, enemy.status.sear - 1);
      if (enemy.hp <= 0) { enemy.hp = 0; c.log.push(`<b>${enemy.name}</b> dissolves into foam.`); continue; }
    }
    enemy.block = 0;
    const move = enemy.intent;
    c.log.push(`<b>${enemy.name}</b> — ${move.label}.`);
    if (move.kind === 'attack') {
      let dmg = move.dmg + enemy.status.stoke;
      if (enemy.status.dimmed > 0) dmg = Math.floor(dmg * 0.75);
      for (let h = 0; h < (move.hits || 1); h++) {
        damagePlayer(c, run, dmg, events);
        if (run.hp <= 0) break;
      }
    }
    if (move.block) enemy.block += move.block;
    if (move.stoke) enemy.status.stoke += move.stoke;
    if (move.dimmed) c.status.dimmed += move.dimmed;
    if (move.exposed) c.status.exposed += move.exposed;
    const def = ENEMIES[enemy.key];
    enemy.moveIdx = (enemy.moveIdx + 1) % def.moves.length;
    enemy.intent = def.moves[enemy.moveIdx];
    if (run.hp <= 0) break;
  }
  // Status clocks tick down at the end of the round.
  for (const e of c.enemies) {
    e.status.exposed = Math.max(0, e.status.exposed - 1);
    e.status.dimmed = Math.max(0, e.status.dimmed - 1);
  }
  c.status.exposed = Math.max(0, c.status.exposed - 1);
  c.status.dimmed = Math.max(0, c.status.dimmed - 1);
  checkOver(c, run);
  if (c.over) return events;
  c.turn++;
  c.block = c.status.ward;
  c.energy = c.maxEnergy + c.status.energyPerTurn + c.nextEnergy;
  c.nextEnergy = 0;
  drawCards(c, 5, rng);
  events.push({ type: 'turn' });
  return events;
}
