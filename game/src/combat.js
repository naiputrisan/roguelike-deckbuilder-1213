// Combat engine: turns, energy, piles, statuses and enemy intents.
// Pure state transitions — rendering lives in render.js, wiring in main.js.
import { ENEMIES, cardDef } from './data.js';
import { shuffle, pick } from './mapgen.js';

export function makeEnemy(rng, id, floorScale = 0) {
  const def = ENEMIES[id];
  const hp = def.hp[0] + Math.floor(rng() * (def.hp[1] - def.hp[0] + 1)) + floorScale;
  return {
    uid: Math.random().toString(36).slice(2, 8),
    id, name: def.name, art: def.art, hue: def.hue,
    hp, maxHp: hp, block: 0, str: 0, weak: 0, vuln: 0, poison: 0,
    moves: def.moves, moveIdx: Math.floor(rng() * def.moves.length),
    intent: null, elite: !!def.elite, boss: !!def.boss, flash: 0,
  };
}

export function chooseIntent(rng, enemy) {
  // Mostly walk the move table in order (readable patterns), sometimes skip.
  enemy.moveIdx = (enemy.moveIdx + 1 + (rng() < 0.25 ? 1 : 0)) % enemy.moves.length;
  enemy.intent = enemy.moves[enemy.moveIdx];
  return enemy.intent;
}

export function intentLabel(enemy) {
  const m = enemy.intent;
  if (!m) return { icon: '…', text: 'Thinking' };
  if (m.kind === 'attack') {
    const per = Math.max(0, m.dmg + enemy.str - (enemy.weak > 0 ? Math.ceil((m.dmg + enemy.str) * 0.25) : 0));
    return { icon: '⚔', text: m.hits ? `Attack ${per}×${m.hits}` : `Attack ${per}`, danger: per * (m.hits || 1) };
  }
  if (m.kind === 'block') return { icon: '⬢', text: `Defend ${m.blk}` };
  if (m.kind === 'buff') return { icon: '⬆', text: m.label || `+${m.str} Strength` };
  if (m.kind === 'debuff') return { icon: '⬇', text: m.label || 'Debuff' };
  if (m.kind === 'poison') return { icon: '☠', text: `Poison ${m.poison}` };
  return { icon: '?', text: m.kind };
}

export function startCombat(state, enemyIds) {
  const rng = state.rng;
  const c = {
    enemies: enemyIds.map((id) => makeEnemy(rng, id, Math.floor(state.floor / 3))),
    drawPile: shuffle(rng, state.deck.map((card) => ({ ...card }))),
    hand: [], discard: [], exhaust: [],
    energy: 3, maxEnergy: 3, turn: 0, over: false, won: false,
    playerBlock: 0, str: 0, weak: 0, vuln: 0, poison: 0, thorns: 0,
    regen: 0, extraDraw: 0, retainBlock: false, log: [],
  };
  if (state.relics.includes('brasskey')) c.playerBlock += 6;
  if (state.relics.includes('cometshard')) c.str += 1;
  if (state.relics.includes('barnacle')) c.thorns += 2;
  state.combat = c;
  for (const e of c.enemies) chooseIntent(rng, e);
  beginPlayerTurn(state, true);
  return c;
}

