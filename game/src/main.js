// Emberbound — climb the drowned lighthouse, one hand of sparks at a time.
import { CARDS, STARTER_DECK, RELICS, POTIONS, rewardPool, cardDef } from './cards.js';
import { encounterFor } from './enemies.js';
import { generateMap, nodePos, NODE_INFO } from './mapgen.js';
import { startCombat, playCard, endTurn, usePotion, livingEnemies } from './combat.js';
import { cardHtml, heroHtml, enemyHtml, hudHtml } from './render.js';
import { heroArt, lighthouseArt, glyph } from './art.js';
import { makeRng, pick, randInt, shuffle } from './rng.js';
import { sfx } from './audio.js';

const app = document.getElementById('app');
const hud = document.getElementById('hud');
const fxLayer = document.getElementById('fx');
const tooltip = document.getElementById('tooltip');

let rng = makeRng(1);
let run = null, map = null, combat = null;
let screen = 'title', returnScreen = 'map';
let currentNode = null, available = [], selectedHand = null;
let reward = null, shop = null, eventState = null, pendingRelic = null;
let busy = false;

function sound(name) { if (!run || run.sound) sfx[name](); }
function inst(id, up = false) { return { id, up }; }

function newRun(seed) {
  rng = makeRng(seed);
  run = {
    hp: 72, maxHp: 72, gold: 60, floor: 0, sound: true,
    deck: STARTER_DECK.map(id => inst(id)), relics: [], potions: ['ember_tonic'],
    stats: { rooms: 0, fightsWon: 0, cardsPlayed: 0, damage: 0, goldEarned: 0 },
  };
  map = generateMap(rng);
  currentNode = null;
  available = map.floors[0].map(n => n.id);
  combat = null; selectedHand = null;
}

function gainGold(n) {
  if (run.relics.includes('keeper_coin')) n = Math.round(n * 1.25);
  run.gold += n; run.stats.goldEarned += n;
  return n;
}
function gainRelic(id) {
  if (run.relics.includes(id)) { gainGold(40); return; }
  run.relics.push(id);
  if (id === 'salt_heart') { run.maxHp += 10; run.hp = Math.min(run.maxHp, run.hp + 10); }
}
function unownedRelics() { return Object.keys(RELICS).filter(id => !run.relics.includes(id)); }
function randomRewardCards(n, boost = 0) {
  const pool = rewardPool(boost), chosen = [];
  while (chosen.length < n) {
    const id = pick(rng, pool);
    if (!chosen.includes(id)) chosen.push(id);
  }
  return chosen.map(id => inst(id));
}

function completeNode() {
  if (currentNode) {
    currentNode.done = true;
    available = currentNode.next;
  }
  selectedHand = null;
  screen = 'map';
  render();
}

function enterNode(node) {
  currentNode = node;
  run.floor = node.floor;
  run.stats.rooms++;
  selectedHand = null;
  if (node.kind === 'fight' || node.kind === 'elite' || node.kind === 'boss') {
    combat = startCombat(run, encounterFor(node.kind, node.floor, rng), rng, node.floor);
    screen = 'combat';
  } else if (node.kind === 'rest') screen = 'rest';
  else if (node.kind === 'shop') { makeShop(); screen = 'shop'; }
  else if (node.kind === 'event') { makeEvent(); screen = 'event'; }
  else if (node.kind === 'treasure') {
    pendingRelic = pick(rng, unownedRelics());
    screen = 'treasure';
  }
  render();
}

function makeShop() {
  const relicPool = unownedRelics();
  shop = {
    cards: randomRewardCards(3).map(c => ({ card: c, price: { common: 45, uncommon: 70, rare: 110 }[cardDef(c).rarity] + randInt(rng, -5, 10), sold: false })),
    relic: relicPool.length ? { id: pick(rng, relicPool), price: 140, sold: false } : null,
    potion: { id: pick(rng, Object.keys(POTIONS)), price: 45, sold: false },
    removePrice: 75, removed: false, removing: false,
  };
}

