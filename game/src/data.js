// Card, relic, enemy and event definitions for Lantern of the Sunken Stars.
// Every card is data: the combat engine reads these fields, nothing is hard-coded per card.
// kind: attack (needs a target) | skill | power. Numbers in text use {dmg} {blk} {n} {n2}.
export const CARDS = {
  // ---- starting deck ----
  flare:      { name:'Flare Strike', cost:1, kind:'attack', rarity:'starter', icon:'✦', art:'flare',
                dmg:6, up:{dmg:9}, text:'Deal {dmg} damage.' },
  ward:       { name:'Salt Ward', cost:1, kind:'skill', rarity:'starter', icon:'◈', art:'ward',
                blk:5, up:{blk:8}, text:'Gain {blk} Block.' },
  kindle:     { name:'Kindle', cost:0, kind:'skill', rarity:'starter', icon:'♨', art:'kindle',
                draw:1, exhaust:true, up:{draw:2}, text:'Draw {n} card(s). Exhaust.' },
  // ---- commons ----
  harpoon:    { name:'Glass Harpoon', cost:1, kind:'attack', rarity:'common', icon:'➶', art:'harpoon',
                dmg:8, up:{dmg:11}, text:'Deal {dmg} damage.' },
  tidecut:    { name:'Tidecut', cost:1, kind:'attack', rarity:'common', icon:'≈', art:'tide',
                dmg:5, draw:1, up:{dmg:7}, text:'Deal {dmg} damage. Draw {n} card.' },
  bulwark:    { name:'Reef Bulwark', cost:2, kind:'skill', rarity:'common', icon:'⬢', art:'reef',
                blk:11, up:{blk:15}, text:'Gain {blk} Block.' },
  shove:      { name:'Breaker Shove', cost:1, kind:'attack', rarity:'common', icon:'≋', art:'wave',
                dmg:5, weak:2, up:{dmg:7, weak:3}, text:'Deal {dmg} damage. Apply {n2} Weak.' },
  pin:        { name:'Star Pin', cost:1, kind:'attack', rarity:'common', icon:'✧', art:'pin',
                dmg:4, vuln:2, up:{dmg:6, vuln:3}, text:'Deal {dmg} damage. Apply {n2} Vulnerable.' },
  chart:      { name:'Read the Charts', cost:1, kind:'skill', rarity:'common', icon:'☰', art:'chart',
                draw:2, up:{draw:3}, text:'Draw {n} cards.' },
  mend:       { name:'Warm Broth', cost:1, kind:'skill', rarity:'common', icon:'♡', art:'broth',
                heal:4, exhaust:true, up:{heal:7}, text:'Heal {n} HP. Exhaust.' },
  brace:      { name:'Brace the Lantern', cost:1, kind:'skill', rarity:'common', icon:'⬣', art:'lantern',
                blk:4, energy:1, up:{blk:7}, text:'Gain {blk} Block and {n2} Energy.' },
  // ---- uncommons ----
  twin:       { name:'Twin Comets', cost:1, kind:'attack', rarity:'uncommon', icon:'☄', art:'comet',
                dmg:4, hits:2, up:{dmg:6}, text:'Deal {dmg} damage twice.' },
  sweep:      { name:'Lantern Sweep', cost:2, kind:'attack', rarity:'uncommon', icon:'☀', art:'sweep',
                dmg:7, all:true, up:{dmg:10}, text:'Deal {dmg} damage to ALL enemies.' },
  venom:      { name:'Jellyfish Venom', cost:1, kind:'attack', rarity:'uncommon', icon:'☠', art:'venom',
                dmg:3, poison:4, up:{poison:6}, text:'Deal {dmg} damage. Apply {n2} Poison.' },
  mirror:     { name:'Mirror of Shoals', cost:1, kind:'skill', rarity:'uncommon', icon:'◎', art:'mirror',
                blk:6, thorns:3, up:{blk:9, thorns:4}, text:'Gain {blk} Block and {n2} Thorns this combat.' },
  stoke:      { name:'Stoke the Flame', cost:1, kind:'power', rarity:'uncommon', icon:'♜', art:'flame',
                str:2, up:{str:3}, text:'Gain {n} Strength for this combat.' },
  drift:      { name:'Driftwood Rhythm', cost:0, kind:'skill', rarity:'uncommon', icon:'♪', art:'drift',
                draw:2, discardRandom:1, up:{draw:3}, text:'Draw {n} cards, then discard 1 at random.' },
  anchor:     { name:'Drop Anchor', cost:2, kind:'attack', rarity:'uncommon', icon:'⚓', art:'anchor',
                dmg:14, weakSelf:1, up:{dmg:18}, text:'Deal {dmg} damage. Gain 1 Weak.' },
  aegis:      { name:'Aegis of Dawn', cost:2, kind:'power', rarity:'uncommon', icon:'✺', art:'dawn',
                regen:2, up:{regen:3}, text:'Regenerate {n} HP at the start of each turn.' },
  // ---- rares ----
  supernova:  { name:'Supernova', cost:3, kind:'attack', rarity:'rare', icon:'✹', art:'nova',
                dmg:22, all:true, exhaust:true, up:{dmg:30}, text:'Deal {dmg} damage to ALL enemies. Exhaust.' },
  eclipse:    { name:'Eclipse', cost:2, kind:'skill', rarity:'rare', icon:'☾', art:'eclipse',
                weak:3, vuln:3, all:true, exhaust:true, up:{cost:1},
                text:'ALL enemies gain {n} Weak and {n2} Vulnerable. Exhaust.' },
  constellation:{ name:'Living Constellation', cost:2, kind:'power', rarity:'rare', icon:'✩', art:'stars',
                str:1, drawPerTurn:1, up:{str:2}, text:'Gain {n} Strength. Draw 1 extra card each turn.' },
  phoenix:    { name:'Phoenix Oil', cost:1, kind:'skill', rarity:'rare', icon:'♞', art:'phoenix',
                energy:2, draw:2, exhaust:true, up:{draw:3}, text:'Gain {n} Energy. Draw {n2} cards. Exhaust.' },
  leviathan:  { name:"Leviathan's Bite", cost:2, kind:'attack', rarity:'rare', icon:'♆', art:'bite',
                dmg:10, healOnKill:6, up:{dmg:14}, text:'Deal {dmg} damage. If it kills, heal {n2} HP.' },
  bulwark2:   { name:'Cathedral Shell', cost:3, kind:'skill', rarity:'rare', icon:'♱', art:'shell',
                blk:20, retainBlock:true, up:{blk:26}, text:'Gain {blk} Block. Your Block no longer expires.' },
};

