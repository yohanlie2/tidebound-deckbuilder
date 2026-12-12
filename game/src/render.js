// DOM rendering for every screen. Main binds clicks via data-action attributes.
import { cardDef, cardName, cardText } from './cards.js';
import { intentLabel, intentClass } from './enemies.js';
import { NODE_META, reachableIds } from './map.js';
import { RELICS } from './rewards.js';

export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
export function statusChips(statuses) {
  const chips = [];
  if (statuses.burn > 0) chips.push('<span class="chip chip-burn" title="Burn: damage each turn">♨ Burn ' + statuses.burn + '</span>');
  if (statuses.soak > 0) chips.push('<span class="chip chip-soak" title="Soak: takes +50% damage">💧 Soak ' + statuses.soak + '</span>');
  if (statuses.weak > 0) chips.push('<span class="chip chip-weak" title="Weak: deals -25% damage">⬇ Weak ' + statuses.weak + '</span>');
  if (statuses.strength > 0) chips.push('<span class="chip chip-str" title="Strength: bonus damage">⬆ Str ' + statuses.strength + '</span>');
  return chips.join('');
}
export function cardHtml(inst, opts = {}) {
  const d = cardDef(inst);
  const cls = ['card', 'card-' + d.type, 'rarity-' + d.rarity];
  if (opts.selected) cls.push('card-selected');
  if (opts.unplayable) cls.push('card-unplayable');
  if (opts.small) cls.push('card-small');
  const style = opts.style ? ' style="' + opts.style + '"' : '';
  const data = opts.data || '';
  return '<div class="' + cls.join(' ') + '"' + style + ' ' + data + '>' +
    '<div class="card-cost">' + d.cost + '</div>' +
    '<div class="card-name">' + esc(cardName(inst)) + '</div>' +
    '<div class="card-art card-art-' + d.type + '">' + d.icon + '</div>' +
    '<div class="card-type">' + d.type + ' · ' + d.rarity + '</div>' +
    '<div class="card-text">' + esc(cardText(inst)) + '</div>' +
    (opts.key ? '<div class="card-key">' + opts.key + '</div>' : '') +
    '</div>';
}
export function topBarHtml(G) {
  const h = G.hero;
  const relics = h.relics.map((id) =>
    '<span class="relic" title="' + esc(RELICS[id].name + ': ' + RELICS[id].text) + '">' + RELICS[id].icon + '</span>').join('');
  const floor = G.currentNode ? (G.map.byId[G.currentNode].row + 1) : 0;
  return '<div class="topbar">' +
    '<div class="brand">☀ Chart of the Drowned Sun</div>' +
    '<div class="top-stat hp-stat">♥ ' + h.hp + '/' + h.maxHp + '</div>' +
    '<div class="top-stat gold-stat">◉ ' + h.gold + ' gold</div>' +
    '<div class="top-stat">Floor ' + floor + ' / ' + (G.map.rows + 1) + '</div>' +
    '<div class="top-stat">Seed ' + esc(G.seed) + '</div>' +
    '<div class="relic-strip">' + (relics || '<span class="relic-none">no relics yet</span>') + '</div>' +
    '<button class="top-btn" data-action="deck">Deck (' + h.deck.length + ') [D]</button>' +
    '<button class="top-btn" data-action="map-overlay">Map [M]</button>' +
    '<button class="top-btn" data-action="sound">' + (G.muted ? '🔇' : '🔊') + '</button>' +
    '</div>';
}
function hpBar(hp, maxHp, block) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return '<div class="hpbar"><div class="hpfill" style="width:' + pct + '%"></div>' +
    '<span class="hptext">' + hp + ' / ' + maxHp + (block > 0 ? ' &nbsp;⛨ ' + block : '') + '</span></div>';
}
export function combatHtml(G) {
  const c = G.combat, h = G.hero;
  const enemies = c.enemies.map((e, i) => {
    const dead = e.hp <= 0;
    const targeted = G.selectedCard !== null && G.targetIndex === i && !dead;
    return '<div class="enemy' + (dead ? ' enemy-dead' : '') + (targeted ? ' enemy-targeted' : '') + (G.flashEnemy === i ? ' enemy-flash' : '') + '" data-action="enemy" data-index="' + i + '">' +
      (dead ? '<div class="intent intent-dead">Sunk</div>' :
        '<div class="intent ' + intentClass(e.intent) + '">' + esc(intentLabel(e.intent, e)) + '</div>') +
      '<div class="enemy-body shape-' + e.shape + '" style="--hue:' + e.hue + '">' +
      '<div class="enemy-glyph">' + e.glyph + '</div><div class="eye eye-l"></div><div class="eye eye-r"></div></div>' +
      '<div class="enemy-name">' + esc(e.name) + (e.boss && e.phase === 2 ? ' · Enraged' : '') + '</div>' +
      hpBar(e.hp, e.maxHp, e.block) +
      '<div class="chips">' + statusChips(e.statuses) + '</div>' +
      '</div>';
  }).join('');
  const n = c.hand.length;
  const hand = c.hand.map((inst, i) => {
    const d = cardDef(inst);
    const rot = n > 1 ? (i - (n - 1) / 2) * 5 : 0;
    const lift = Math.abs(i - (n - 1) / 2) * 7;
    return cardHtml(inst, {
      selected: G.selectedCard === i,
      unplayable: d.cost > c.energy,
      key: i + 1,
      style: '--rot:' + rot + 'deg;--lift:' + lift + 'px;z-index:' + (10 + i),
      data: 'data-action="card" data-index="' + i + '"',
    });
  }).join('');
  const floaters = G.floaters.map((f) =>
    '<div class="floater floater-' + f.kind + '" style="left:' + f.x + '%;top:' + f.y + '%">' + esc(f.text) + '</div>').join('');
  const powers = Object.keys(c.powers).map((p) => '<span class="chip chip-power">✦ ' + p + '</span>').join('');
  return '<div class="scene combat-scene">' +
    '<div class="sun"></div><div class="sea"></div>' +
    (G.banner ? '<div class="banner">' + esc(G.banner) + '</div>' : '') +
    '<div class="battlefield">' +
      '<div class="hero-side' + (G.flashHero ? ' hero-flash' : '') + '">' +
        '<div class="hero-body"><div class="hero-hat"></div><div class="hero-face">◕‿◕</div><div class="hero-coat"></div><div class="hero-chart">✦</div></div>' +
        '<div class="enemy-name">The Cartographer</div>' + hpBar(h.hp, h.maxHp, h.block) +
        '<div class="chips">' + statusChips(h.statuses || { burn: 0, soak: 0, weak: 0, strength: 0 }) + powers + '</div>' +
      '</div>' +
      '<div class="enemies">' + enemies + '</div>' +
    '</div>' +
    floaters +
    '<div class="combat-bottom">' +
      '<div class="pile pile-draw"><div class="pile-count">' + c.drawPile.length + '</div><div class="pile-label">Draw</div></div>' +
      '<div class="energy-orb"><div class="energy-num">' + c.energy + '<span class="energy-max">/' + c.maxEnergy + '</span></div><div class="energy-label">ENERGY</div></div>' +
      '<div class="hand">' + hand + '</div>' +
      '<div class="pile pile-discard"><div class="pile-count">' + c.discardPile.length + '</div><div class="pile-label">Discard</div></div>' +
      '<div class="pile pile-exhaust"><div class="pile-count">' + c.exhaustPile.length + '</div><div class="pile-label">Exhaust</div></div>' +
      '<button class="end-turn" data-action="end-turn">END TURN<br><span>Turn ' + c.turn + ' · [E]</span></button>' +
    '</div>' +
    '<div class="hint">' + (G.selectedCard !== null ? 'Now click an enemy to strike, or click the card again to cancel.' : 'Click a card (or press 1-9), then click a target. E ends the turn.') + '</div>' +
    '</div>';
}
export function mapHtml(G, overlay = false) {
  const reach = new Set(reachableIds(G.map, G.currentNode));
  const edges = [];
  for (const node of G.map.nodes) {
    for (const nid of node.next) {
      const to = G.map.byId[nid];
      const done = node.visited && to.visited;
      edges.push('<line x1="' + node.x + '" y1="' + node.y + '" x2="' + to.x + '" y2="' + to.y + '" class="edge' + (done ? ' edge-done' : '') + '"/>');
    }
  }
  const nodes = G.map.nodes.map((node) => {
    const meta = NODE_META[node.type];
    const can = reach.has(node.id) && !overlay;
    const cls = ['map-node', 'node-' + node.type];
    if (node.visited) cls.push('node-visited');
    if (can) cls.push('node-reachable');
    if (G.currentNode === node.id) cls.push('node-current');
    return '<button class="' + cls.join(' ') + '" style="left:' + node.x + '%;top:' + node.y + '%" ' +
      (can ? 'data-action="node" data-id="' + node.id + '"' : 'disabled') +
      ' title="' + meta.label + '"><span class="node-icon">' + meta.icon + '</span><span class="node-label">' + meta.label + '</span></button>';
  }).join('');
  return '<div class="scene map-scene"><div class="sun"></div>' +
    '<h2 class="screen-title">Chart your course</h2>' +
    '<p class="screen-sub">Sail upward through the drowned archipelago. The Drowned Sun waits at the top.</p>' +
    '<div class="map-board"><svg class="map-edges" viewBox="0 0 100 100" preserveAspectRatio="none">' + edges.join('') + '</svg>' + nodes + '</div>' +
    '<div class="legend">⚔ Battle &nbsp; ♆ Elite (relic) &nbsp; ☾ Rest &nbsp; ◉ Shop &nbsp; ? Event &nbsp; ☀ Boss</div>' +
    '</div>';
}
export function rewardHtml(G) {
  const r = G.reward;
  const cards = r.cards.map((inst, i) =>
    '<div class="reward-card">' + cardHtml(inst, { data: 'data-action="reward-card" data-index="' + i + '"' }) + '</div>').join('');
  return '<div class="scene panel-scene"><div class="sun"></div><div class="panel">' +
    '<h2 class="screen-title">Victory at sea</h2>' +
    '<p class="screen-sub">You salvage <b class="gold-text">◉ ' + r.gold + ' gold</b>' +
    (r.relic ? ' and the relic <b>' + RELICS[r.relic].icon + ' ' + esc(RELICS[r.relic].name) + '</b> (' + esc(RELICS[r.relic].text) + ')' : '') +
    '. Choose a chart-card for your deck:</p>' +
    '<div class="reward-row">' + cards + '</div>' +
    '<button class="big-btn secondary" data-action="reward-skip">Skip card, keep sailing</button>' +
    '</div></div>';
}
export function restHtml(G) {
  return '<div class="scene panel-scene"><div class="sun"></div><div class="panel">' +
    '<h2 class="screen-title">☾ A Quiet Cove</h2>' +
    '<p class="screen-sub">The tide rests. So can you. HP ' + G.hero.hp + '/' + G.hero.maxHp + '.</p>' +
    (G.restDone ? '<p class="screen-sub">' + esc(G.restDone) + '</p><button class="big-btn" data-action="to-map">Sail on</button>'
      : '<div class="choice-row">' +
        '<button class="big-btn" data-action="rest-heal">Rest<br><span>Heal 30% of max HP</span></button>' +
        '<button class="big-btn" data-action="rest-upgrade">Redraw a chart<br><span>Upgrade a card</span></button>' +
        '</div>') +
    '</div></div>';
}
export function upgradeHtml(G) {
  const cards = G.hero.deck.map((inst, i) => inst.up ? '' :
    '<div class="reward-card">' + cardHtml(inst, { small: true, data: 'data-action="upgrade-card" data-index="' + i + '"' }) + '</div>').join('');
  return '<div class="scene panel-scene"><div class="panel wide-panel"><h2 class="screen-title">Choose a card to upgrade</h2>' +
    '<div class="deck-grid">' + cards + '</div>' +
    '<button class="big-btn secondary" data-action="rest-back">Back</button></div></div>';
}
export function shopHtml(G) {
  const s = G.shop;
  const cards = s.cards.map((item, i) =>
    '<div class="shop-item">' + cardHtml(item.card, { small: true }) +
    '<button class="price-btn" data-action="buy-card" data-index="' + i + '"' +
    (item.sold || G.hero.gold < item.price ? ' disabled' : '') + '>' +
    (item.sold ? 'Sold' : '◉ ' + item.price + ' gold') + '</button></div>').join('');
  const relic = s.relic ?
    '<div class="shop-item relic-item"><div class="relic-big">' + RELICS[s.relic.id].icon + '</div>' +
    '<div class="enemy-name">' + esc(RELICS[s.relic.id].name) + '</div><p>' + esc(RELICS[s.relic.id].text) + '</p>' +
    '<button class="price-btn" data-action="buy-relic"' + (s.relic.sold || G.hero.gold < s.relic.price ? ' disabled' : '') + '>' +
    (s.relic.sold ? 'Sold' : '◉ ' + s.relic.price + ' gold') + '</button></div>' : '';
  return '<div class="scene panel-scene"><div class="sun"></div><div class="panel wide-panel">' +
    '<h2 class="screen-title">◉ The Lantern Market</h2>' +
    '<p class="screen-sub">You have <b class="gold-text">◉ ' + G.hero.gold + ' gold</b>. ' + esc(G.shopMsg || '') + '</p>' +
    '<div class="shop-row">' + cards + relic + '</div>' +
    '<div class="choice-row">' +
    '<button class="big-btn secondary" data-action="shop-remove"' + (s.removed || G.hero.gold < s.removePrice ? ' disabled' : '') + '>Remove a card (◉ ' + s.removePrice + ')</button>' +
    '<button class="big-btn" data-action="to-map">Leave shop, sail on</button></div>' +
    '</div></div>';
}
export function removeHtml(G) {
  const cards = G.hero.deck.map((inst, i) =>
    '<div class="reward-card">' + cardHtml(inst, { small: true, data: 'data-action="remove-card" data-index="' + i + '"' }) + '</div>').join('');
  return '<div class="scene panel-scene"><div class="panel wide-panel"><h2 class="screen-title">Remove one card from your deck</h2>' +
    '<div class="deck-grid">' + cards + '</div>' +
    '<button class="big-btn secondary" data-action="shop-back">Back</button></div></div>';
}
export function eventHtml(G) {
  const ev = G.event;
  const choices = ev.choices.map((ch, i) =>
    '<button class="big-btn choice-btn" data-action="event-choice" data-index="' + i + '"' +
    (ch.can(G.hero) ? '' : ' disabled') + '>' + esc(ch.label) + '<br><span>' + esc(ch.hint) + '</span></button>').join('');
  return '<div class="scene panel-scene"><div class="sun"></div><div class="panel">' +
    '<h2 class="screen-title">? ' + esc(ev.title) + '</h2>' +
    '<p class="screen-sub">' + esc(ev.text) + '</p>' +
    (G.eventResult ? '<p class="event-result">' + esc(G.eventResult) + '</p><button class="big-btn" data-action="to-map">Sail on</button>'
      : '<div class="choice-col">' + choices + '</div>') +
    '</div></div>';
}
export function titleHtml(G) {
  return '<div class="scene title-scene"><div class="sun sun-big"></div><div class="sea"></div>' +
    '<div class="title-box"><div class="title-kicker">A ROGUELIKE DECKBUILDER</div>' +
    '<h1 class="game-title">Chart of the<br>Drowned Sun</h1>' +
    '<p class="title-sub">You are the last tide-cartographer. Sail a drowned archipelago, ' +
    'fight tide-spirits with chart-cards, read their intents, and redraw the sunrise.</p>' +
    '<button class="big-btn start-btn" data-action="start">⛵ Set Sail</button>' +
    '<div class="title-controls">Click a card, then a target · 1-9 play cards · E end turn · M map · D deck<br>Seed ' + esc(G.seed) + ' (add ?seed=anything for a new archipelago)</div>' +
    '</div></div>';
}
export function endHtml(G, won) {
  return '<div class="scene panel-scene"><div class="sun sun-big"></div><div class="panel">' +
    '<h2 class="screen-title">' + (won ? '☀ The Sun Rises Again' : '🌊 The Chart Sinks') + '</h2>' +
    '<p class="screen-sub">' + (won
      ? 'The Drowned Sun breaks the surface. Your chart is complete, cartographer.'
      : 'The tide takes another cartographer. The archipelago reshuffles.') + '</p>' +
    '<p class="screen-sub">Deck ' + G.hero.deck.length + ' cards · Relics ' + G.hero.relics.length +
    ' · Gold ◉ ' + G.hero.gold + ' · Seed ' + esc(G.seed) + '</p>' +
    '<button class="big-btn" data-action="restart">Sail again (new seed)</button>' +
    '</div></div>';
}
export function deckOverlayHtml(G) {
  const cards = G.hero.deck.map((inst) => '<div class="reward-card">' + cardHtml(inst, { small: true }) + '</div>').join('');
  return '<div class="overlay"><div class="overlay-panel"><h2 class="screen-title">Your Deck (' + G.hero.deck.length + ')</h2>' +
    '<div class="deck-grid">' + cards + '</div>' +
    '<button class="big-btn" data-action="close-overlay">Close [Esc]</button></div></div>';
}
export function mapOverlayHtml(G) {
  return '<div class="overlay"><div class="overlay-panel map-overlay-panel">' + mapHtml(G, true) +
    '<button class="big-btn" data-action="close-overlay">Close [Esc]</button></div></div>';
}