const EVENTS = [
  { title: 'A Bell Under Water', art: 'ward',
    text: 'A bronze bell tolls somewhere below the flooded stairs. Each toll makes your flame lean toward the deep.',
    choices: [
      { label: 'Ring it back', sub: 'Lose 6 HP. Gain a random relic.', apply() { run.hp = Math.max(1, run.hp - 6); const r = pick(rng, unownedRelics()); if (r) gainRelic(r); return r ? `The bell answers. You gain the ${RELICS[r].name}.` : 'The bell answers with silence.'; } },
      { label: 'Swim past quietly', sub: 'Gain 55 gold.', apply() { gainGold(55); return 'You find a keeper’s purse snagged on the railing.'; } },
    ] },
  { title: 'The Glass Garden', art: 'pearl',
    text: 'Sea-glass flowers grow from a cracked window, glowing faintly. They look edible. Probably.',
    choices: [
      { label: 'Eat a glowing petal', sub: 'Heal 16 HP.', apply() { run.hp = Math.min(run.maxHp, run.hp + 16); return 'Warmth spreads through you. Tastes like sunrise.'; } },
      { label: 'Harvest the brightest bloom', sub: 'Add a random rare card to your deck.', apply() { const rares = Object.keys(CARDS).filter(id => CARDS[id].rarity === 'rare'); const id = pick(rng, rares); run.deck.push(inst(id)); return `The bloom unfolds into ${CARDS[id].name}.`; } },
    ] },
  { title: 'A Wrecked Supply Crate', art: 'coin',
    text: 'A crate stamped with the lighthouse seal bobs in a flooded alcove, still locked, still dry inside.',
    choices: [
      { label: 'Burn the lock off', sub: 'Gain 2 random potions.', apply() { for (let i = 0; i < 2 && run.potions.length < 3; i++) run.potions.push(pick(rng, Object.keys(POTIONS))); return 'Inside: bottles, neatly packed in straw.'; } },
      { label: 'Pry it open carefully', sub: 'Upgrade a random card in your deck.', apply() { const plain = run.deck.filter(c => !c.up); if (plain.length) { const c = pick(rng, plain); c.up = true; return `A whetstone of tideglass sharpens your ${CARDS[c.id].name}.`; } return 'Nothing inside but wet rope.'; } },
    ] },
];
function makeEvent() {
  eventState = { event: pick(rng, EVENTS), result: null };
}

// ---------------- rendering ----------------
function render() {
  hud.innerHTML = hudHtml(run, screen);
  const views = { title: titleView, map: mapView, combat: combatView, reward: rewardView,
    rest: restView, shop: shopView, event: eventView, treasure: treasureView, end: endView, deck: deckView };
  app.innerHTML = views[screen]();
}

function titleView() {
  return `<div class="screen">
    <div style="display:flex;align-items:flex-end;gap:26px;margin-top:2px">
      ${lighthouseArt(104)}
      <div style="text-align:center">
        <h1 class="title">EMBERBOUND</h1>
        <div class="subtitle">A little ember. A drowned lighthouse. A deck of sparks.</div>
      </div>
      <div class="title-ember">${heroArt(150)}</div>
    </div>
    <div class="howto">
      <div class="box"><h3>🂡 Build your deck</h3><p>Win fights, draft 1 of 3 cards, and shape a plan: stack <b>Sear</b>, turn <b>Block</b> into damage, or chain 0-cost sparks.</p></div>
      <div class="box"><h3>⚔ Read the intent</h3><p>Every tide-thing shows what it will do next — attack, block, buff or hex. Spend your <b>3 Energy</b> to answer it.</p></div>
      <div class="box"><h3>♛ Climb 9 floors</h3><p>Choose your route up the tower: elites, rests, wreck-shops and strange events — then face the <b>Glass Leviathan</b>.</p></div>
    </div>
    <div style="margin-top:26px"><button class="big-btn" data-action="start">▶ &nbsp;BEGIN THE CLIMB</button></div>
    <p style="margin-top:14px;color:var(--muted);font-size:13.5px">Mouse: click a card, then click its target · Keys 1–9 play cards · E ends the turn</p>
  </div>`;
}

