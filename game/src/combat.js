// Combat state and turn logic. Pure data in, events out (for floating numbers and sound).
import { cardDef, cardFx } from './cards.js';
import { makeEnemy } from './enemies.js';
import { hasRelic } from './rewards.js';

export function createCombat(hero, enemyIds, rng, kind = 'battle', row = 0) {
  const combat = {
    kind, row, turn: 0, energy: 3, maxEnergy: 3,
    enemies: enemyIds.map((id) => makeEnemy(id, rng, row)),
    hand: [], drawPile: rng.shuffle(hero.deck.slice()), discardPile: [], exhaustPile: [],
    powers: {}, over: false, won: false, log: [],
  };
  hero.block = hasRelic(hero, 'anchor_charm') ? 8 : 0;
  hero.statuses = { burn: 0, soak: 0, weak: 0, strength: hasRelic(hero, 'storm_glass') ? 1 : 0 };
  for (const e of combat.enemies) e.intent = e.pattern[e.intentIdx % e.pattern.length];
  startPlayerTurn(hero, combat, rng, true);
  return combat;
}
export function drawCards(hero, combat, rng, count) {
  for (let i = 0; i < count; i++) {
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) return;
      combat.drawPile = rng.shuffle(combat.discardPile);
      combat.discardPile = [];
    }
    if (combat.hand.length >= 10) return;
    combat.hand.push(combat.drawPile.pop());
  }
}
function tickDown(statuses) {
  for (const k of ['soak', 'weak']) if (statuses[k] > 0) statuses[k]--;
}
export function startPlayerTurn(hero, combat, rng, first = false) {
  combat.turn++;
  if (!first) { hero.block = 0; tickDown(hero.statuses); }
  combat.energy = combat.maxEnergy + (first && hasRelic(hero, 'wax_seal') ? 1 : 0);
  if (combat.powers.dawn) hero.statuses.strength += 1;
  if (combat.powers.armor) hero.block += 4;
  if (combat.powers.ember) for (const e of combat.enemies) if (e.hp > 0) e.statuses.burn += 2;
  let draw = 5 + (combat.powers.eye ? 1 : 0) + (first && hasRelic(hero, 'brass_compass') ? 1 : 0);
  drawCards(hero, combat, rng, draw);
}
export function calcDamage(base, attacker, defender) {
  let dmg = base + (attacker.statuses ? attacker.statuses.strength || 0 : 0);
  if (attacker.statuses && attacker.statuses.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (defender.statuses && defender.statuses.soak > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}
export function dealDamage(target, amount, events, label) {
  const blocked = Math.min(target.block || 0, amount);
  target.block = (target.block || 0) - blocked;
  const dealt = amount - blocked;
  target.hp = Math.max(0, target.hp - dealt);
  events.push({ type: 'damage', target, amount: dealt, blocked, label: label || '' });
  return dealt;
}
export function livingEnemies(combat) { return combat.enemies.filter((e) => e.hp > 0); }
export function playCard(hero, combat, rng, handIndex, targetIndex = 0) {
  const events = [];
  const inst = combat.hand[handIndex];
  if (!inst || combat.over) return { ok: false, reason: 'no card', events };
  const def = cardDef(inst);
  if (def.cost > combat.energy) return { ok: false, reason: 'energy', events };
  combat.energy -= def.cost;
  combat.hand.splice(handIndex, 1);
  const fx = cardFx(inst);
  const targets = def.target === 'all' ? livingEnemies(combat)
    : def.target === 'enemy' ? [combat.enemies[targetIndex]].filter((e) => e && e.hp > 0)
    : [];
  if (def.target === 'enemy' && targets.length === 0) {
    const first = livingEnemies(combat)[0];
    if (first) targets.push(first);
  }
  for (const e of targets) {
    if (fx.dmg) {
      const hits = fx.hits || 1;
      for (let h = 0; h < hits; h++) dealDamage(e, calcDamage(fx.dmg, hero, e), events, def.name);
    }
    if (fx.burn) e.statuses.burn += fx.burn + (hasRelic(hero, 'ember_lens') ? 1 : 0);
    if (fx.soak) e.statuses.soak += fx.soak;
    if (fx.weak) e.statuses.weak += fx.weak;
  }
  if (fx.block) { hero.block += fx.block; events.push({ type: 'block', target: hero, amount: fx.block }); }
  if (fx.heal) { hero.hp = Math.min(hero.maxHp, hero.hp + fx.heal); events.push({ type: 'heal', target: hero, amount: fx.heal }); }
  if (fx.energy) combat.energy += fx.energy;
  if (fx.power) combat.powers[fx.power] = true;
  if (fx.draw) drawCards(hero, combat, rng, fx.draw);
  events.push({ type: 'play', card: inst });
  if (def.type === 'power' || fx.exhaust) combat.exhaustPile.push(inst);
  else combat.discardPile.push(inst);
  checkEnd(hero, combat);
  return { ok: true, events };
}
export function checkEnd(hero, combat) {
  if (hero.hp <= 0) { combat.over = true; combat.won = false; }
  else if (livingEnemies(combat).length === 0) { combat.over = true; combat.won = true; }
  return combat.over;
}
export function endTurn(hero, combat, rng) {
  const events = [];
  if (combat.over) return events;
  // Discard hand except Retain cards.
  const kept = [];
  for (const inst of combat.hand) {
    if (cardFx(inst).retain) kept.push(inst);
    else combat.discardPile.push(inst);
  }
  combat.hand = kept;
  for (const e of combat.enemies) {
    if (e.hp <= 0) continue;
    // Burn ticks before the enemy acts.
    if (e.statuses.burn > 0) {
      dealDamage(e, e.statuses.burn, events, 'Burn');
      e.statuses.burn = Math.max(0, e.statuses.burn - 1);
      if (e.hp <= 0) continue;
    }
    e.block = 0;
    const intent = e.intent;
    if (intent) {
      if (intent.kind === 'attack' || intent.kind === 'attackDebuff') {
        dealDamage(hero, calcDamage(intent.amt, e, hero), events, e.name);
        if (intent.kind === 'attackDebuff') hero.statuses[intent.status] += intent.statusAmt || 1;
      } else if (intent.kind === 'multi') {
        for (let h = 0; h < intent.hits; h++) dealDamage(hero, calcDamage(intent.amt, e, hero), events, e.name);
      } else if (intent.kind === 'defend') {
        e.block += intent.amt; events.push({ type: 'block', target: e, amount: intent.amt });
      } else if (intent.kind === 'buff') {
        e.statuses.strength += intent.amt; events.push({ type: 'buff', target: e, amount: intent.amt });
      } else if (intent.kind === 'debuff') {
        hero.statuses[intent.status] += intent.amt;
        events.push({ type: 'debuff', target: hero, amount: intent.amt, status: intent.status });
      }
    }
    tickDown(e.statuses);
    e.intentIdx = (e.intentIdx + 1) % e.pattern.length;
    // Boss phase 2: below half HP it hits harder.
    if (e.boss && e.phase === 1 && e.hp <= e.maxHp / 2) {
      e.phase = 2; e.statuses.strength += 3;
      events.push({ type: 'phase', target: e, amount: 2 });
    }
    e.intent = e.pattern[e.intentIdx];
    if (hero.hp <= 0) break;
  }
  if (!checkEnd(hero, combat)) startPlayerTurn(hero, combat, rng);
  return events;
}
