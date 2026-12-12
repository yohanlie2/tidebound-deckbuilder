// Relics, shop stock, rest and event logic.
import { rollRewardCards, makeCard } from './cards.js';

export const RELICS = {
  brass_compass: { name: 'Brass Compass', icon: '🧭', text: 'Draw 1 extra card on turn 1.' },
  sunstone: { name: 'Sunstone', icon: '☀', text: 'Heal 3 HP after each battle.' },
  anchor_charm: { name: 'Anchor Charm', icon: '⚓', text: 'Start each battle with 8 Block.' },
  ember_lens: { name: 'Ember Lens', icon: '♨', text: 'Your Burn applies +1.' },
  tide_purse: { name: 'Tide Purse', icon: '◉', text: 'Gain 25% more gold from battles.' },
  wax_seal: { name: 'Wax Seal', icon: '✦', text: 'Gain 1 extra Energy on turn 1.' },
  dawn_pearl: { name: 'Dawn Pearl', icon: '●', text: '+10 Max HP when gained.' },
  storm_glass: { name: 'Storm Glass', icon: '⚡', text: 'Start each battle with 1 Strength.' },
};
export function hasRelic(hero, id) { return hero.relics.includes(id); }
export function rollRelic(rng, hero) {
  const pool = Object.keys(RELICS).filter((id) => !hero.relics.includes(id));
  return pool.length ? rng.pick(pool) : null;
}
export function gainRelic(hero, id) {
  if (!id || hero.relics.includes(id)) return false;
  hero.relics.push(id);
  if (id === 'dawn_pearl') { hero.maxHp += 10; hero.hp += 10; }
  return true;
}
export function battleGold(rng, kind, hero) {
  let gold = kind === 'elite' ? rng.int(45, 65) : kind === 'boss' ? 0 : rng.int(18, 32);
  if (hasRelic(hero, 'tide_purse')) gold = Math.floor(gold * 1.25);
  return gold;
}
export function makeReward(rng, kind, hero) {
  return {
    gold: battleGold(rng, kind, hero),
    cards: rollRewardCards(rng, 3).map((id) => makeCard(id)),
    relic: kind === 'elite' ? rollRelic(rng, hero) : null,
    taken: false,
  };
}
export function makeShop(rng, hero) {
  const cards = rollRewardCards(rng, 4).map((id) => ({ card: makeCard(id), price: rng.int(45, 95), sold: false }));
  const relicId = rollRelic(rng, hero);
  return {
    cards,
    relic: relicId ? { id: relicId, price: rng.int(130, 170), sold: false } : null,
    removePrice: 75, removed: false,
  };
}
export const EVENTS = [
  {
    id: 'drowned_shrine', title: 'A Drowned Shrine',
    text: 'A shrine to the sunrise glows under clear water. Offerings of gold coins circle its base.',
    choices: [
      { label: 'Offer 40 gold', hint: 'Gain a relic', can: (h) => h.gold >= 40, apply: (h, rng) => { h.gold -= 40; const r = rollRelic(rng, h); if (r) gainRelic(h, r); return r ? 'The water warms. You gain ' + RELICS[r].name + '.' : 'The shrine hums, but gives nothing new.'; } },
      { label: 'Pray at dawn', hint: 'Heal 12 HP', can: () => true, apply: (h) => { h.hp = Math.min(h.maxHp, h.hp + 12); return 'Sunlight finds you. Heal 12 HP.'; } },
      { label: 'Sail on', hint: 'Nothing happens', can: () => true, apply: () => 'You chart the shrine and sail on.' },
    ],
  },
  {
    id: 'wreck', title: 'The Wreck of the Meridian',
    text: 'A chart-ship lies split on the reef, its cargo of ink and charts still dry in a sealed cabin.',
    choices: [
      { label: 'Search the cabin', hint: 'Gain a card, lose 6 HP', can: () => true, apply: (h, rng) => { h.hp = Math.max(1, h.hp - 6); const c = makeCard(rollRewardCards(rng, 1)[0]); h.deck.push(c); return 'Splinters bite, but you salvage a chart-card for your deck.'; } },
      { label: 'Take the strongbox', hint: 'Gain 60 gold', can: () => true, apply: (h) => { h.gold += 60; return 'The strongbox holds 60 gold.'; } },
      { label: 'Leave it be', hint: 'Nothing happens', can: () => true, apply: () => 'Some wrecks are warnings. You sail on.' },
    ],
  },
  {
    id: 'fog_market', title: 'A Market in the Fog',
    text: 'Lanterns swing where no shore should be. A hooded cartographer offers to redraw one of your charts.',
    choices: [
      { label: 'Redraw a chart', hint: 'Upgrade a random card', can: (h) => h.deck.some((c) => !c.up), apply: (h, rng) => { const pool = h.deck.filter((c) => !c.up); const c = rng.pick(pool); c.up = true; return 'One of your cards is upgraded.'; } },
      { label: 'Buy a rumor', hint: 'Pay 30 gold, heal 8', can: (h) => h.gold >= 30, apply: (h) => { h.gold -= 30; h.hp = Math.min(h.maxHp, h.hp + 8); return 'The rumor is a safe cove. Heal 8 HP.'; } },
      { label: 'Sail on', hint: 'Nothing happens', can: () => true, apply: () => 'The lanterns fade behind you.' },
    ],
  },
];
export function restHeal(hero) {
  const amount = Math.floor(hero.maxHp * 0.3);
  hero.hp = Math.min(hero.maxHp, hero.hp + amount);
  return amount;
}