function mapView() {
  const nodes = [...map.floors.flat(), map.boss];
  const lines = [];
  for (const node of nodes) {
    const a = nodePos(map, node);
    for (const nextId of node.next) {
      const b = nodePos(map, map.byId[nextId]);
      const lit = node.done && map.byId[nextId].done;
      lines.push(`<line x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%" stroke="${lit ? '#2fd4c4' : '#2a6391'}" stroke-width="${lit ? 4 : 2.5}" stroke-dasharray="${lit ? '' : '6 5'}" opacity=".85"/>`);
    }
  }
  const nodeHtml = nodes.map(node => {
    const p = nodePos(map, node);
    const info = NODE_INFO[node.kind];
    const state = currentNode === node && !node.done ? 'current'
      : node.done ? 'done' : available.includes(node.id) ? 'open' : 'locked';
    return `<div class="map-node ${node.kind === 'boss' ? 'boss' : ''} ${state}" data-node="${node.id}"
      style="left:${p.x}%;top:${p.y}%" data-tip="${info.name} — floor ${node.floor + 1}">
      <span><span class="glyph">${node.done ? '✓' : info.glyph}</span>${info.label}</span></div>`;
  }).join('');
  const legend = Object.entries(NODE_INFO).filter(([k]) => k !== 'start')
    .map(([, v]) => `<div class="legend-row"><span>${v.glyph} ${v.label}</span><b>${v.name.split(' — ')[1] || v.name}</b></div>`).join('');
  return `<div class="screen">
    <h2>THE DROWNED LIGHTHOUSE</h2>
    <p class="lede" style="margin-bottom:12px">${available.length ? 'Glowing rooms are within reach — <b>choose your next room</b>. Every route ends at the Leviathan.' : ''}</p>
    <div class="map-wrap">
      <div class="map-board"><svg class="links">${lines.join('')}</svg>${nodeHtml}</div>
      <div class="map-side">
        <div class="panel"><h3>Your climb</h3>
          <p>Floor <b>${Math.min(run.floor + 1, 9)} of 9</b> · Deck of <b>${run.deck.length}</b> cards<br>
          ${run.relics.length ? 'Relics: ' + run.relics.map(id => RELICS[id].name).join(', ') : 'No relics yet — elites and ✦ caches hold them.'}</p></div>
        <div class="panel"><h3>Rooms of the tower</h3>${legend}</div>
        <div class="panel"><h3>Keeper’s advice</h3><p>Elites hurt, but their relics change runs. Rest before the boss — a full heart beats a sharp deck.</p></div>
      </div>
    </div>
  </div>`;
}

function combatView() {
  const c = combat;
  const targeting = selectedHand != null && cardDef(c.hand[selectedHand]).target === 'enemy';
  const banner = c.over ? (c.won ? '✦ VICTORY ✦' : 'YOUR LIGHT GUTTERS…')
    : targeting ? `Choose a target for ${cardDef(c.hand[selectedHand]).name} — or press Esc`
    : `— TURN ${c.turn} · YOUR MOVE —`;
  const hand = c.hand.map((card, i) => cardHtml(card, {
    cls: 'hand-card', idx: i, playable: cardDef(card).cost <= c.energy, selected: i === selectedHand,
  })).join('');
  return `<div class="combat">
    <div class="combat-log">${c.log.slice(-4).join('<br>')}</div>
    <div class="turn-banner">${banner}</div>
    <div class="arena">
      <div class="hero-side">${heroHtml(run, c)}</div>
      <div class="enemy-side">${c.enemies.map((e, i) => e.hp > 0 ? enemyHtml(e, i, targeting) : '').join('')}</div>
    </div>
    <div class="floor-line"></div>
    <div class="hand-zone">
      <div class="pile draw"><div class="stack">${c.draw.length}</div><div class="lab">DRAW PILE</div></div>
      <div class="energy-orb"><div class="orb"><b>${c.energy}/${c.maxEnergy + c.status.energyPerTurn}</b></div><div class="lab">ENERGY</div></div>
      <div class="hand">${hand || '<p style="color:var(--muted);padding-bottom:60px">No cards in hand — end the turn.</p>'}</div>
      <div class="end-turn"><button class="big-btn" data-action="end-turn" ${c.over ? 'disabled' : ''}>END TURN ▸</button>
        <div class="lab" style="font-size:11px;letter-spacing:2px;color:var(--muted);font-weight:800;margin-top:7px">KEY: E</div></div>
      <div class="pile discard"><div class="stack">${c.discard.length}</div><div class="lab">DISCARD</div></div>
    </div>
  </div>`;
}

function rewardView() {
  return `<div class="screen">
    <h2>✦ VICTORY ✦</h2>
    <p class="lede">The tide-thing dissolves into foam. You gather <b style="color:var(--gold)">◉ ${reward.gold} gold</b>${reward.potion ? ` and a <b>${POTIONS[reward.potion].name}</b>` : ''}${reward.relic ? `, and claim the <b style="color:var(--teal2)">${RELICS[reward.relic].name}</b> relic` : ''}.<br>
    <b>Choose 1 card</b> to add to your deck — or skip to keep it lean.</p>
    <div class="choice-row">${reward.cards.map((card, i) =>
      `<div data-reward="${i}">${cardHtml(card, { cls: 'reward-card' })}</div>`).join('')}</div>
    <div style="margin-top:24px"><button class="ghost-btn" data-action="skip-reward">Skip — take no card</button></div>
  </div>`;
}

