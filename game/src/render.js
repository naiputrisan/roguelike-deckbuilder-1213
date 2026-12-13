// Rendering: builds each screen as DOM from game state.
// Screens: title, map, combat, reward, shop, rest, event, end.
import { CARDS, RELICS, POTIONS, cardDef, cardText } from './data.js';
import { intentLabel } from './combat.js';
import { NODE_META, reachableIds } from './mapgen.js';

export function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function enemyArt(art, hue, boss) {
  const c = `hsl(${hue} 65% 62%)`;
  const dark = `hsl(${hue} 55% 30%)`;
  const shapes = {
    gull: `<ellipse cx="60" cy="62" rx="34" ry="24" fill="${c}"/><path d="M28 58 Q4 30 18 18 Q38 34 44 52Z" fill="${dark}"/><path d="M92 58 Q116 30 102 18 Q82 34 76 52Z" fill="${dark}"/><circle cx="60" cy="40" r="16" fill="${c}"/><path d="M60 48 L84 56 L60 60Z" fill="#ffb340"/><circle cx="54" cy="38" r="3.4" fill="#0b1020"/><circle cx="68" cy="38" r="3.4" fill="#0b1020"/>`,
    crab: `<ellipse cx="60" cy="70" rx="40" ry="26" fill="${c}"/><path d="M24 58 Q2 44 10 22 Q30 26 34 48Z" fill="${dark}"/><path d="M96 58 Q118 44 110 22 Q90 26 86 48Z" fill="${dark}"/><path d="M30 90 L14 106 M44 94 L36 110 M90 90 L106 106 M76 94 L84 110" stroke="${dark}" stroke-width="6" stroke-linecap="round"/><circle cx="46" cy="52" r="5" fill="#0b1020"/><circle cx="74" cy="52" r="5" fill="#0b1020"/><path d="M44 74 Q60 84 76 74" stroke="#0b1020" stroke-width="4" fill="none"/>`,
    jelly: `<path d="M24 62 Q24 16 60 14 Q96 16 96 62 Q84 52 72 62 Q60 52 48 62 Q36 52 24 62Z" fill="${c}" opacity="0.92"/><path d="M36 64 Q30 88 38 108 M52 64 Q48 92 54 112 M68 64 Q72 92 66 112 M84 64 Q90 88 82 108" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.75"/><circle cx="48" cy="42" r="4" fill="#0b1020"/><circle cx="72" cy="42" r="4" fill="#0b1020"/><circle cx="60" cy="30" r="7" fill="#ffe9a8"/>`,
    eel: `<path d="M14 92 Q40 40 66 66 Q88 88 108 34" stroke="${c}" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M14 92 Q40 40 66 66 Q88 88 108 34" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.5"/><circle cx="104" cy="40" r="4" fill="#0b1020"/><path d="M108 30 L118 20 L112 40Z" fill="#ffe9a8"/>`,
    monk: `<path d="M34 112 L44 44 Q60 30 76 44 L86 112Z" fill="${dark}"/><circle cx="60" cy="38" r="17" fill="${c}"/><path d="M40 34 Q60 8 80 34 Q60 24 40 34Z" fill="${dark}"/><circle cx="53" cy="38" r="3" fill="#ffe9a8"/><circle cx="67" cy="38" r="3" fill="#ffe9a8"/><rect x="55" y="62" width="10" height="16" rx="3" fill="#ffb340"/><path d="M44 84 Q60 92 76 84" stroke="${c}" stroke-width="5" fill="none"/>`,
    hermit: `<path d="M22 92 Q18 40 62 30 Q104 38 100 88 Q62 102 22 92Z" fill="${c}"/><path d="M38 84 Q36 50 62 44 Q88 50 86 82" stroke="${dark}" stroke-width="6" fill="none"/><circle cx="60" cy="66" r="13" fill="${dark}"/><circle cx="55" cy="63" r="2.6" fill="#ffe9a8"/><circle cx="65" cy="63" r="2.6" fill="#ffe9a8"/><path d="M28 96 L12 108 M92 96 L108 108" stroke="${dark}" stroke-width="6" stroke-linecap="round"/>`,
    warden: `<rect x="38" y="18" width="44" height="58" rx="20" fill="${c}"/><rect x="30" y="70" width="60" height="12" rx="6" fill="${dark}"/><circle cx="60" cy="92" r="9" fill="#ffb340"/><circle cx="48" cy="44" r="4.4" fill="#0b1020"/><circle cx="72" cy="44" r="4.4" fill="#0b1020"/><path d="M38 60 Q16 76 20 104 M82 60 Q104 76 100 104" stroke="${dark}" stroke-width="9" fill="none" stroke-linecap="round"/>`,
    siren: `<path d="M60 14 Q92 34 84 70 Q96 96 74 112 Q60 92 46 112 Q24 96 36 70 Q28 34 60 14Z" fill="${c}"/><circle cx="60" cy="42" r="16" fill="hsl(${hue} 70% 78%)"/><circle cx="54" cy="40" r="3" fill="#0b1020"/><circle cx="66" cy="40" r="3" fill="#0b1020"/><ellipse cx="60" cy="52" rx="5" ry="7" fill="#0b1020"/><path d="M34 66 Q14 60 10 42 M86 66 Q106 60 110 42" stroke="${dark}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
    leviathan: `<path d="M18 100 Q6 118 20 116 Q30 104 34 96 M102 100 Q114 118 100 116 Q90 104 86 96" stroke="${dark}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M8 94 Q24 26 62 34 Q102 26 114 86 Q88 110 46 104 Q16 108 8 94Z" fill="${dark}"/><path d="M20 88 Q34 40 62 44 Q92 40 102 82 Q78 98 46 94 Q26 96 20 88Z" fill="${c}" opacity="0.55"/><rect x="47" y="0" width="28" height="38" rx="13" fill="#8a6d35"/><rect x="42" y="32" width="38" height="8" rx="4" fill="#ffb340"/><circle cx="61" cy="47" r="6.5" fill="#ffb340"/><circle cx="40" cy="64" r="5.5" fill="#ffe9a8"/><circle cx="84" cy="64" r="5.5" fill="#ffe9a8"/><path d="M28 90 Q62 74 96 90 L87 104 Q62 92 37 104Z" fill="#0b1020"/><path d="M42 86 L47 100 L53 85 M62 83 L67 99 L73 84 M80 86 L84 98 L89 88" fill="#fff6dd"/>`,
  };
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 120 120');
  svg.setAttribute('class', boss ? 'enemy-svg boss-svg' : 'enemy-svg');
  svg.innerHTML = shapes[art] || shapes.jelly;
  return svg;
}

export function heroArt() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 120 120');
  svg.setAttribute('class', 'hero-svg');
  svg.innerHTML = `
    <path d="M38 114 L46 52 Q60 40 74 52 L82 114Z" fill="#274b63"/>
    <path d="M46 52 Q60 40 74 52 L78 84 Q60 76 42 84Z" fill="#35617f"/>
    <circle cx="60" cy="36" r="16" fill="#f2c79b"/>
    <path d="M40 32 Q60 6 80 32 L72 26 Q60 18 48 26Z" fill="#17344a"/>
    <circle cx="54" cy="36" r="2.6" fill="#14202e"/><circle cx="66" cy="36" r="2.6" fill="#14202e"/>
    <path d="M74 62 Q92 58 94 74" stroke="#f2c79b" stroke-width="7" fill="none" stroke-linecap="round"/>
    <rect x="86" y="70" width="18" height="24" rx="4" fill="#3a2c14" stroke="#ffb340" stroke-width="2.4"/>
    <circle cx="95" cy="82" r="6.5" fill="#ffd76a"/>
    <path d="M88 70 Q95 60 102 70" stroke="#ffb340" stroke-width="2.4" fill="none"/>
    <path d="M46 66 Q34 80 38 96" stroke="#f2c79b" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  return svg;
}

export function cardElement(card, opts = {}) {
  const def = cardDef(card.id, card.up);
  const node = el('button', `card rarity-${def.rarity} kind-${def.kind}${opts.selected ? ' selected' : ''}${opts.disabled ? ' unplayable' : ''}`);
  node.type = 'button';
  node.dataset.cardId = card.id;
  const cost = el('span', 'card-cost', String(def.cost));
  const name = el('span', 'card-name', def.name + (card.up ? '+' : ''));
  const art = el('span', `card-art art-${def.art}`);
  art.append(el('span', 'card-icon', def.icon));
  const kind = el('span', 'card-kind', def.kind.toUpperCase() + (def.exhaust ? ' · EXHAUST' : ''));
  const text = el('span', 'card-text', cardText(def));
  node.append(cost, name, art, kind, text);
  if (opts.keyHint) node.append(el('span', 'card-key', opts.keyHint));
  if (opts.price !== undefined) node.append(el('span', 'card-price', `⬔ ${opts.price}`));
  return node;
}

export function statusChips(entity, isPlayer) {
  const chips = [];
  const add = (label, val, cls) => { if (val) chips.push([`${label} ${val}`, cls]); };
  add('⬢ Block', isPlayer ? entity.playerBlock : entity.block, 'chip-block');
  add('⬆ Str', entity.str, 'chip-buff');
  add('⬇ Weak', entity.weak, 'chip-debuff');
  add('◎ Vuln', entity.vuln, 'chip-debuff');
  add('☠ Poison', entity.poison, 'chip-poison');
  if (isPlayer) { add('✸ Thorns', entity.thorns, 'chip-buff'); add('♡ Regen', entity.regen, 'chip-buff'); }
  const wrap = el('div', 'chips');
  for (const [label, cls] of chips) wrap.append(el('span', `chip ${cls}`, label));
  return wrap;
}

export function topBar(state, handlers) {
  const bar = el('header', 'topbar');
  const title = el('div', 'brand', '✦ LANTERN OF THE SUNKEN STARS');
  const stats = el('div', 'run-stats');
  stats.append(
    el('span', 'stat hp-stat', `♥ ${Math.max(0, state.hp)}/${state.maxHp}`),
    el('span', 'stat gold-stat', `⬔ ${state.gold} gold`),
    el('span', 'stat', `Floor ${state.floor}`),
  );
  const deckBtn = el('button', 'bar-btn', `▦ Deck ${state.deck.length}`);
  deckBtn.onclick = handlers.onDeck;
  const muteBtn = el('button', 'bar-btn', state.muted ? '♪ Sound off' : '♫ Sound on');
  muteBtn.onclick = handlers.onMute;
  const relics = el('div', 'relic-row');
  for (const id of state.relics) {
    const r = RELICS[id];
    const chip = el('span', 'relic-chip', `${r.icon} ${r.name}`);
    chip.title = r.text;
    relics.append(chip);
  }
  bar.append(title, stats, relics, deckBtn, muteBtn);
  return bar;
}

export function renderTitle(root, handlers) {
  const wrap = el('section', 'screen title-screen');
  const stars = el('div', 'starfield');
  wrap.append(stars);
  wrap.append(el('p', 'title-kicker', 'A ROGUELIKE DECKBUILDER · ONE LANTERN · TWELVE FLOORS · NO WAY BACK UP'));
  wrap.append(el('h1', 'game-title', 'LANTERN OF\nTHE SUNKEN STARS'));
  wrap.append(el('p', 'title-sub',
    'The observatory drowned, but its stars kept shining under the water. Carry the last lantern down, ' +
    'build a deck from what the tide gives you, read every enemy’s intent — and silence the Bell Leviathan.'));
  const hero = el('div', 'title-hero');
  hero.append(heroArt());
  wrap.append(hero);
  const start = el('button', 'big-btn', '▶  Begin the descent');
  start.onclick = handlers.onStart;
  const how = el('button', 'ghost-btn', 'How to play');
  how.onclick = handlers.onHow;
  const btns = el('div', 'title-btns');
  btns.append(start, how);
  wrap.append(btns);
  wrap.append(el('p', 'title-keys', 'Mouse: click a card, then a target · Keys: 1–9 play · ←/→ aim · E end turn · D view deck'));
  root.append(wrap);
}

export function renderMap(root, state, handlers) {
  const wrap = el('section', 'screen map-screen');
  wrap.append(el('h2', 'screen-title', 'Choose your road down'));
  wrap.append(el('p', 'screen-sub', '⚔ combat · ♛ elite (relic) · ♨ rest · ⬔ shop · ? unknown · ♆ the Bell Leviathan waits at the top'));
  const board = el('div', 'map-board');
  const rows = state.map;
  const reach = new Set(reachableIds(rows, state.currentNode));
  const rowH = 100 / rows.length;
  // edges
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'map-edges');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('preserveAspectRatio', 'none');
  const pos = (n) => [n.x * 100, 100 - (n.row + 0.5) * rowH];
  for (const row of rows) for (const n of row) for (const nextId of n.next) {
    const target = rows.flat().find((m) => m.id === nextId);
    if (!target) continue;
    const [x1, y1] = pos(n); const [x2, y2] = pos(target);
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', x1); line.setAttribute('y1', y1);
    line.setAttribute('x2', x2); line.setAttribute('y2', y2);
    line.setAttribute('class', n.done && target.done ? 'edge done' : (reach.has(target.id) && (n.id === state.currentNode || !state.currentNode) ? 'edge live' : 'edge'));
    svg.append(line);
  }
  board.append(svg);
  for (const row of rows) for (const n of row) {
    const [x, y] = pos(n);
    const meta = NODE_META[n.type];
    const btn = el('button', `map-node node-${n.type}${n.done ? ' done' : ''}${reach.has(n.id) ? ' reachable' : ''}${n.id === state.currentNode ? ' current' : ''}`);
    btn.style.left = `${x}%`;
    btn.style.top = `${y}%`;
    btn.append(el('span', 'node-icon', n.done ? '✓' : meta.icon));
    btn.append(el('span', 'node-label', n.type === 'boss' ? 'BOSS' : meta.label.split(' ')[0]));
    btn.title = meta.label;
    btn.disabled = !reach.has(n.id);
    btn.onclick = () => handlers.onNode(n);
    board.append(btn);
  }
  wrap.append(board);
  root.append(wrap);
}

