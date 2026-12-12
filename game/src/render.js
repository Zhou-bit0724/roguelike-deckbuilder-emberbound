// HTML builders for cards, fighters, intents and status chips.
import { cardDef, cardName, cardText, RELICS, POTIONS } from './cards.js';
import { glyph, heroArt, enemyArt } from './art.js';
import { intentText } from './enemies.js';

export function cardHtml(inst, { cls = '', idx = null, playable = true, selected = false, price = null } = {}) {
  const def = cardDef(inst);
  const colors = { attack: '#a83a08', skill: '#0e5a4e', power: '#4a2c8a' };
  const rot = idx != null && cls.includes('hand-card') ? `style="transform:rotate(${(idx - 2) * 1.8}deg) translateY(${Math.abs(idx - 2) * 4}px)"` : '';
  return `<div class="card ${def.type} ${cls} ${playable ? '' : 'unplayable'} ${selected ? 'selected' : ''}"
    ${idx != null ? `data-hand="${idx}"` : ''} ${rot} role="button" aria-label="${cardName(inst)}">
    <div class="cost">${def.cost}</div>
    <div class="cname">${cardName(inst)}</div>
    <div class="ctype">${def.type.toUpperCase()} · ${def.rarity.toUpperCase()}</div>
    <div class="cart">${glyph(def.icon, cls.includes('reward') ? 66 : 54, colors[def.type])}</div>
    <div class="ctext">${cardText(inst)}</div>
    <div class="crarity">${def.target === 'enemy' ? 'TARGETS ONE ENEMY' : def.target === 'all' ? 'HITS ALL ENEMIES' : 'PLAY ON YOURSELF'}</div>
  </div>${price != null ? `<div class="price ${price.cant ? 'cant' : ''}">◉ ${price.amount} gold</div>` : ''}`;
}

export function statusRow(status, extra = {}) {
  const chips = [];
  if (status.sear > 0) chips.push(`<span class="status st-sear" title="Sear: burns at the start of its turn">♨ Sear ${status.sear}</span>`);
  if (status.exposed > 0) chips.push(`<span class="status st-exposed" title="Exposed: takes 50% more attack damage">◎ Exposed ${status.exposed}</span>`);
  if (status.dimmed > 0) chips.push(`<span class="status st-dimmed" title="Dimmed: deals 25% less damage">☾ Dimmed ${status.dimmed}</span>`);
  if (status.stoke > 0) chips.push(`<span class="status st-stoke" title="Stoke: +damage on every hit">▲ Stoke ${status.stoke}</span>`);
  if (extra.ward > 0) chips.push(`<span class="status st-ward" title="Salt Ward: block each turn">⛨ Ward ${extra.ward}</span>`);
  if (extra.pyre > 0) chips.push(`<span class="status st-sear" title="Pyre Heart: attacks apply Sear">♨ Pyre ${extra.pyre}</span>`);
  if (extra.energyPerTurn > 0) chips.push(`<span class="status st-stoke" title="Endless Wick: +energy each turn">✦ Wick +${extra.energyPerTurn}</span>`);
  return `<div class="status-row">${chips.join('')}</div>`;
}

function hpLine(hp, maxHp, block) {
  const pct = Math.max(0, Math.round((hp / maxHp) * 100));
  return `<div class="hp-line">
    ${block > 0 ? `<div class="block-badge" title="Block absorbs damage">${block}</div>` : ''}
    <div class="hpbar"><div style="width:${pct}%"></div></div>
    <span class="hp-num">${hp}/${maxHp}</span></div>`;
}

export function heroHtml(run, combat) {
  return `<div class="fighter" id="hero-fighter">
    <div class="art">${heroArt(196)}</div>
    <div class="name">You — the Ember</div>
    ${hpLine(run.hp, run.maxHp, combat.block)}
    ${statusRow(combat.status, combat.status)}
  </div>`;
}

export function enemyHtml(enemy, idx, targetable) {
  const intent = intentText(enemy.intent, enemy);
  const size = Math.round(196 * enemy.scale);
  return `<div class="fighter enemy-card ${targetable ? 'targetable' : ''}" data-enemy="${idx}" id="enemy-${idx}">
    <div class="intent ${intent.cls}" title="${enemy.intent.label}"><span>${intent.icon}</span> ${intent.big} <small>${intent.small}</small></div>
    <div class="art">${enemyArt(enemy.art, size)}</div>
    <div class="name">${enemy.name}${enemy.boss ? ' ♛' : enemy.elite ? ' ☠' : ''}</div>
    ${hpLine(enemy.hp, enemy.maxHp, enemy.block)}
    ${statusRow(enemy.status)}
  </div>`;
}

export function hudHtml(run, screen) {
  if (!run) return `<div class="brand">EMBERBOUND<small>A ROGUELIKE DECKBUILDER</small></div>`;
  const relics = run.relics.map(id =>
    `<span class="relic-chip" data-tip="${RELICS[id].name}: ${RELICS[id].text}">✦ ${RELICS[id].name}</span>`).join('');
  const potions = run.potions.map((id, i) =>
    `<button class="potion-chip" data-potion="${i}" data-tip="${POTIONS[id].name}: ${POTIONS[id].text}${screen === 'combat' ? ' (click to use)' : ''}">⚗ ${POTIONS[id].name}</button>`).join('');
  return `<div class="brand">EMBERBOUND<small>THE DROWNED LIGHTHOUSE</small></div>
    <div class="hud-stat"><span class="lab">HP</span><div class="hpbar"><div style="width:${Math.round(run.hp / run.maxHp * 100)}%"></div></div> ${run.hp}/${run.maxHp}</div>
    <div class="hud-stat"><span class="lab">GOLD</span> ◉ ${run.gold}</div>
    <div class="hud-stat"><span class="lab">FLOOR</span> ${Math.min(run.floor + 1, 9)} / 9</div>
    <div class="hud-stat"><span class="lab">DECK</span> ▦ ${run.deck.length} cards</div>
    ${relics}${potions}
    <div class="spacer"></div>
    <button class="icon-btn" data-action="view-deck">View Deck</button>
    <button class="icon-btn" data-action="toggle-sound">${run.sound ? '♪ Sound On' : '♪ Muted'}</button>`;
}