function restView() {
  return `<div class="screen">
    <h2>♨ A DRY LANDING</h2>
    <div class="event-art">${heroArt(150)}</div>
    <p class="lede">A pocket of dry stone above the waterline. Your flame steadies. Rest, or hone a card on the tideglass whetstone?</p>
    <div class="btn-col">
      <button class="ghost-btn" data-action="rest-heal">Rest — heal ${Math.round(run.maxHp * 0.3)} HP<small>From ${run.hp} to ${Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3))} HP.</small></button>
      <button class="ghost-btn" data-action="rest-upgrade">Upgrade a card<small>Make one card in your deck permanently stronger.</small></button>
    </div>
  </div>`;
}

function upgradeView() {
  return `<div class="screen"><h2>CHOOSE A CARD TO UPGRADE</h2>
    <div class="deck-grid">${run.deck.map((card, i) =>
      `<div data-upgrade="${i}" style="${card.up ? 'opacity:.45;pointer-events:none' : ''}">${cardHtml(card, { cls: 'mini' })}</div>`).join('')}</div>
    <button class="ghost-btn" data-action="back-rest">← Back</button></div>`;
}

function shopView() {
  const items = shop.cards.map((item, i) => item.sold
    ? `<div class="shop-item" style="opacity:.35">${cardHtml(item.card, { cls: 'mini' })}<div class="price">SOLD</div></div>`
    : `<div class="shop-item" data-buy-card="${i}">${cardHtml(item.card, { cls: 'mini', price: { amount: item.price, cant: run.gold < item.price } })}</div>`).join('');
  const relicItem = shop.relic ? `<div class="panel" style="width:210px;text-align:center">
      <div>${glyph(RELICS[shop.relic.id].icon, 54, '#2fd4c4')}</div>
      <h3>${RELICS[shop.relic.id].name}</h3><p>${RELICS[shop.relic.id].text}</p>
      <div class="price ${run.gold < shop.relic.price ? 'cant' : ''}">◉ ${shop.relic.price} gold</div>
      ${shop.relic.sold ? '<p>SOLD</p>' : `<button class="ghost-btn" data-action="buy-relic" style="margin-top:8px">Buy relic</button>`}</div>` : '';
  const potionItem = `<div class="panel" style="width:210px;text-align:center">
      <div style="font-size:44px">⚗</div><h3>${POTIONS[shop.potion.id].name}</h3><p>${POTIONS[shop.potion.id].text}</p>
      <div class="price ${run.gold < shop.potion.price ? 'cant' : ''}">◉ ${shop.potion.price} gold</div>
      ${shop.potion.sold ? '<p>SOLD</p>' : `<button class="ghost-btn" data-action="buy-potion" style="margin-top:8px">Buy potion</button>`}</div>`;
  if (shop.removing) {
    return `<div class="screen"><h2>REMOVE A CARD — ◉ ${shop.removePrice}</h2>
      <p class="lede">The shopkeep feeds it to a patient crab. A leaner deck draws its best cards more often.</p>
      <div class="deck-grid">${run.deck.map((card, i) =>
        `<div data-remove="${i}">${cardHtml(card, { cls: 'mini' })}</div>`).join('')}</div>
      <button class="ghost-btn" data-action="cancel-remove">← Keep my cards</button></div>`;
  }
  return `<div class="screen">
    <h2>◉ THE WRECK-SHOP</h2>
    <p class="lede">A hermit crab in a keeper’s hat polishes salvaged sparks. “Gold for glow, little flame. Gold for glow.” You carry <b style="color:var(--gold)">◉ ${run.gold}</b>.</p>
    <div class="shop-grid">${items}${relicItem}${potionItem}</div>
    <div style="display:flex;gap:14px;margin-top:22px">
      <button class="ghost-btn" data-action="start-remove" ${shop.removed || run.gold < shop.removePrice ? 'disabled style="opacity:.45"' : ''}>Remove a card — ◉ ${shop.removePrice}</button>
      <button class="big-btn" data-action="leave-shop" style="font-size:18px;padding:11px 34px">Climb on ▸</button>
    </div>
  </div>`;
}