export function renderCombat(root, state, handlers) {
  const c = state.combat;
  const wrap = el('section', 'screen combat-screen' + (c.enemies.some((e) => e.boss) ? ' boss-fight' : ''));
  const arena = el('div', 'arena');

  // player side
  const player = el('div', 'fighter player-fighter');
  player.append(el('div', 'fighter-name', 'Mira, Lantern Keeper'));
  player.append(heroArt());
  const php = el('div', 'hp-bar');
  const pfill = el('div', 'hp-fill');
  pfill.style.width = `${Math.max(0, (state.hp / state.maxHp) * 100)}%`;
  php.append(pfill, el('span', 'hp-text', `♥ ${Math.max(0, state.hp)} / ${state.maxHp}`));
  player.append(php, statusChips(c, true));
  const potions = el('div', 'potion-row');
  state.potions.forEach((pid, i) => {
    const p = POTIONS[pid];
    const b = el('button', 'potion-btn', `${p.icon} ${p.name}`);
    b.title = p.text;
    b.onclick = () => handlers.onPotion(i);
    potions.append(b);
  });
  if (!state.potions.length) potions.append(el('span', 'potion-empty', 'No potions'));
  player.append(potions);
  arena.append(player);

  const versus = el('div', 'versus');
  versus.append(el('div', 'versus-icon', '⚔'), el('div', 'turn-label', `TURN ${c.turn}`));
  arena.append(versus);

  // enemies
  const foes = el('div', 'foes');
  for (const enemy of c.enemies) {
    const dead = enemy.hp <= 0;
    const box = el('button', `fighter enemy-fighter${dead ? ' dead' : ''}${handlers.targetUid === enemy.uid ? ' targeted' : ''}`);
    box.type = 'button';
    box.disabled = dead;
    const intent = intentLabel(enemy);
    const intentEl = el('div', `intent${intent.danger >= 14 ? ' intent-danger' : ''}`, dead ? '☠ Slain' : `${intent.icon} ${intent.text}`);
    box.append(intentEl);
    box.append(el('div', 'fighter-name', enemy.name));
    box.append(enemyArt(enemy.art, enemy.hue, enemy.boss));
    const hp = el('div', 'hp-bar enemy-hp');
    const fill = el('div', 'hp-fill');
    fill.style.width = `${Math.max(0, (enemy.hp / enemy.maxHp) * 100)}%`;
    hp.append(fill, el('span', 'hp-text', `♥ ${Math.max(0, enemy.hp)} / ${enemy.maxHp}`));
    box.append(hp, statusChips(enemy, false));
    box.onclick = () => handlers.onTarget(enemy.uid);
    foes.append(box);
  }
  arena.append(foes);
  wrap.append(arena);

  // log
  const logBox = el('div', 'combat-log');
  for (const line of c.log.slice(0, 4)) logBox.append(el('div', 'log-line', line));
  wrap.append(logBox);

  // hand bar: energy, piles, hand, end turn
  const bar = el('div', 'hand-bar');
  const energy = el('div', 'energy-orb');
  energy.append(el('span', 'energy-num', `${c.energy}`), el('span', 'energy-max', `/ ${c.maxEnergy}`), el('span', 'energy-label', 'ENERGY'));
  bar.append(energy);

  const piles = el('div', 'piles');
  const drawPile = el('button', 'pile', `▦\nDraw\n${c.drawPile.length}`);
  drawPile.onclick = handlers.onDeck;
  piles.append(drawPile, el('div', 'pile pile-discard', `♻\nDiscard\n${c.discard.length}`),
               el('div', 'pile pile-exhaust', `✦\nExhaust\n${c.exhaust.length}`));
  bar.append(piles);

  const hand = el('div', 'hand');
  c.hand.forEach((card, i) => {
    const def = cardDef(card.id, card.up);
    const node = cardElement(card, {
      selected: handlers.selected === i,
      disabled: def.cost > c.energy,
      keyHint: String(i + 1),
    });
    node.style.setProperty('--tilt', `${(i - (c.hand.length - 1) / 2) * 2.2}deg`);
    node.onclick = () => handlers.onCard(i);
    hand.append(node);
  });
  if (!c.hand.length) hand.append(el('p', 'hand-empty', 'Your hand is empty — end the turn.'));
  bar.append(hand);

  const endBtn = el('button', 'end-turn-btn', 'End Turn ⏎');
  endBtn.onclick = handlers.onEndTurn;
  bar.append(endBtn);
  wrap.append(bar);

  if (handlers.selected !== null && c.hand[handlers.selected]) {
    const def = cardDef(c.hand[handlers.selected].id, c.hand[handlers.selected].up);
    if (def.kind === 'attack' && !def.all) {
      wrap.append(el('p', 'aim-hint', `🎯 ${def.name} ready — click an enemy (or ←/→ then Enter) to strike.`));
    }
  }
  root.append(wrap);
}