export function drawCards(state, n) {
  const c = state.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) break;
    if (!c.drawPile.length) {
      if (!c.discard.length) break;
      c.drawPile = shuffle(state.rng, c.discard);
      c.discard = [];
      log(state, 'Discard pile shuffled into the deck.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

export function beginPlayerTurn(state, first = false) {
  const c = state.combat;
  c.turn += 1;
  if (!c.retainBlock) c.playerBlock = 0;
  c.energy = c.maxEnergy + (first && state.relics.includes('tidebell') ? 1 : 0);
  if (c.regen) healPlayer(state, c.regen);
  if (c.poison > 0) {
    damagePlayer(state, c.poison, true);
    c.poison = Math.max(0, c.poison - 1);
  }
  let draw = 5 + c.extraDraw;
  if (first && state.relics.includes('secondwind')) draw += 1;
  drawCards(state, draw);
  log(state, `— Turn ${c.turn} —`);
}

export function healPlayer(state, n) {
  state.hp = Math.min(state.maxHp, state.hp + n);
}

export function damagePlayer(state, amount, ignoreBlock = false) {
  const c = state.combat;
  let dmg = amount;
  if (c && !ignoreBlock) {
    const blocked = Math.min(c.playerBlock, dmg);
    c.playerBlock -= blocked;
    dmg -= blocked;
  }
  state.hp -= dmg;
  return dmg;
}

function damageEnemy(state, enemy, raw) {
  const c = state.combat;
  let dmg = raw + c.str;
  if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  enemy.hp -= dmg - blocked;
  enemy.flash = Date.now();
  return dmg - blocked;
}

export function log(state, msg) {
  if (state.combat) {
    state.combat.log.unshift(msg);
    state.combat.log = state.combat.log.slice(0, 9);
  }
}

// Play hand[index]; targetUid required for single-target attacks.
// Returns {ok, events:[{type, targetUid, amount}]} for sound/floaters.
export function playCard(state, index, targetUid) {
  const c = state.combat;
  const card = c.hand[index];
  if (!card || c.over) return { ok: false };
  const def = cardDef(card.id, card.up);
  if (def.cost > c.energy) return { ok: false, reason: 'energy' };
  const living = c.enemies.filter((e) => e.hp > 0);
  let target = living.find((e) => e.uid === targetUid) || living[0];
  if (def.kind === 'attack' && !def.all && !target) return { ok: false };

  c.energy -= def.cost;
  c.hand.splice(index, 1);
  const events = [{ type: 'play', card: def.name }];

  const targets = def.all ? living : (target ? [target] : []);
  if (def.dmg) {
    for (const t of targets) {
      const hits = def.hits || 1;
      for (let h = 0; h < hits && t.hp > 0; h++) {
        const dealt = damageEnemy(state, t, def.dmg);
        events.push({ type: 'hit', targetUid: t.uid, amount: dealt });
      }
      if (def.healOnKill && t.hp <= 0) { healPlayer(state, def.healOnKill); events.push({ type: 'heal', amount: def.healOnKill }); }
    }
  }
  for (const t of targets) {
    if (def.weak) t.weak += def.weak;
    if (def.vuln) t.vuln += def.vuln;
    if (def.poison) t.poison += def.poison;
  }
  if (def.blk) { c.playerBlock += def.blk; events.push({ type: 'block', amount: def.blk }); }
  if (def.energy) c.energy += def.energy;
  if (def.heal) { healPlayer(state, def.heal); events.push({ type: 'heal', amount: def.heal }); }
  if (def.str) c.str += def.str;
  if (def.thorns) c.thorns += def.thorns;
  if (def.regen) c.regen += def.regen;
  if (def.drawPerTurn) c.extraDraw += def.drawPerTurn;
  if (def.retainBlock) c.retainBlock = true;
  if (def.weakSelf) c.weak += def.weakSelf;
  if (def.draw) { drawCards(state, def.draw); events.push({ type: 'draw' }); }
  if (def.discardRandom && c.hand.length) {
    const i = Math.floor(state.rng() * c.hand.length);
    c.discard.push(c.hand.splice(i, 1)[0]);
  }

  if (def.exhaust || def.kind === 'power') c.exhaust.push(card);
  else c.discard.push(card);
  log(state, `Played ${def.name}${def.up ? '+' : ''}.`);
  checkCombatEnd(state);
  return { ok: true, events };
}

export function checkCombatEnd(state) {
  const c = state.combat;
  if (!c || c.over) return;
  if (state.hp <= 0) { c.over = true; c.won = false; return; }
  if (c.enemies.every((e) => e.hp <= 0)) { c.over = true; c.won = true; }
}

export function endPlayerTurn(state) {
  const c = state.combat;
  if (!c || c.over) return [];
  const events = [];
  c.discard.push(...c.hand);
  c.hand = [];
  if (c.weak > 0) c.weak -= 1;
  if (c.vuln > 0) c.vuln -= 1;

  for (const enemy of c.enemies) {
    if (enemy.hp <= 0 || state.hp <= 0) continue;
    // Poison ticks before the enemy acts.
    if (enemy.poison > 0) {
      enemy.hp -= enemy.poison;
      events.push({ type: 'poison', targetUid: enemy.uid, amount: enemy.poison });
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (enemy.hp <= 0) continue;
    }
    enemy.block = 0;
    const m = enemy.intent;
    if (m.kind === 'attack') {
      const hits = m.hits || 1;
      for (let h = 0; h < hits; h++) {
        let dmg = m.dmg + enemy.str;
        if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
        const dealt = damagePlayer(state, Math.max(0, dmg));
        events.push({ type: 'hurt', amount: dealt, from: enemy.name });
        if (c.thorns > 0) {
          enemy.hp -= c.thorns;
          events.push({ type: 'hit', targetUid: enemy.uid, amount: c.thorns });
        }
        if (state.hp <= 0 || enemy.hp <= 0) break;
      }
      log(state, `${enemy.name} attacks.`);
    } else if (m.kind === 'block') {
      enemy.block += m.blk;
      log(state, `${enemy.name} defends.`);
    } else if (m.kind === 'buff') {
      enemy.str += m.str || 0;
      log(state, `${enemy.name}: ${m.label || 'grows stronger'}.`);
    } else if (m.kind === 'debuff') {
      if (m.weak) c.weak += m.weak;
      if (m.vuln) c.vuln += m.vuln;
      log(state, `${enemy.name}: ${m.label || 'weakens you'}.`);
    } else if (m.kind === 'poison') {
      c.poison += m.poison;
      log(state, `${enemy.name} poisons you (${m.poison}).`);
    }
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vuln > 0) enemy.vuln -= 1;
    chooseIntent(state.rng, enemy);
  }
  checkCombatEnd(state);
  if (!c.over) beginPlayerTurn(state);
  return events;
}

export function encounterFor(state, nodeType) {
  const rng = state.rng;
  const floor = state.floor;
  if (nodeType === 'boss') return ['leviathan'];
  if (nodeType === 'elite') return [pick(rng, ['warden', 'siren'])];
  const early = [['gull'], ['crab'], ['gull', 'gull'], ['jelly'], ['eel']];
  const mid = [['crab', 'gull'], ['jelly', 'eel'], ['monk'], ['hermit'], ['eel', 'gull'], ['monk', 'jelly']];
  const late = [['monk', 'crab'], ['hermit', 'jelly'], ['monk', 'eel'], ['crab', 'crab'], ['monk', 'monk']];
  if (floor <= 2) return pick(rng, early);
  if (floor <= 6) return pick(rng, mid);
  return pick(rng, late);
}