function eventView() {
  const { event, result } = eventState;
  return `<div class="screen">
    <h2>? ${event.title.toUpperCase()}</h2>
    <div class="event-art">${glyph(event.art, 110, '#2fd4c4')}</div>
    <p class="lede">${result || event.text}</p>
    ${result
      ? `<button class="big-btn" data-action="event-done" style="font-size:19px;padding:12px 38px">Climb on ▸</button>`
      : `<div class="btn-col">${event.choices.map((ch, i) =>
          `<button class="ghost-btn" data-event-choice="${i}">${ch.label}<small>${ch.sub}</small></button>`).join('')}</div>`}
  </div>`;
}

function treasureView() {
  const relic = pendingRelic ? RELICS[pendingRelic] : null;
  return `<div class="screen">
    <h2>✦ RELIC CACHE ✦</h2>
    <div class="event-art">${relic ? glyph(relic.icon, 120, '#ffd35c') : ''}</div>
    <p class="lede">${relic ? `Behind a barnacled hatch: the <b style="color:var(--teal2)">${relic.name}</b>.<br>${relic.text}` : 'The cache is empty but for 40 gold.'}</p>
    <button class="big-btn" data-action="take-relic" style="font-size:19px;padding:12px 38px">Take it & climb ▸</button>
  </div>`;
}

function endView() {
  const won = run.hp > 0;
  const s = run.stats;
  return `<div class="screen">
    <div class="title-ember">${won ? heroArt(170) : lighthouseArt(110)}</div>
    <h2 style="font-size:52px">${won ? '✦ THE LIGHT BURNS AGAIN ✦' : 'THE TIDE TAKES ANOTHER EMBER'}</h2>
    <p class="lede">${won
      ? 'The Glass Leviathan shatters into a thousand harmless panes. Dawn finds the lighthouse lit — and a very small, very proud flame keeping it so.'
      : `Your light gutters out on floor ${Math.min(run.floor + 1, 9)} of the drowned lighthouse. The tide keeps what it catches… this time.`}</p>
    <div class="stats-grid">
      <div class="stat-box"><b>${s.rooms}</b><span>ROOMS</span></div>
      <div class="stat-box"><b>${s.fightsWon}</b><span>FIGHTS WON</span></div>
      <div class="stat-box"><b>${run.deck.length}</b><span>DECK SIZE</span></div>
      <div class="stat-box"><b>${run.relics.length}</b><span>RELICS</span></div>
      <div class="stat-box"><b>◉ ${s.goldEarned}</b><span>GOLD FOUND</span></div>
    </div>
    <button class="big-btn" data-action="start">↻ &nbsp;CLIMB AGAIN</button>
  </div>`;
}

function deckView() {
  const sorted = [...run.deck].sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  return `<div class="screen"><h2>YOUR DECK — ${run.deck.length} CARDS</h2>
    <div class="deck-grid">${sorted.map(card => cardHtml(card, { cls: 'mini' })).join('')}</div>
    <button class="big-btn" data-action="back" style="font-size:18px;padding:11px 34px">← Back</button></div>`;
}

// ---------------- combat interaction ----------------
function spawnFloaters(events) {
  for (const ev of events) {
    if (!['dmg', 'sear', 'heal', 'block'].includes(ev.type)) continue;
    const el = ev.who === 'player' ? document.getElementById('hero-fighter') : document.getElementById(`enemy-${ev.idx}`);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    const f = document.createElement('div');
    f.className = 'floater';
    f.style.left = `${r.left + r.width / 2 + randInt(rng, -26, 26)}px`;
    f.style.top = `${r.top + 46}px`;
    if (ev.type === 'heal') { f.textContent = `+${ev.amount} HP`; f.style.color = '#7dff9a'; }
    else if (ev.type === 'block') { f.textContent = `⛨ +${ev.amount}`; f.style.color = '#7ff0e2'; }
    else if (ev.type === 'sear') { f.textContent = `♨ ${ev.amount}`; f.style.color = '#ffb35c'; }
    else { f.textContent = ev.amount > 0 ? `-${ev.amount}` : 'BLOCKED'; f.style.color = ev.amount > 0 ? '#ff5d6c' : '#7ff0e2'; }
    fxLayer.appendChild(f);
    setTimeout(() => f.remove(), 1050);
    el.classList.add('hit');
    setTimeout(() => el.classList.remove('hit'), 340);
  }
  if (events.some(e => e.type === 'dmg' && e.amount >= 14)) sound('bigHit');
  else if (events.some(e => e.type === 'dmg' && e.who === 'enemy' && e.amount > 0)) sound('hit');
  if (events.some(e => e.type === 'dmg' && e.who === 'player' && e.amount > 0)) sound('hurt');
  if (events.some(e => e.type === 'block')) sound('block');
}