export function renderReward(root, state, handlers) {
  const r = state.reward;
  const wrap = el('section', 'screen reward-screen');
  wrap.append(el('h2', 'screen-title', r.title || 'Victory!'));
  wrap.append(el('p', 'screen-sub', r.subtitle || ''));
  const gains = el('div', 'gains-row');
  if (r.gold) gains.append(el('span', 'gain-chip', `⬔ +${r.gold} gold`));
  if (r.relic) gains.append(el('span', 'gain-chip relic-gain', `${RELICS[r.relic].icon} Relic: ${RELICS[r.relic].name} — ${RELICS[r.relic].text}`));
  if (r.potion) gains.append(el('span', 'gain-chip', `${POTIONS[r.potion].icon} Potion: ${POTIONS[r.potion].name}`));
  wrap.append(gains);
  wrap.append(el('h3', 'choose-title', 'Choose a card for your deck'));
  const row = el('div', 'choice-row');
  r.cards.forEach((card, i) => {
    const node = cardElement(card, {});
    node.classList.add('choice-card');
    node.onclick = () => handlers.onPick(i);
    row.append(node);
  });
  wrap.append(row);
  const skip = el('button', 'ghost-btn', 'Skip — keep the deck lean');
  skip.onclick = () => handlers.onPick(-1);
  wrap.append(skip);
  root.append(wrap);
}