export const STARTER_DECK = ['flare','flare','flare','flare','ward','ward','ward','ward','kindle','harpoon'];

export const RELICS = {
  brasskey:   { name:'Brass Astrolabe', icon:'⚙', text:'Start each combat with 6 Block.' },
  oilskin:    { name:'Oilskin Coat', icon:'♒', text:'Heal 4 HP after every combat.' },
  cometshard: { name:'Comet Shard', icon:'☄', text:'Start each combat with 1 Strength.' },
  deeppocket: { name:'Deep Pockets', icon:'⬔', text:'Gain 40% more gold from combat.' },
  secondwind: { name:'Second Wind Charm', icon:'≋', text:'Draw 1 extra card on the first turn of combat.' },
  emberheart: { name:'Ember Heart', icon:'♥', text:'+12 Max HP. Heal 12 now.' },
  tidebell:   { name:'Tide Bell', icon:'♩', text:'Gain 1 Energy on the first turn of combat.' },
  barnacle:   { name:'Barnacle Crown', icon:'♛', text:'Start each combat with 2 Thorns.' },
};

export const POTIONS = {
  tonic:  { name:'Ember Tonic', icon:'⚗', text:'Gain 2 Energy.' },
  salve:  { name:'Star Salve', icon:'✚', text:'Heal 12 HP.' },
  bomb:   { name:'Bottled Squall', icon:'✸', text:'Deal 12 damage to ALL enemies.' },
  shield: { name:'Iron Kelp Draught', icon:'⬢', text:'Gain 14 Block.' },
};