function afterCombatCheck() {
  if (!combat.over) return false;
  busy = true;
  const won = combat.won;
  run.stats.cardsPlayed += combat.cardsPlayed;
  run.stats.damage += combat.damageDealt;
  setTimeout(() => {
    busy = false;
    if (!won) { sound('lose'); screen = 'end'; render(); return; }
    sound('win');
    run.stats.fightsWon++;
    if (run.relics.includes('glass_slipper')) run.hp = Math.min(run.maxHp, run.hp + 4);
    if (currentNode && currentNode.kind === 'boss') { screen = 'end'; render(); return; }
    const elite = currentNode && currentNode.kind === 'elite';
    const gold = gainGold(elite ? randInt(rng, 55, 75) : randInt(rng, 18, 32));
    let potion = null;
    if (run.potions.length < 3 && rng() < 0.4) { potion = pick(rng, Object.keys(POTIONS)); run.potions.push(potion); }
    let relic = null;
    if (elite) { relic = pick(rng, unownedRelics()); if (relic) gainRelic(relic); }
    reward = { gold, potion, relic, cards: randomRewardCards(3, elite ? 2 : 0) };
    screen = 'reward';
    render();
  }, 950);
  return true;
}

function tryPlay(handIdx, targetIdx = null) {
  if (busy || screen !== 'combat' || combat.over) return;
  const card = combat.hand[handIdx];
  if (!card) return;
  const def = cardDef(card);
  if (def.cost > combat.energy) { selectedHand = null; render(); return; }
  if (def.target === 'enemy' && targetIdx == null) {
    selectedHand = selectedHand === handIdx ? null : handIdx;
    sound('draw'); render(); return;
  }
  selectedHand = null;
  const events = playCard(combat, run, handIdx, targetIdx, rng);
  sound('play');
  render();
  spawnFloaters(events);
  afterCombatCheck();
}

function doEndTurn() {
  if (busy || screen !== 'combat' || combat.over) return;
  busy = true;
  selectedHand = null;
  const events = endTurn(combat, run, rng);
  sound('turn');
  render();
  spawnFloaters(events);
  busy = false;
  if (!afterCombatCheck()) sound('draw');
}

// ---------------- input ----------------
app.addEventListener('click', (e) => {
  if (suppressClick) return;
  const nodeEl = e.target.closest('[data-node]');
  if (nodeEl && screen === 'map' && available.includes(nodeEl.dataset.node)) {
    sound('play'); enterNode(map.byId[nodeEl.dataset.node]); return;
  }
  const handEl = e.target.closest('[data-hand]');
  if (handEl && screen === 'combat') { tryPlay(Number(handEl.dataset.hand)); return; }
  const enemyEl = e.target.closest('[data-enemy]');
  if (enemyEl && screen === 'combat' && selectedHand != null) {
    tryPlay(selectedHand, Number(enemyEl.dataset.enemy)); return;
  }
  const rewardEl = e.target.closest('[data-reward]');
  if (rewardEl && screen === 'reward') {
    run.deck.push(reward.cards[Number(rewardEl.dataset.reward)]);
    sound('coin'); completeNode(); return;
  }
  const buyEl = e.target.closest('[data-buy-card]');
  if (buyEl && screen === 'shop') {
    const item = shop.cards[Number(buyEl.dataset.buyCard)];
    if (!item.sold && run.gold >= item.price) {
      run.gold -= item.price; item.sold = true; run.deck.push(item.card); sound('coin'); render();
    }
    return;
  }
  const upEl = e.target.closest('[data-upgrade]');
  if (upEl) { run.deck[Number(upEl.dataset.upgrade)].up = true; sound('win'); completeNode(); return; }
  const rmEl = e.target.closest('[data-remove]');
  if (rmEl && screen === 'shop') {
    run.gold -= shop.removePrice; shop.removed = true; shop.removing = false;
    run.deck.splice(Number(rmEl.dataset.remove), 1); sound('coin'); render(); return;
  }
  const evEl = e.target.closest('[data-event-choice]');
  if (evEl && screen === 'event') {
    eventState.result = eventState.event.choices[Number(evEl.dataset.eventChoice)].apply();
    sound('coin'); render(); return;
  }
  const btn = e.target.closest('[data-action]');
  if (btn) handleAction(btn.dataset.action);
});