export function renderShop(root, state, handlers) {
  const shop = state.shop;
  const wrap = el('section', 'screen shop-screen');
  wrap.append(el('h2', 'screen-title', '⬔ The Tide Market'));
  wrap.append(el('p', 'screen-sub', `“Everything the sea took, I sell back.” — you carry ⬔ ${state.gold} gold`));
  const row = el('div', 'choice-row shop-row');
  shop.cards.forEach((item, i) => {
    const node = cardElement(item.card, { price: item.price, disabled: state.gold < item.price || item.sold });
    node.classList.add('choice-card');
    if (item.sold) node.append(el('span', 'sold-tag', 'SOLD'));
    node.onclick = () => handlers.onBuyCard(i);
    row.append(node);
  });
  wrap.append(row);
  const services = el('div', 'service-row');
  if (shop.relic && !shop.relic.sold) {
    const b = el('button', 'service-btn', `${RELICS[shop.relic.id].icon} ${RELICS[shop.relic.id].name} — ⬔ ${shop.relic.price}\n${RELICS[shop.relic.id].text}`);
    b.disabled = state.gold < shop.relic.price;
    b.onclick = handlers.onBuyRelic;
    services.append(b);
  }
  if (shop.potion && !shop.potion.sold) {
    const b = el('button', 'service-btn', `${POTIONS[shop.potion.id].icon} ${POTIONS[shop.potion.id].name} — ⬔ ${shop.potion.price}\n${POTIONS[shop.potion.id].text}`);
    b.disabled = state.gold < shop.potion.price;
    b.onclick = handlers.onBuyPotion;
    services.append(b);
  }
  const remove = el('button', 'service-btn', `✂ Card removal — ⬔ ${shop.removePrice}\nThin the deck, sharpen the draw`);
  remove.disabled = state.gold < shop.removePrice;
  remove.onclick = handlers.onRemove;
  services.append(remove);
  wrap.append(services);
  const leave = el('button', 'big-btn', 'Leave the market →');
  leave.onclick = handlers.onLeave;
  wrap.append(leave);
  root.append(wrap);
}

