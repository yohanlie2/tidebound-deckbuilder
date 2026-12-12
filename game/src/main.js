// Wiring and input: screens, targeting, keyboard, run flow.
import { makeRng } from './rng.js';
import { starterDeck, cardDef, makeCard } from './cards.js';
import { generateMap } from './map.js';
import { pickEncounter } from './enemies.js';
import { createCombat, playCard, endTurn } from './combat.js';
import { makeReward, makeShop, gainRelic, restHeal, EVENTS, hasRelic, RELICS } from './rewards.js';
import * as R from './render.js';
import { sfx, setMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const G = {
  seed: params.get('seed') || 'drowned-sun-1',
  screen: 'title', hero: null, map: null, currentNode: null,
  combat: null, reward: null, shop: null, event: null, eventResult: null,
  restDone: null, shopMsg: '', selectedCard: null, targetIndex: 0,
  floaters: [], banner: '', flashEnemy: -1, flashHero: false,
  overlay: null, muted: false, rng: null,
};
const app = document.getElementById('app');

function newHero() {
  return {
    hp: 72, maxHp: 72, gold: 99, block: 0,
    deck: starterDeck(), relics: [],
    statuses: { burn: 0, soak: 0, weak: 0, strength: 0 },
  };
}
export function startRun(seed) {
  if (seed) G.seed = String(seed);
  G.rng = makeRng(G.seed);
  G.hero = newHero();
  G.map = generateMap(G.rng);
  G.currentNode = null;
  G.combat = null; G.reward = null; G.shop = null; G.event = null;
  G.selectedCard = null; G.floaters = []; G.overlay = null;
  G.screen = 'map';
  render();
}
function showBanner(text, ms = 1100) {
  G.banner = text;
  render();
  setTimeout(() => { if (G.banner === text) { G.banner = ''; render(); } }, ms);
}
function spawnFloater(text, kind, x, y) {
  const f = { text, kind, x, y };
  G.floaters.push(f);
  setTimeout(() => { G.floaters = G.floaters.filter((z) => z !== f); render(); }, 1300);
}
function enemyFloaterPos(i) {
  const n = G.combat ? G.combat.enemies.length : 1;
  return { x: 52 + (n === 1 ? 14 : i * (34 / Math.max(1, n - 1))), y: 30 };
}
function applyEvents(events) {
  for (const ev of events) {
    if (ev.type === 'damage') {
      if (ev.target === G.hero) {
        G.flashHero = true;
        spawnFloater('-' + ev.amount, 'damage', 14, 34);
        if (ev.amount > 0) sfx.hit();
      } else {
        const i = G.combat.enemies.indexOf(ev.target);
        G.flashEnemy = i;
        const p = enemyFloaterPos(Math.max(0, i));
        spawnFloater('-' + ev.amount, 'damage', p.x, p.y);
        sfx.hit();
      }
    } else if (ev.type === 'block') {
      spawnFloater('⛨ +' + ev.amount, 'block', ev.target === G.hero ? 14 : 66, 38);
      sfx.block();
    } else if (ev.type === 'heal') {
      spawnFloater('+' + ev.amount + ' HP', 'heal', 14, 30);
      sfx.heal();
    } else if (ev.type === 'phase') {
      showBanner('The Drowned Sun rages!', 1400);
    }
  }
  setTimeout(() => { G.flashEnemy = -1; G.flashHero = false; render(); }, 340);
}
export function startCombat(enemyIds, kind = 'battle', row = 0) {
  G.combat = createCombat(G.hero, enemyIds, G.rng, kind, row);
  G.selectedCard = null;
  G.targetIndex = 0;
  G.screen = 'combat';
  render();
  showBanner(kind === 'boss' ? '☀ The Drowned Sun' : kind === 'elite' ? 'Elite tide-spirit!' : 'Battle!', 1000);
}
export function enterNode(nodeId) {
  const node = G.map.byId[nodeId];
  if (!node) return;
  node.visited = true;
  G.currentNode = nodeId;
  G.overlay = null;
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(pickEncounter(G.rng, node.row, node.type), node.type, node.row);
  } else if (node.type === 'rest') {
    G.restDone = null; G.screen = 'rest'; render();
  } else if (node.type === 'shop') {
    G.shop = makeShop(G.rng, G.hero); G.shopMsg = ''; G.screen = 'shop'; render();
  } else if (node.type === 'event') {
    G.event = G.rng.pick(EVENTS); G.eventResult = null; G.screen = 'event'; render();
  }
}
function afterCombat() {
  const c = G.combat;
  if (!c.won) { G.screen = 'lose'; sfx.lose(); render(); return; }
  if (hasRelic(G.hero, 'sunstone')) G.hero.hp = Math.min(G.hero.maxHp, G.hero.hp + 3);
  if (c.kind === 'boss') { G.screen = 'win'; sfx.win(); render(); return; }
  G.reward = makeReward(G.rng, c.kind, G.hero);
  G.hero.gold += G.reward.gold;
  if (G.reward.relic) gainRelic(G.hero, G.reward.relic);
  sfx.coin();
  G.screen = 'reward';
  render();
}
export function tryPlayCard(handIndex, targetIndex) {
  const inst = G.combat.hand[handIndex];
  if (!inst) return false;
  const def = cardDef(inst);
  if (def.cost > G.combat.energy) { showBanner('Not enough energy', 700); return false; }
  const res = playCard(G.hero, G.combat, G.rng, handIndex, targetIndex ?? G.targetIndex);
  if (!res.ok) return false;
  G.selectedCard = null;
  sfx.play();
  applyEvents(res.events);
  render();
  if (G.combat.over) setTimeout(afterCombat, 900);
  return true;
}
export function doEndTurn() {
  if (G.screen !== 'combat' || G.combat.over) return;
  G.selectedCard = null;
  const events = endTurn(G.hero, G.combat, G.rng);
  applyEvents(events);
  render();
  if (G.combat.over) setTimeout(afterCombat, 900);
  else showBanner('Turn ' + G.combat.turn, 650);
}
function onCardClick(index) {
  const inst = G.combat.hand[index];
  if (!inst) return;
  const def = cardDef(inst);
  if (G.selectedCard === index) { G.selectedCard = null; render(); return; }
  if (def.target === 'enemy') {
    G.selectedCard = index;
    const firstAlive = G.combat.enemies.findIndex((e) => e.hp > 0);
    G.targetIndex = firstAlive < 0 ? 0 : firstAlive;
    sfx.click();
    render();
  } else {
    tryPlayCard(index, 0);
  }
}
function render() {
  let html = '';
  if (G.screen !== 'title' && G.hero) html += R.topBarHtml(G);
  if (G.screen === 'title') html += R.titleHtml(G);
  else if (G.screen === 'map') html += R.mapHtml(G);
  else if (G.screen === 'combat') html += R.combatHtml(G);
  else if (G.screen === 'reward') html += R.rewardHtml(G);
  else if (G.screen === 'rest') html += R.restHtml(G);
  else if (G.screen === 'upgrade') html += R.upgradeHtml(G);
  else if (G.screen === 'shop') html += R.shopHtml(G);
  else if (G.screen === 'remove') html += R.removeHtml(G);
  else if (G.screen === 'event') html += R.eventHtml(G);
  else if (G.screen === 'win') html += R.endHtml(G, true);
  else if (G.screen === 'lose') html += R.endHtml(G, false);
  if (G.overlay === 'deck') html += R.deckOverlayHtml(G);
  if (G.overlay === 'map') html += R.mapOverlayHtml(G);
  app.innerHTML = html;
}
app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const action = el.dataset.action;
  const index = Number(el.dataset.index || 0);
  if (action === 'start') { sfx.click(); startRun(); }
  else if (action === 'restart') { startRun(G.seed + '-' + Math.floor(performance.now())); }
  else if (action === 'node') enterNode(el.dataset.id);
  else if (action === 'card') onCardClick(index);
  else if (action === 'enemy') {
    G.targetIndex = index;
    if (G.selectedCard !== null) tryPlayCard(G.selectedCard, index);
    else render();
  }
  else if (action === 'end-turn') doEndTurn();
  else if (action === 'reward-card') {
    G.hero.deck.push(G.reward.cards[index]);
    G.screen = 'map'; sfx.coin(); render();
  }
  else if (action === 'reward-skip') { G.screen = 'map'; render(); }
  else if (action === 'rest-heal') { const n = restHeal(G.hero); G.restDone = 'You rest by the cove and heal ' + n + ' HP.'; sfx.heal(); render(); }
  else if (action === 'rest-upgrade') { G.screen = 'upgrade'; render(); }
  else if (action === 'upgrade-card') {
    G.hero.deck[index].up = true;
    G.restDone = 'Your chart is redrawn in gold ink: card upgraded.';
    G.screen = 'rest'; sfx.coin(); render();
  }
  else if (action === 'rest-back') { G.screen = 'rest'; render(); }
  else if (action === 'buy-card') {
    const item = G.shop.cards[index];
    if (!item.sold && G.hero.gold >= item.price) {
      G.hero.gold -= item.price; item.sold = true;
      G.hero.deck.push(item.card); G.shopMsg = 'Card added to your deck.'; sfx.coin();
    }
    render();
  }
  else if (action === 'buy-relic') {
    const r = G.shop.relic;
    if (r && !r.sold && G.hero.gold >= r.price) {
      G.hero.gold -= r.price; r.sold = true;
      gainRelic(G.hero, r.id); G.shopMsg = RELICS[r.id].name + ' is yours.'; sfx.coin();
    }
    render();
  }
  else if (action === 'shop-remove') { G.screen = 'remove'; render(); }
  else if (action === 'remove-card') {
    G.hero.deck.splice(index, 1);
    G.hero.gold -= G.shop.removePrice; G.shop.removed = true;
    G.shopMsg = 'Card removed from your deck.';
    G.screen = 'shop'; render();
  }
  else if (action === 'shop-back') { G.screen = 'shop'; render(); }
  else if (action === 'event-choice') {
    G.eventResult = G.event.choices[index].apply(G.hero, G.rng);
    sfx.coin(); render();
  }
  else if (action === 'to-map') { G.screen = 'map'; render(); }
  else if (action === 'deck') { G.overlay = 'deck'; render(); }
  else if (action === 'map-overlay') { if (G.screen !== 'map') { G.overlay = 'map'; render(); } }
  else if (action === 'close-overlay') { G.overlay = null; render(); }
  else if (action === 'sound') { G.muted = !G.muted; setMuted(G.muted); render(); }
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { G.overlay = null; G.selectedCard = null; render(); return; }
  if (G.overlay) return;
  if (ev.key === 'm' || ev.key === 'M') { if (G.hero && G.screen !== 'map' && G.screen !== 'title') { G.overlay = 'map'; render(); } return; }
  if (ev.key === 'd' || ev.key === 'D') { if (G.hero) { G.overlay = 'deck'; render(); } return; }
  if (G.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { startRun(); return; }
  if (G.screen !== 'combat') return;
  if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') { ev.preventDefault(); doEndTurn(); return; }
  const num = Number(ev.key);
  if (num >= 1 && num <= 9 && G.combat.hand[num - 1]) onCardClick(num - 1);
});
// Boot: title screen, with optional staged states for screenshots and testing.
G.rng = makeRng(G.seed);
G.hero = newHero();
G.map = generateMap(makeRng(G.seed));
render();
const stage = params.get('stage');
if (stage) {
  startRun(G.seed);
  if (stage === 'map') {
    // Walk a couple of rows so the path and reachable nodes read clearly.
    const first = G.map.startIds[0];
    G.map.byId[first].visited = true; G.currentNode = first;
    const second = G.map.byId[first].next[0];
    G.map.byId[second].visited = true; G.currentNode = second;
    G.hero.relics = ['brass_compass', 'sunstone'];
    G.screen = 'map'; render();
  } else if (stage === 'combat' || stage === 'boss' || stage === 'reward') {
    G.hero.relics = ['brass_compass', 'anchor_charm', 'sunstone'];
    G.hero.gold = 137;
    if (stage === 'boss') {
      startCombat(['boss_drowned_sun'], 'boss', 7);
      G.combat.enemies[0].hp = 132;
      G.combat.enemies[0].statuses.burn = 4;
      G.combat.enemies[0].statuses.soak = 2;
      G.hero.hp = 51;
      G.banner = '';
      spawnFloater('-18', 'damage', 74, 24);
      render();
    } else {
      startCombat(['drowned_sailor', 'lantern_eel', 'fog_wraith'], 'battle', 2);
      G.combat.enemies[0].hp = 24; G.combat.enemies[0].statuses.burn = 3;
      G.combat.enemies[1].statuses.soak = 2;
      G.combat.discardPile = [makeCard('chart_strike'), makeCard('brace')];
      G.combat.exhaustPile = [makeCard('tailwind')];
      G.hero.hp = 64;
      G.banner = '';
      if (stage === 'reward') {
        G.reward = makeReward(G.rng, 'elite', G.hero);
        G.hero.gold += G.reward.gold;
        if (G.reward.relic) gainRelic(G.hero, G.reward.relic);
        G.screen = 'reward'; render();
      } else {
        spawnFloater('-9', 'damage', 40, 26);
        render();
      }
    }
  }
}
window.ChartDrownedSun = { G, startRun, enterNode, startCombat, tryPlayCard, doEndTurn, spawnFloater, render };