hud.addEventListener('click', (e) => {
  const potionEl = e.target.closest('[data-potion]');
  if (potionEl && screen === 'combat' && !busy && !combat.over) {
    const [id] = run.potions.splice(Number(potionEl.dataset.potion), 1);
    const events = usePotion(combat, run, id, rng);
    sound('play'); render(); spawnFloaters(events); afterCombatCheck();
    return;
  }
  const btn = e.target.closest('[data-action]');
  if (btn) handleAction(btn.dataset.action);
});

function handleAction(action) {
  if (action === 'start') { newRun(Math.floor(Math.random() * 1e9)); screen = 'map'; sound('win'); render(); }
  else if (action === 'end-turn') doEndTurn();
  else if (action === 'skip-reward') completeNode();
  else if (action === 'rest-heal') { run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3)); sound('win'); completeNode(); }
  else if (action === 'rest-upgrade') { app.innerHTML = upgradeView(); }
  else if (action === 'back-rest') render();
  else if (action === 'leave-shop' || action === 'event-done') completeNode();
  else if (action === 'buy-relic' && shop.relic && run.gold >= shop.relic.price) {
    run.gold -= shop.relic.price; shop.relic.sold = true; gainRelic(shop.relic.id); sound('coin'); render();
  } else if (action === 'buy-potion' && run.gold >= shop.potion.price && run.potions.length < 3) {
    run.gold -= shop.potion.price; shop.potion.sold = true; run.potions.push(shop.potion.id); sound('coin'); render();
  } else if (action === 'start-remove') { shop.removing = true; render(); }
  else if (action === 'cancel-remove') { shop.removing = false; render(); }
  else if (action === 'take-relic') {
    if (pendingRelic) gainRelic(pendingRelic); else gainGold(40);
    pendingRelic = null; sound('coin'); completeNode();
  } else if (action === 'view-deck' && run) { returnScreen = screen; screen = 'deck'; render(); }
  else if (action === 'back') { screen = returnScreen; render(); }
  else if (action === 'toggle-sound' && run) { run.sound = !run.sound; render(); }
}

// Drag a hand card onto an enemy (or upward for self/AoE cards); click also works.
let drag = null, suppressClick = false;
app.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('[data-hand]');
  if (!el || screen !== 'combat' || busy) return;
  drag = { idx: Number(el.dataset.hand), x0: e.clientX, y0: e.clientY, clone: null, el };
});
document.addEventListener('pointermove', (e) => {
  if (!drag) return;
  if (!drag.clone && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 14) {
    drag.clone = drag.el.cloneNode(true);
    drag.clone.style.cssText = 'position:fixed;z-index:40;pointer-events:none;transform:rotate(-3deg) scale(1.05);margin:0';
    document.body.appendChild(drag.clone);
    drag.el.style.opacity = '.35';
  }
  if (drag.clone) {
    drag.clone.style.left = `${e.clientX - 81}px`;
    drag.clone.style.top = `${e.clientY - 110}px`;
  }
});
document.addEventListener('pointerup', (e) => {
  if (!drag) return;
  const { idx, clone, y0 } = drag;
  drag = null;
  if (!clone) return;
  clone.remove();
  suppressClick = true;
  setTimeout(() => { suppressClick = false; }, 60);
  const card = combat && combat.hand[idx];
  if (!card) { render(); return; }
  const def = cardDef(card);
  const over = document.elementFromPoint(e.clientX, e.clientY);
  const enemyEl = over && over.closest ? over.closest('[data-enemy]') : null;
  if (def.target === 'enemy' && enemyEl) tryPlay(idx, Number(enemyEl.dataset.enemy));
  else if (def.target !== 'enemy' && y0 - e.clientY > 70) tryPlay(idx);
  else render();
});

document.addEventListener('keydown', (e) => {
  if (screen === 'combat') {
    if (e.key >= '1' && e.key <= '9') tryPlay(Number(e.key) - 1);
    else if (e.key === 'e' || e.key === 'E' || e.key === ' ') { e.preventDefault(); doEndTurn(); }
    else if (e.key === 'Escape') { selectedHand = null; render(); }
  } else if (screen === 'title' && (e.key === 'Enter' || e.key === ' ')) handleAction('start');
});