export function renderRest(root, state, handlers) {
  const wrap = el('section', 'screen rest-screen');
  wrap.append(el('div', 'rest-fire', '♨'));
  wrap.append(el('h2', 'screen-title', 'A dry ledge, a small fire'));
  wrap.append(el('p', 'screen-sub', `The lantern steadies. You are at ♥ ${state.hp}/${state.maxHp}. Choose one:`));
  const row = el('div', 'service-row');
  const heal = el('button', 'service-btn big-service', `♡ Rest\nHeal ${Math.floor(state.maxHp * 0.3)} HP`);
  heal.onclick = handlers.onHeal;
  const smith = el('button', 'service-btn big-service', '⚒ Smith\nUpgrade a card in your deck');
  smith.onclick = handlers.onSmith;
  row.append(heal, smith);
  wrap.append(row);
  root.append(wrap);
}

export function renderEvent(root, state, handlers) {
  const ev = state.event;
  const wrap = el('section', 'screen event-screen');
  wrap.append(el('div', 'event-icon', ev.icon));
  wrap.append(el('h2', 'screen-title', ev.title));
  wrap.append(el('p', 'event-body', ev.body));
  if (state.eventResult) {
    wrap.append(el('p', 'event-result', state.eventResult));
    const go = el('button', 'big-btn', 'Continue down →');
    go.onclick = handlers.onContinue;
    wrap.append(go);
  } else {
    const col = el('div', 'event-choices');
    ev.choices.forEach((choice, i) => {
      const b = el('button', 'service-btn event-choice', `${choice.label}\n${choice.sub}`);
      if (choice.needGold && state.gold < choice.needGold) b.disabled = true;
      b.onclick = () => handlers.onChoice(i);
      col.append(b);
    });
    wrap.append(col);
  }
  root.append(wrap);
}

