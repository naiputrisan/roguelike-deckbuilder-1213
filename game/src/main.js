// Lantern of the Sunken Stars — game orchestration.
// Screens flow: title → map → (combat → reward | shop | rest | event) → map … → boss → victory.
import { CARDS, RELICS, POTIONS, EVENTS, STARTER_DECK, cardDef, rewardPool } from './data.js';
import { makeRng, shuffle, pick, generateMap, nodeById } from './mapgen.js';
import { startCombat, playCard, endPlayerTurn, encounterFor, healPlayer, log } from './combat.js';
import {
  el, topBar, renderTitle, renderMap, renderCombat, renderReward,
  renderShop, renderRest, renderEvent, renderEnd, deckOverlay, hideOverlay, floater,
} from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const app = document.getElementById('app');
let state = null;
let selected = null;      // hand index awaiting a target
let targetUid = null;     // currently aimed enemy

function newRun(seed) {
  const rng = makeRng(seed ?? Math.floor(Math.random() * 1e9));
  return {
    rng, screen: 'map', hp: 72, maxHp: 72, gold: 99, floor: 0, kills: 0,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], potions: ['tonic'],
    map: generateMap(rng), currentNode: null,
    combat: null, reward: null, shop: null, event: null, eventResult: null,
    muted: isMuted(),
  };
}

function randomCard(rng, elite = false) {
  const roll = rng();
  const rarity = elite ? (roll < 0.45 ? 'rare' : 'uncommon')
    : roll < 0.08 ? 'rare' : roll < 0.42 ? 'uncommon' : 'common';
  return { id: pick(rng, rewardPool(rarity)), up: false };
}

function randomRelic(rng) {
  const unowned = Object.keys(RELICS).filter((id) => !state.relics.includes(id));
  return unowned.length ? pick(rng, unowned) : null;
}

function gainRelic(id) {
  if (!id || state.relics.includes(id)) return;
  state.relics.push(id);
  if (id === 'emberheart') { state.maxHp += 12; healPlayer(state, 12); }
}

function render() {
  app.innerHTML = '';
  if (state.screen !== 'title') {
    app.append(topBar(state, {
      onDeck: () => deckOverlay(state, null, null, hideOverlay),
      onMute: () => { state.muted = !state.muted; setMuted(state.muted); render(); },
    }));
  }
  const main = el('main', 'stage');
  app.append(main);
  if (state.screen === 'title') {
    renderTitle(main, {
      onStart: () => { sfx.bell(); state = newRun(); state.screen = 'map'; render(); },
      onHow: showHow,
    });
  } else if (state.screen === 'map') {
    renderMap(main, state, { onNode: enterNode });
  } else if (state.screen === 'combat') {
    renderCombat(main, state, {
      selected, targetUid,
      onCard: clickCard, onTarget: clickTarget, onEndTurn: endTurn,
      onPotion: usePotion,
      onDeck: () => deckOverlay(state, null, null, hideOverlay),
    });
  } else if (state.screen === 'reward') {
    renderReward(main, state, { onPick: pickReward });
  } else if (state.screen === 'shop') {
    renderShop(main, state, {
      onBuyCard: buyCard, onBuyRelic: buyRelic, onBuyPotion: buyPotion,
      onRemove: removeCardService, onLeave: backToMap,
    });
  } else if (state.screen === 'rest') {
    renderRest(main, state, { onHeal: restHeal, onSmith: restSmith });
  } else if (state.screen === 'event') {
    renderEvent(main, state, { onChoice: eventChoice, onContinue: backToMap });
  } else if (state.screen === 'victory' || state.screen === 'defeat') {
    renderEnd(main, state, { onRestart: () => { state = newRun(); render(); } });
  }
}

function showHow() {
  const overlay = document.getElementById('overlay');
  overlay.innerHTML = '';
  overlay.hidden = false;
  const panel = el('div', 'overlay-panel how-panel');
  panel.append(el('h3', 'overlay-title', 'How to play'));
  const lines = [
    '🗺 Pick a road on the map. Every room is a step down; the Bell Leviathan waits at the bottom.',
    '⚡ Each turn you draw 5 cards and gain 3 Energy. Cards cost Energy — plan around the intents above each enemy.',
    '⚔ Click an attack card, then click its target. Skills and powers play on a single click. Keys 1–9, ←/→ and Enter work too; E ends the turn.',
    '⬢ Block absorbs damage but expires at the start of your turn. Weak = deal 25% less. Vulnerable = take 50% more. Poison ticks every turn.',
    '🂠 After combat, draft 1 of 3 cards (or skip). Elites guard relics. Shops, rests and strange events shape the deck between fights.',
    '✦ Win by silencing the Leviathan. Die, and the lantern relights for a new run — the map and your draws will differ.',
  ];
  for (const line of lines) panel.append(el('p', 'how-line', line));
  const close = el('button', 'big-btn', 'Back');
  close.onclick = hideOverlay;
  panel.append(close);
  overlay.append(panel);
  overlay.onclick = (e) => { if (e.target === overlay) hideOverlay(); };
}

