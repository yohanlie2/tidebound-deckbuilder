// Card definitions for Tidebound Deck. Effects are plain data so combat stays testable.
// target: 'enemy' | 'all' | 'self'. up: upgraded effect overrides (merged over fx).
export const CARDS = {
  chart_strike: { name: 'Chart Strike', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', icon: '✦', fx: { dmg: 6 }, up: { dmg: 9 }, text: 'Deal 6 damage.', upText: 'Deal 9 damage.' },
  brace: { name: 'Brace the Hull', cost: 1, type: 'skill', rarity: 'starter', target: 'self', icon: '⛨', fx: { block: 5 }, up: { block: 8 }, text: 'Gain 5 Block.', upText: 'Gain 8 Block.' },
  harpoon: { name: 'Harpoon Throw', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: '⚓', fx: { dmg: 9 }, up: { dmg: 13 }, text: 'Deal 9 damage.', upText: 'Deal 13 damage.' },
  twin_currents: { name: 'Twin Currents', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: '≋', fx: { dmg: 4, hits: 2 }, up: { dmg: 6, hits: 2 }, text: 'Deal 4 damage twice.', upText: 'Deal 6 damage twice.' },
  ember_chart: { name: 'Ember Chart', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: '♨', fx: { dmg: 7, burn: 3 }, up: { dmg: 9, burn: 5 }, text: 'Deal 7 damage. Apply 3 Burn.', upText: 'Deal 9 damage. Apply 5 Burn.' },
  riptide_slash: { name: 'Riptide Slash', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: '🌊', fx: { dmg: 12, soak: 2 }, up: { dmg: 16, soak: 3 }, text: 'Deal 12 damage. Apply 2 Soak (takes +50% damage).', upText: 'Deal 16 damage. Apply 3 Soak.' },
  whirlpool: { name: 'Whirlpool', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', icon: '◎', fx: { dmg: 8 }, up: { dmg: 12 }, text: 'Deal 8 damage to ALL enemies.', upText: 'Deal 12 damage to ALL enemies.' },
  sunlance: { name: 'Sunlance', cost: 3, type: 'attack', rarity: 'rare', target: 'enemy', icon: '☀', fx: { dmg: 20, burn: 4 }, up: { dmg: 28, burn: 6 }, text: 'Deal 20 damage. Apply 4 Burn.', upText: 'Deal 28 damage. Apply 6 Burn.' },
  anchor_drop: { name: 'Anchor Drop', cost: 2, type: 'attack', rarity: 'common', target: 'enemy', icon: '⚓', fx: { dmg: 13, weak: 2 }, up: { dmg: 17, weak: 3 }, text: 'Deal 13 damage. Apply 2 Weak.', upText: 'Deal 17 damage. Apply 3 Weak.' },
  needle_rain: { name: 'Needle Rain', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: '☂', fx: { dmg: 3, hits: 3 }, up: { dmg: 4, hits: 3 }, text: 'Deal 3 damage 3 times.', upText: 'Deal 4 damage 3 times.' },
  breakwater: { name: 'Breakwater Blow', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: '▦', fx: { dmg: 8, block: 5 }, up: { dmg: 11, block: 8 }, text: 'Deal 8 damage. Gain 5 Block.', upText: 'Deal 11 damage. Gain 8 Block.' },
  lantern_burst: { name: 'Lantern Burst', cost: 1, type: 'attack', rarity: 'uncommon', target: 'all', icon: '✺', fx: { dmg: 5, burn: 2 }, up: { dmg: 7, burn: 3 }, text: 'Deal 5 damage and 2 Burn to ALL.', upText: 'Deal 7 damage and 3 Burn to ALL.' },
  final_tide: { name: 'The Final Tide', cost: 3, type: 'attack', rarity: 'rare', target: 'enemy', icon: '♆', fx: { dmg: 26, exhaust: true }, up: { dmg: 36 }, text: 'Deal 26 damage. Exhaust.', upText: 'Deal 36 damage. Exhaust.' },
  mend_sails: { name: 'Mend Sails', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', icon: '✚', fx: { heal: 7, exhaust: true }, up: { heal: 12 }, text: 'Heal 7 HP. Exhaust.', upText: 'Heal 12 HP. Exhaust.' },
  deep_breath: { name: 'Deep Breath', cost: 0, type: 'skill', rarity: 'common', target: 'self', icon: '◌', fx: { draw: 2 }, up: { draw: 3 }, text: 'Draw 2 cards.', upText: 'Draw 3 cards.' },
  tailwind: { name: 'Tailwind', cost: 0, type: 'skill', rarity: 'common', target: 'self', icon: '➤', fx: { energy: 1, draw: 1, exhaust: true }, up: { energy: 2, draw: 1 }, text: 'Gain 1 Energy. Draw 1. Exhaust.', upText: 'Gain 2 Energy. Draw 1. Exhaust.' },
  fog_veil: { name: 'Fog Veil', cost: 1, type: 'skill', rarity: 'common', target: 'all', icon: '☁', fx: { block: 7, weak: 1 }, up: { block: 10, weak: 2 }, text: 'Gain 7 Block. ALL enemies gain 1 Weak.', upText: 'Gain 10 Block. ALL enemies gain 2 Weak.' },
  chart_course: { name: 'Chart a Course', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', icon: '🧭', fx: { draw: 3 }, up: { draw: 3, energy: 1 }, text: 'Draw 3 cards.', upText: 'Draw 3 cards. Gain 1 Energy.' },
  salt_ward: { name: 'Salt Ward', cost: 2, type: 'skill', rarity: 'common', target: 'self', icon: '⛨', fx: { block: 13 }, up: { block: 18 }, text: 'Gain 13 Block.', upText: 'Gain 18 Block.' },
  soak_net: { name: 'Soaking Net', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', icon: '⌗', fx: { soak: 3, draw: 1 }, up: { soak: 4, draw: 1 }, text: 'Apply 3 Soak. Draw 1.', upText: 'Apply 4 Soak. Draw 1.' },
  lantern_oil: { name: 'Lantern Oil', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', icon: '♨', fx: { burn: 5 }, up: { burn: 8 }, text: 'Apply 5 Burn.', upText: 'Apply 8 Burn.' },
  second_wind: { name: 'Second Wind', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: '↻', fx: { block: 6, draw: 1 }, up: { block: 9, draw: 1 }, text: 'Gain 6 Block. Draw 1.', upText: 'Gain 9 Block. Draw 1.' },
  ebb_flow: { name: 'Ebb and Flow', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', icon: '⇄', fx: { energy: 2, exhaust: true }, up: { energy: 3 }, text: 'Gain 2 Energy. Exhaust.', upText: 'Gain 3 Energy. Exhaust.' },
  hold_fast: { name: 'Hold Fast', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', icon: '⚑', fx: { block: 8, retain: true }, up: { block: 12 }, text: 'Gain 8 Block. Retain.', upText: 'Gain 12 Block. Retain.' },
  dawn_compass: { name: 'Dawn Compass', cost: 2, type: 'power', rarity: 'rare', target: 'self', icon: '☀', fx: { power: 'dawn' }, up: { power: 'dawn', draw: 1 }, text: 'Power: gain 1 Strength each turn.', upText: 'Power: gain 1 Strength each turn. Draw 1.' },
  ember_heart: { name: 'Ember Heart', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: '♥', fx: { power: 'ember' }, up: { power: 'ember', burn: 2 }, text: 'Power: ALL foes gain 2 Burn each turn.', upText: 'Power: ALL foes gain 2 Burn each turn, and now.' },
  tide_armor: { name: 'Tide Armor', cost: 2, type: 'power', rarity: 'uncommon', target: 'self', icon: '♜', fx: { power: 'armor' }, up: { power: 'armor', block: 6 }, text: 'Power: gain 4 Block each turn.', upText: 'Power: gain 4 Block each turn. Gain 6 now.' },
  cartographer: { name: "Cartographer's Eye", cost: 2, type: 'power', rarity: 'rare', target: 'self', icon: '👁', fx: { power: 'eye' }, up: { power: 'eye', draw: 2 }, text: 'Power: draw 1 extra card each turn.', upText: 'Power: draw 1 extra each turn. Draw 2 now.' },
  storm_call: { name: 'Storm Call', cost: 2, type: 'attack', rarity: 'rare', target: 'all', icon: '⚡', fx: { dmg: 10, soak: 1 }, up: { dmg: 14, soak: 2 }, text: 'Deal 10 damage and 1 Soak to ALL.', upText: 'Deal 14 damage and 2 Soak to ALL.' },
};
let uidCounter = 1;
export function makeCard(id, up = false) {
  if (!CARDS[id]) throw new Error('unknown card ' + id);
  return { uid: uidCounter++, id, up: !!up };
}
export function cardDef(inst) { return CARDS[inst.id]; }
export function cardFx(inst) {
  const d = CARDS[inst.id];
  return inst.up ? { ...d.fx, ...d.up } : { ...d.fx };
}
export function cardName(inst) { return CARDS[inst.id].name + (inst.up ? '+' : ''); }
export function cardText(inst) { const d = CARDS[inst.id]; return inst.up && d.upText ? d.upText : d.text; }
export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push(makeCard('chart_strike'));
  for (let i = 0; i < 4; i++) deck.push(makeCard('brace'));
  deck.push(makeCard('ember_chart'));
  return deck;
}
export function rewardPool() {
  return Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
}
export function rollRewardCards(rng, count = 3) {
  const pool = rewardPool();
  const weighted = [];
  for (const id of pool) {
    const r = CARDS[id].rarity;
    const w = r === 'rare' ? 1 : r === 'uncommon' ? 3 : 6;
    for (let i = 0; i < w; i++) weighted.push(id);
  }
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard++ < 200) {
    const id = rng.pick(weighted);
    if (!chosen.includes(id)) chosen.push(id);
  }
  return chosen;
}