export function renderEnd(root, state, handlers) {
  const won = state.screen === 'victory';
  const wrap = el('section', `screen end-screen ${won ? 'victory' : 'defeat'}`);
  wrap.append(el('div', 'starfield'));
  wrap.append(el('h2', 'end-title', won ? '✦ THE BELL IS SILENT ✦' : 'THE LANTERN GOES OUT'));
  wrap.append(el('p', 'end-sub', won
    ? 'The Leviathan sinks, and a thousand drowned stars rise past you toward the real sky. You climb after them, deck in hand.'
    : `The water closes over floor ${state.floor}. The stars below keep shining — for the next keeper.`));
  const stats = el('div', 'end-stats');
  stats.append(
    el('span', 'gain-chip', `Floors descended: ${state.floor}`),
    el('span', 'gain-chip', `Cards in deck: ${state.deck.length}`),
    el('span', 'gain-chip', `Relics: ${state.relics.length}`),
    el('span', 'gain-chip', `Gold carried: ⬔ ${state.gold}`),
    el('span', 'gain-chip', `Enemies slain: ${state.kills}`),
  );
  wrap.append(stats);
  const again = el('button', 'big-btn', '↻ New run — relight the lantern');
  again.onclick = handlers.onRestart;
  wrap.append(again);
  root.append(wrap);
}