function enterNode(node) {
  sfx.click();
  state.currentNode = node.id;
  node.done = true;
  state.floor = node.row + 1;
  selected = null; targetUid = null;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    if (node.type === 'boss') sfx.bell();
    startCombat(state, encounterFor(state, node.type));
    state.screen = 'combat';
    log(state, node.type === 'boss' ? 'The bell tolls under the water…' : 'Enemies approach!');
  } else if (node.type === 'shop') {
    state.shop = makeShop();
    state.screen = 'shop';
  } else if (node.type === 'rest') {
    state.screen = 'rest';
  } else if (node.type === 'event') {
    state.event = pick(state.rng, EVENTS);
    state.eventResult = null;
    state.screen = 'event';
  }
  render();
}

function makeShop() {
  const rng = state.rng;
  const priceOf = (card) => ({ common: 45, uncommon: 75, rare: 150 }[CARDS[card.id].rarity] + Math.floor(rng() * 16));
  const cards = Array.from({ length: 5 }, () => {
    const card = randomCard(rng);
    return { card, price: priceOf(card), sold: false };
  });
  const relicId = randomRelic(rng);
  return {
    cards,
    relic: relicId ? { id: relicId, price: 160 + Math.floor(rng() * 40), sold: false } : null,
    potion: { id: pick(rng, Object.keys(POTIONS)), price: 50, sold: false },
    removePrice: 75,
  };
}

function backToMap() {
  state.screen = 'map';
  render();
}

function clickCard(index) {
  const c = state.combat;
  const card = c.hand[index];
  if (!card) return;
  const def = cardDef(card.id, card.up);
  if (def.cost > c.energy) { floater('Not enough Energy!', 'floater-warn', 50, 62); return; }
  if (def.kind === 'attack' && !def.all) {
    const living = c.enemies.filter((e) => e.hp > 0);
    if (living.length === 1) { playAt(index, living[0].uid); return; }
    selected = selected === index ? null : index;
    targetUid = living[0]?.uid ?? null;
    sfx.click();
    render();
    return;
  }
  playAt(index, null);
}

function clickTarget(uid) {
  targetUid = uid;
  if (selected !== null) playAt(selected, uid);
  else render();
}

function playAt(index, uid) {
  const result = playCard(state, index, uid);
  selected = null; targetUid = null;
  if (!result.ok) { render(); return; }
  sfx.play();
  for (const ev of result.events) {
    if (ev.type === 'hit') { sfx.hit(); floater(`-${ev.amount}`, 'floater-dmg', 72 + Math.random() * 10, 30 + Math.random() * 8); }
    if (ev.type === 'block') { sfx.block(); floater(`⬢ +${ev.amount}`, 'floater-block', 22, 42); }
    if (ev.type === 'heal') floater(`♥ +${ev.amount}`, 'floater-heal', 22, 36);
    if (ev.type === 'draw') sfx.draw();
  }
  afterCombatAction();
}

function endTurn() {
  selected = null; targetUid = null;
  const events = endPlayerTurn(state);
  for (const ev of events) {
    if (ev.type === 'hurt' && ev.amount > 0) { sfx.hurt(); floater(`-${ev.amount}`, 'floater-hurt', 22, 34); }
    if (ev.type === 'hurt' && ev.amount === 0) floater('Blocked!', 'floater-block', 22, 34);
    if (ev.type === 'poison') floater(`☠ -${ev.amount}`, 'floater-poison', 74, 28);
    if (ev.type === 'hit') floater(`✸ -${ev.amount}`, 'floater-dmg', 74, 30);
  }
  afterCombatAction();
}

function afterCombatAction() {
  const c = state.combat;
  if (c.over && c.won) {
    state.kills += c.enemies.length;
    const node = nodeById(state.map, state.currentNode);
    if (node?.type === 'boss') {
      state.screen = 'victory';
      sfx.victory();
      render();
      return;
    }
    if (state.relics.includes('oilskin')) healPlayer(state, 4);
    let gold = 18 + Math.floor(state.rng() * 22) + state.floor * 2;
    if (node?.type === 'elite') gold += 35;
    if (state.relics.includes('deeppocket')) gold = Math.floor(gold * 1.4);
    state.gold += gold;
    const relic = node?.type === 'elite' ? randomRelic(state.rng) : null;
    if (relic) gainRelic(relic);
    const potion = state.rng() < 0.35 && state.potions.length < 3
      ? pick(state.rng, Object.keys(POTIONS)) : null;
    if (potion) state.potions.push(potion);
    state.reward = {
      title: node?.type === 'elite' ? '♛ Elite slain!' : 'Victory!',
      subtitle: 'The tide recedes. Choose what the wreckage offers:',
      gold, relic, potion,
      cards: [randomCard(state.rng, node?.type === 'elite'),
              randomCard(state.rng, node?.type === 'elite'),
              randomCard(state.rng, node?.type === 'elite')],
    };
    state.screen = 'reward';
    sfx.reward();
  } else if (c.over && !c.won) {
    state.screen = 'defeat';
    sfx.death();
  }
  render();
}

