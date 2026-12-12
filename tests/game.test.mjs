// Logic tests: map, combat turns, card effects, rewards. Run: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../game/src/rng.js';
import { CARDS, starterDeck, makeCard, rollRewardCards } from '../game/src/cards.js';
import { generateMap, reachableIds } from '../game/src/map.js';
import { createCombat, playCard, endTurn, calcDamage } from '../game/src/combat.js';
import { makeReward, makeShop, gainRelic, restHeal, RELICS } from '../game/src/rewards.js';
import { ENEMIES } from '../game/src/enemies.js';

function hero() {
  return { hp: 72, maxHp: 72, gold: 99, block: 0, deck: starterDeck(), relics: [],
    statuses: { burn: 0, soak: 0, weak: 0, strength: 0 } };
}
test('catalog sizes meet the brief', () => {
  assert.ok(Object.keys(CARDS).length >= 24);
  assert.ok(Object.keys(ENEMIES).length >= 10);
  assert.ok(Object.keys(RELICS).length >= 6);
  assert.equal(starterDeck().length, 10);
});
test('rng is deterministic per seed', () => {
  const a = makeRng('sun'), b = makeRng('sun');
  assert.deepEqual([a.next(), a.next(), a.int(1, 99)], [b.next(), b.next(), b.int(1, 99)]);
});
test('map branches and every path can reach the boss', () => {
  const map = generateMap(makeRng('map-seed'));
  assert.equal(map.byId[map.bossId].type, 'boss');
  assert.ok(reachableIds(map, null).length >= 2);
  // BFS from starts must reach the boss, and types must vary.
  const seen = new Set(map.startIds);
  const queue = [...map.startIds];
  while (queue.length) {
    const node = map.byId[queue.shift()];
    for (const nid of node.next) if (!seen.has(nid)) { seen.add(nid); queue.push(nid); }
  }
  assert.ok(seen.has(map.bossId));
  const types = new Set(map.nodes.map((n) => n.type));
  for (const t of ['battle', 'boss']) assert.ok(types.has(t), t);
});
test('combat: play a strike, energy and piles move, enemy intent exists', () => {
  const h = hero();
  const rng = makeRng('combat');
  const c = createCombat(h, ['drowned_sailor'], rng, 'battle', 0);
  assert.equal(c.hand.length, 5);
  assert.equal(c.energy, 3);
  assert.ok(c.enemies[0].intent);
  c.hand = [makeCard('chart_strike'), makeCard('brace')];
  const hpBefore = c.enemies[0].hp;
  const res = playCard(h, c, rng, 0, 0);
  assert.ok(res.ok);
  assert.equal(c.energy, 2);
  assert.equal(c.enemies[0].hp, hpBefore - 6);
  assert.equal(c.discardPile.length, 1);
});
test('soak amplifies damage and burn ticks on enemy turn', () => {
  const h = hero();
  const rng = makeRng('soak');
  const c = createCombat(h, ['barnacle_brute'], rng, 'battle', 0);
  c.enemies[0].statuses.soak = 2;
  assert.equal(calcDamage(10, h, c.enemies[0]), 15);
  c.hand = [makeCard('ember_chart')];
  playCard(h, c, rng, 0, 0);
  assert.equal(c.enemies[0].statuses.burn, 3);
  const hpBefore = c.enemies[0].hp;
  c.enemies[0].intent = { kind: 'defend', amt: 5 };
  endTurn(h, c, rng);
  assert.ok(c.enemies[0].hp <= hpBefore - 3, 'burn dealt damage');
  assert.equal(c.turn, 2);
  assert.equal(c.energy, 3);
  assert.ok(c.hand.length >= 5);
});
test('block absorbs enemy attack; unaffordable card is refused', () => {
  const h = hero();
  const rng = makeRng('block');
  const c = createCombat(h, ['drowned_sailor'], rng, 'battle', 0);
  c.hand = [makeCard('sunlance'), makeCard('salt_ward')];
  c.energy = 2;
  assert.equal(playCard(h, c, rng, 0, 0).ok, false);
  assert.ok(playCard(h, c, rng, 1, 0).ok);
  assert.equal(h.block, 13);
  c.enemies[0].intent = { kind: 'attack', amt: 7 };
  endTurn(h, c, rng);
  assert.equal(h.hp, 72);
});
test('rewards, shop, relics and rest behave', () => {
  const h = hero();
  const rng = makeRng('loot');
  const reward = makeReward(rng, 'elite', h);
  assert.equal(reward.cards.length, 3);
  assert.ok(reward.gold > 0);
  assert.ok(reward.relic);
  assert.equal(new Set(rollRewardCards(rng, 3)).size, 3);
  const shop = makeShop(rng, h);
  assert.equal(shop.cards.length, 4);
  assert.ok(shop.cards.every((i) => i.price > 0));
  assert.ok(gainRelic(h, 'dawn_pearl'));
  assert.equal(h.maxHp, 82);
  h.hp = 10;
  assert.ok(restHeal(h) > 0 && h.hp > 10);
});
test('winning a combat sets over/won', () => {
  const h = hero();
  const rng = makeRng('win');
  const c = createCombat(h, ['gull_swarm'], rng, 'battle', 0);
  c.enemies[0].hp = 5;
  c.hand = [makeCard('harpoon')];
  playCard(h, c, rng, 0, 0);
  assert.ok(c.over && c.won);
});