// Enemy move tables: each move is an intent the player can read before it lands.
// kind: attack (dmg, hits) | block | buff (str) | debuff (weak/vuln on player) | poison
export const ENEMIES = {
  gull:   { name:'Knife-Beak Gull', hp:[24,30], art:'gull', hue:200,
            moves:[{kind:'attack',dmg:7},{kind:'attack',dmg:5,hits:2},{kind:'debuff',weak:1,label:'Screech'}] },
  crab:   { name:'Cathedral Crab', hp:[34,42], art:'crab', hue:18,
            moves:[{kind:'attack',dmg:9},{kind:'block',blk:10},{kind:'attack',dmg:13}] },
  jelly:  { name:'Lantern Jelly', hp:[26,32], art:'jelly', hue:285,
            moves:[{kind:'poison',poison:3},{kind:'attack',dmg:6},{kind:'buff',str:2,label:'Glow Brighter'}] },
  eel:    { name:'Silt Eel', hp:[28,36], art:'eel', hue:150,
            moves:[{kind:'attack',dmg:4,hits:3},{kind:'debuff',vuln:2,label:'Murk'},{kind:'attack',dmg:11}] },
  monk:   { name:'Drowned Acolyte', hp:[38,46], art:'monk', hue:230,
            moves:[{kind:'attack',dmg:8},{kind:'buff',str:2,label:'Chant'},{kind:'attack',dmg:6,hits:2}] },
  hermit: { name:'Shell Hermit', hp:[44,52], art:'hermit', hue:40,
            moves:[{kind:'block',blk:12},{kind:'attack',dmg:10},{kind:'attack',dmg:15}] },
  // elites
  warden: { name:'Bell Warden', hp:[78,88], art:'warden', hue:45, elite:true,
            moves:[{kind:'attack',dmg:14},{kind:'debuff',weak:2,vuln:1,label:'Toll the Bell'},{kind:'attack',dmg:7,hits:2},{kind:'block',blk:16}] },
  siren:  { name:'Choir Siren', hp:[70,80], art:'siren', hue:320, elite:true,
            moves:[{kind:'poison',poison:5},{kind:'attack',dmg:12},{kind:'buff',str:3,label:'Crescendo'},{kind:'attack',dmg:5,hits:3}] },
  // boss
  leviathan:{ name:'THE BELL LEVIATHAN', hp:[185,185], art:'leviathan', hue:190, boss:true,
            moves:[{kind:'attack',dmg:16},{kind:'debuff',weak:2,vuln:2,label:'Drowning Peal'},
                   {kind:'attack',dmg:8,hits:3},{kind:'block',blk:22},{kind:'attack',dmg:24},
                   {kind:'buff',str:2,label:'The Deep Answers'}] },
};

export const EVENTS = [
  { id:'shrine', title:'Shrine of Low Tide', icon:'♱',
    body:'A barnacled shrine hums with the tide. Offerings of glass stars glitter in its basin.',
    choices:[
      { label:'Leave 40 gold', sub:'Gain a random relic', needGold:40, effect:'relic' },
      { label:'Pray in silence', sub:'Heal 10 HP', effect:'heal10' },
      { label:'Take the glass stars', sub:'Gain 70 gold, lose 6 HP', effect:'greed' },
    ] },
  { id:'wreck', title:'The Chartmaker’s Wreck', icon:'⚓',
    body:'Charts spill from a split hull, still dry inside their oilskin tubes. One tube is warm.',
    choices:[
      { label:'Study the warm chart', sub:'Add a rare card to your deck', effect:'rare' },
      { label:'Salvage the wreck', sub:'Gain 55 gold', effect:'gold55' },
      { label:'Burn it for warmth', sub:'Upgrade a random card', effect:'upgradeRandom' },
    ] },
  { id:'pool', title:'Pool of Still Stars', icon:'✩',
    body:'The pool reflects a sky that is not above you. Your reflection holds a card you do not own.',
    choices:[
      { label:'Trade reflections', sub:'Remove a random card, gain a random uncommon', effect:'trade' },
      { label:'Drink deep', sub:'+6 Max HP, lose 8 HP', effect:'drink' },
      { label:'Walk away', sub:'Nothing happens', effect:'nothing' },
    ] },
];

export function cardDef(id, up) {
  const base = CARDS[id];
  if (!base) return null;
  const def = { ...base, id, up: !!up };
  if (up && base.up) Object.assign(def, base.up);
  return def;
}

export function cardText(def) {
  // {n} is the headline number, {n2} the rider; Phoenix Oil headlines Energy.
  const n = def.id === 'phoenix' ? def.energy
    : def.draw ?? def.str ?? def.regen ?? def.weak ?? def.heal ?? 0;
  const n2 = def.id === 'phoenix' ? def.draw
    : def.weak ?? def.vuln ?? def.poison ?? def.thorns ?? def.energy ?? def.healOnKill ?? 0;
  return def.text
    .replaceAll('{dmg}', def.dmg ?? 0)
    .replaceAll('{blk}', def.blk ?? 0)
    .replaceAll('{n2}', n2)
    .replaceAll('{n}', n);
}

export function rewardPool(rarity) {
  return Object.keys(CARDS).filter((id) => CARDS[id].rarity === rarity);
}