function pickReward(index) {
  if (index >= 0) {
    state.deck.push(state.reward.cards[index]);
    sfx.coin();
  }
  state.reward = null;
  backToMap();
}

function usePotion(index) {
  const pid = state.potions[index];
  if (!pid || !state.combat || state.combat.over) return;
  state.potions.splice(index, 1);
  const c = state.combat;
  if (pid === 'tonic') c.energy += 2;
  if (pid === 'salve') healPlayer(state, 12);
  if (pid === 'shield') c.playerBlock += 14;
  if (pid === 'bomb') {
    for (const e of c.enemies) if (e.hp > 0) { e.hp -= 12; floater('-12', 'floater-dmg', 74, 30); }
    sfx.hit();
  }
  log(state, `Drank ${POTIONS[pid].name}.`);
  if (c.enemies.every((e) => e.hp <= 0)) { c.over = true; c.won = true; }
  afterCombatAction();
}

function buyCard(i) {
  const item = state.shop.cards[i];
  if (item.sold || state.gold < item.price) return;
  state.gold -= item.price;
  item.sold = true;
  state.deck.push(item.card);
  sfx.shop();
  render();
}
function buyRelic() {
  const r = state.shop.relic;
  if (!r || r.sold || state.gold < r.price) return;
  state.gold -= r.price;
  r.sold = true;
  gainRelic(r.id);
  sfx.reward();
  render();
}
function buyPotion() {
  const p = state.shop.potion;
  if (!p || p.sold || state.gold < p.price || state.potions.length >= 3) return;
  state.gold -= p.price;
  p.sold = true;
  state.potions.push(p.id);
  sfx.coin();
  render();
}
function removeCardService() {
  if (state.gold < state.shop.removePrice) return;
  deckOverlay(state, 'Choose a card to remove forever', (deckIndex) => {
    state.gold -= state.shop.removePrice;
    state.shop.removePrice += 25;
    state.deck.splice(deckIndex, 1);
    hideOverlay();
    sfx.coin();
    render();
  }, hideOverlay);
}

function restHeal() {
  healPlayer(state, Math.floor(state.maxHp * 0.3));
  sfx.reward();
  backToMap();
}
function restSmith() {
  deckOverlay(state, 'Choose a card to upgrade', (deckIndex) => {
    state.deck[deckIndex].up = true;
    hideOverlay();
    sfx.reward();
    backToMap();
  }, hideOverlay);
}

function eventChoice(i) {
  const choice = state.event.choices[i];
  const rng = state.rng;
  let result = 'Nothing happens.';
  switch (choice.effect) {
    case 'relic': {
      state.gold -= 40;
      const id = randomRelic(rng);
      if (id) { gainRelic(id); result = `The shrine exhales. You gain the ${RELICS[id].name}: ${RELICS[id].text}`; }
      else result = 'The shrine is empty. Your gold sinks anyway.';
      break;
    }
    case 'heal10': healPlayer(state, 10); result = 'Salt water, then warmth. Heal 10 HP.'; break;
    case 'greed': state.gold += 70; state.hp -= 6; result = 'Glass stars, sharp edges. +70 gold, −6 HP.'; break;
    case 'rare': {
      const card = { id: pick(rng, rewardPool('rare')), up: false };
      state.deck.push(card);
      result = `The chart burns a new constellation into your deck: ${CARDS[card.id].name}.`;
      break;
    }
    case 'gold55': state.gold += 55; result = 'Brass, rope, a purse of dry coins. +55 gold.'; break;
    case 'upgradeRandom': {
      const candidates = state.deck.filter((c) => !c.up);
      if (candidates.length) {
        const c = pick(rng, candidates);
        c.up = true;
        result = `By firelight you re-ink ${CARDS[c.id].name} into ${CARDS[c.id].name}+.`;
      }
      break;
    }
    case 'trade': {
      const removed = state.deck.splice(Math.floor(rng() * state.deck.length), 1)[0];
      const gained = { id: pick(rng, rewardPool('uncommon')), up: false };
      state.deck.push(gained);
      result = `Your reflection keeps ${CARDS[removed.id].name}. You keep ${CARDS[gained.id].name}.`;
      break;
    }
    case 'drink': state.maxHp += 6; state.hp -= 8; result = 'Cold stars, colder stomach. +6 Max HP, −8 HP.'; break;
    default: result = 'You walk on. The tide keeps its secrets.';
  }
  if (state.hp <= 0) { state.screen = 'defeat'; sfx.death(); render(); return; }
  state.eventResult = result;
  sfx.reward();
  render();
}