document.addEventListener('mouseover', (e) => {
  const el = e.target.closest('[data-tip]');
  if (el) {
    tooltip.textContent = el.dataset.tip;
    tooltip.hidden = false;
    const r = el.getBoundingClientRect();
    tooltip.style.left = `${Math.min(r.left, innerWidth - 285)}px`;
    tooltip.style.top = `${r.bottom + 8}px`;
  } else tooltip.hidden = true;
});

// ---------------- screenshot / demo states (?shot=cover|map|reward|boss) ----------------
function setupShot(kind) {
  newRun(20261213);
  if (kind === 'map') {
    run.hp = 54; run.gold = 137; run.floor = 2;
    run.deck.push(inst('ember_rain'), inst('shard_fan'), inst('flare_up', true), inst('lantern_guard'));
    run.relics = ['brass_key', 'cinder_charm'];
    run.potions = ['ember_tonic', 'glass_bomb'];
    let node = map.floors[0][0];
    for (let f = 0; f < 3; f++) {
      node.done = true; currentNode = node;
      const nextId = node.next.find(id => map.byId[id].floor === f + 1) || node.next[0];
      node = map.byId[nextId];
    }
    currentNode.done = true;
    available = currentNode.next;
    screen = 'map';
  } else if (kind === 'reward') {
    run.hp = 49; run.gold = 96; run.floor = 3;
    run.deck.push(inst('cinder_dart'), inst('shard_fan'));
    run.relics = ['oil_lamp'];
    currentNode = map.floors[3][0];
    reward = { gold: 28, potion: 'surge_draught', relic: null,
      cards: [inst('ember_rain'), inst('backdraft'), inst('salt_ward')] };
    screen = 'reward';
  } else {
    const boss = kind === 'boss';
    run.hp = boss ? 63 : 58; run.maxHp = boss ? 82 : 72;
    run.gold = boss ? 214 : 124; run.floor = boss ? 8 : 2;
    run.deck.push(inst('ember_rain'), inst('shard_fan'), inst('oil_slick'), inst('backdraft'),
      inst('flare_up'), inst('lantern_guard'), inst('drown_the_light'), inst('glass_hammer'));
    run.relics = boss ? ['brass_key', 'ember_crown', 'tide_pearl'] : ['brass_key', 'cinder_charm'];
    run.potions = ['ember_tonic', 'glass_bomb'];
    currentNode = boss ? map.boss : map.floors[2][0];
    combat = startCombat(run, boss ? ['glass_leviathan'] : ['tide_wraith', 'lantern_fish'], rng, run.floor);
    combat.turn = boss ? 4 : 3;
    combat.energy = 3;
    combat.block = 9;
    combat.hand = (boss
      ? [inst('lighthouse_beam'), inst('oil_slick'), inst('shard_fan', true), inst('tideglass_aegis'), inst('quick_wick')]
      : [inst('ember_rain'), inst('shard_fan'), inst('oil_slick'), inst('glass_veil'), inst('backdraft')]);
    combat.draw = run.deck.slice(0, 7).map(c => ({ ...c }));
    combat.discard = run.deck.slice(7, 11).map(c => ({ ...c }));
    if (boss) {
      combat.enemies[0].hp = 96;
      combat.enemies[0].status.sear = 5;
      combat.enemies[0].status.exposed = 1;
      combat.status.stoke = 2; combat.status.ward = 4;
      combat.log = ['<b>Glass Leviathan</b> — Shattering Roar.', 'You play <b>Flare Up</b>.', 'Its glass hide is <b>Exposed</b> — strike now!'];
    } else {
      combat.enemies[0].hp = 21; combat.enemies[0].status.sear = 4; combat.enemies[0].status.exposed = 2;
      combat.enemies[1].hp = 19; combat.enemies[1].status.sear = 2; combat.enemies[1].status.stoke = 2;
      combat.log = ['<b>Lantern Fish</b> — Lure Brightens (+2 Stoke).', 'You play <b>Cinder Dart</b>.', 'The Wraith is <b>Exposed</b> and burning.'];
    }
    screen = 'combat';
  }
  render();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) setupShot(shot); else render();

// Small handle for scripted playtests.
window.__ember = { get run() { return run; }, get combat() { return combat; }, get screen() { return screen; } };