export function deckOverlay(state, title, onPick, onClose) {
  const overlay = document.getElementById('overlay');
  overlay.innerHTML = '';
  overlay.hidden = false;
  const panel = el('div', 'overlay-panel');
  panel.append(el('h3', 'overlay-title', title || `Your deck (${state.deck.length} cards)`));
  const grid = el('div', 'deck-grid');
  const sorted = [...state.deck].sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  sorted.forEach((card) => {
    const node = cardElement(card, {});
    node.classList.add('deck-card');
    if (onPick) node.onclick = () => onPick(state.deck.indexOf(card));
    else node.disabled = true;
    grid.append(node);
  });
  panel.append(grid);
  const close = el('button', 'big-btn', 'Close');
  close.onclick = onClose;
  panel.append(close);
  overlay.append(panel);
  overlay.onclick = (e) => { if (e.target === overlay) onClose(); };
}

export function hideOverlay() {
  const overlay = document.getElementById('overlay');
  overlay.hidden = true;
  overlay.innerHTML = '';
}

export function floater(text, cls, xPct, yPct) {
  const layer = document.getElementById('floaters');
  const node = el('span', `floater ${cls}`, text);
  node.style.left = `${xPct}%`;
  node.style.top = `${yPct}%`;
  layer.append(node);
  setTimeout(() => node.remove(), 1300);
}