// ---- keyboard ----
document.addEventListener('keydown', (e) => {
  if (!state) return;
  if (e.key === 'd' || e.key === 'D') { deckOverlay(state, null, null, hideOverlay); return; }
  if (e.key === 'Escape') { hideOverlay(); selected = null; render(); return; }
  if (state.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
    state = newRun(); render(); return;
  }
  if (state.screen !== 'combat') return;
  const c = state.combat;
  if (e.key >= '1' && e.key <= '9') { clickCard(Number(e.key) - 1); return; }
  if (e.key === 'e' || e.key === 'E' || e.key === ' ') { e.preventDefault(); endTurn(); return; }
  const living = c.enemies.filter((en) => en.hp > 0);
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    if (!living.length) return;
    let idx = living.findIndex((en) => en.uid === targetUid);
    idx = (idx + (e.key === 'ArrowRight' ? 1 : -1) + living.length) % living.length;
    targetUid = living[idx].uid;
    render();
    return;
  }
  if (e.key === 'Enter' && selected !== null && targetUid) playAt(selected, targetUid);
});

// ---- showcase states for screenshots (hash routes; normal play starts fresh) ----
function showcase(name) {
  state = newRun(1213);
  state.hp = 58; state.gold = 186; state.floor = 5;
  state.relics = ['brasskey', 'cometshard', 'oilskin'];
  state.potions = ['bomb', 'salve'];
  state.deck.push(
    { id: 'twin', up: true }, { id: 'sweep', up: false }, { id: 'stoke', up: false },
    { id: 'venom', up: false }, { id: 'bulwark', up: true }, { id: 'chart', up: false },
    { id: 'pin', up: false }, { id: 'mirror', up: false },
  );
  // mark a believable path down the map
  let node = state.map[0][1];
  for (let r = 0; r < 4 && node; r++) {
    node.done = true;
    state.currentNode = node.id;
    node = nodeById(state.map, node.next[0]);
  }
  if (name === 'map') { state.screen = 'map'; render(); return; }
  if (name === 'reward') {
    state.reward = {
      title: '♛ Elite slain!', subtitle: 'The Bell Warden cracks open. Choose what the wreckage offers:',
      gold: 84, relic: 'tidebell', potion: 'shield',
      cards: [{ id: 'supernova', up: false }, { id: 'constellation', up: false }, { id: 'leviathan', up: false }],
    };
    gainRelic('tidebell');
    state.screen = 'reward';
    render();
    return;
  }
  if (name === 'boss') {
    state.floor = 12; state.hp = 64;
    startCombat(state, ['leviathan']);
    const c = state.combat;
    c.enemies[0].hp = 132; c.enemies[0].vuln = 2; c.enemies[0].poison = 5;
    c.enemies[0].intent = c.enemies[0].moves[2]; // Attack 8×3
    c.hand = [
      { id: 'twin', up: true }, { id: 'bulwark', up: true }, { id: 'stoke', up: false },
      { id: 'venom', up: false }, { id: 'phoenix', up: false },
    ];
    c.playerBlock = 9; c.str = 2; c.energy = 3; c.turn = 4;
    c.log = ['The bell tolls under the water…', 'Played Twin Comets+.', '— Turn 4 —'];
    state.screen = 'combat';
    render();
    return;
  }
  // default showcase: mid-combat vs two enemies
  startCombat(state, ['monk', 'jelly']);
  const c = state.combat;
  c.enemies[0].hp = 31; c.enemies[0].vuln = 2; c.enemies[0].intent = c.enemies[0].moves[2];
  c.enemies[1].hp = 24; c.enemies[1].poison = 4; c.enemies[1].intent = c.enemies[1].moves[0];
  c.hand = [
    { id: 'twin', up: true }, { id: 'sweep', up: false }, { id: 'bulwark', up: true },
    { id: 'pin', up: false }, { id: 'chart', up: false }, { id: 'kindle', up: false },
  ];
  c.playerBlock = 11; c.str = 1; c.energy = 3; c.turn = 3;
  c.log = ['Drowned Acolyte attacks.', 'Played Salt Ward.', '— Turn 3 —'];
  state.screen = 'combat';
  render();
}

const hash = location.hash.replace('#', '');
if (['combat', 'map', 'reward', 'boss'].includes(hash)) {
  showcase(hash);
} else {
  state = newRun();
  state.screen = 'title';
  render();
}
