// Enemy definitions: stats, look, and intent patterns (cycled in order, seeded offset).
// Intent kinds: attack, defend, buff, debuff, attackDebuff, multi.
export const ENEMIES = {
  drowned_sailor: { name: 'Drowned Sailor', hp: 34, hue: 190, shape: 'blob', glyph: '⚓', pattern: [
    { kind: 'attack', amt: 7 }, { kind: 'attack', amt: 9 }, { kind: 'defend', amt: 8 } ] },
  lantern_eel: { name: 'Lantern Eel', hp: 28, hue: 45, shape: 'eel', glyph: '✺', pattern: [
    { kind: 'attack', amt: 6 }, { kind: 'buff', amt: 2 }, { kind: 'attack', amt: 8 } ] },
  barnacle_brute: { name: 'Barnacle Brute', hp: 52, hue: 160, shape: 'brute', glyph: '▦', pattern: [
    { kind: 'defend', amt: 12 }, { kind: 'attack', amt: 13 }, { kind: 'attack', amt: 10 } ] },
  fog_wraith: { name: 'Fog Wraith', hp: 30, hue: 260, shape: 'wraith', glyph: '☁', pattern: [
    { kind: 'debuff', status: 'weak', amt: 2 }, { kind: 'attack', amt: 8 }, { kind: 'attack', amt: 11 } ] },
  coral_stinger: { name: 'Coral Stinger', hp: 26, hue: 340, shape: 'spiky', glyph: '✸', pattern: [
    { kind: 'multi', amt: 3, hits: 3 }, { kind: 'attack', amt: 7 }, { kind: 'multi', amt: 4, hits: 2 } ] },
  tide_acolyte: { name: 'Tide Acolyte', hp: 36, hue: 205, shape: 'hood', glyph: '♆', pattern: [
    { kind: 'buff', amt: 2 }, { kind: 'attackDebuff', amt: 7, status: 'soak', statusAmt: 1 }, { kind: 'defend', amt: 10 } ] },
  reef_hound: { name: 'Reef Hound', hp: 32, hue: 20, shape: 'hound', glyph: '♞', pattern: [
    { kind: 'attack', amt: 10 }, { kind: 'attack', amt: 6 }, { kind: 'buff', amt: 3 } ] },
  sunken_bell: { name: 'Sunken Bell', hp: 58, hue: 50, shape: 'bell', glyph: '♪', pattern: [
    { kind: 'debuff', status: 'soak', amt: 2 }, { kind: 'attack', amt: 14 }, { kind: 'defend', amt: 14 } ] },
  gull_swarm: { name: 'Gull Swarm', hp: 24, hue: 210, shape: 'swarm', glyph: '⌒', pattern: [
    { kind: 'multi', amt: 2, hits: 4 }, { kind: 'attack', amt: 8 } ] },
  elite_keeper: { name: 'Keeper of the Ninth Chart', hp: 105, hue: 280, shape: 'hood', glyph: '✦', elite: true, pattern: [
    { kind: 'attack', amt: 13 }, { kind: 'buff', amt: 3 }, { kind: 'multi', amt: 6, hits: 2 }, { kind: 'defend', amt: 16 } ] },
  elite_leviathan: { name: 'Glass Leviathan', hp: 125, hue: 175, shape: 'eel', glyph: '♆', elite: true, pattern: [
    { kind: 'attackDebuff', amt: 11, status: 'weak', statusAmt: 1 }, { kind: 'attack', amt: 17 }, { kind: 'defend', amt: 18 } ] },
  boss_drowned_sun: { name: 'The Drowned Sun', hp: 185, hue: 38, shape: 'sun', glyph: '☀', boss: true, pattern: [
    { kind: 'attack', amt: 14 }, { kind: 'buff', amt: 2 }, { kind: 'multi', amt: 7, hits: 2 },
    { kind: 'debuff', status: 'soak', amt: 2 }, { kind: 'attack', amt: 19 }, { kind: 'defend', amt: 20 } ] },
};
export const NORMAL_POOL = ['drowned_sailor', 'lantern_eel', 'barnacle_brute', 'fog_wraith', 'coral_stinger', 'tide_acolyte', 'reef_hound', 'sunken_bell', 'gull_swarm'];
export const ELITE_POOL = ['elite_keeper', 'elite_leviathan'];
export function intentLabel(intent, enemy) {
  if (!intent) return '';
  const str = enemy && enemy.statuses ? enemy.statuses.strength || 0 : 0;
  switch (intent.kind) {
    case 'attack': return '⚔ Attack ' + (intent.amt + str);
    case 'multi': return '⚔ ' + (intent.amt + str) + ' x ' + intent.hits;
    case 'defend': return '⛨ Defend ' + intent.amt;
    case 'buff': return '⬆ Buff +' + intent.amt + ' Str';
    case 'debuff': return '⬇ ' + (intent.status === 'weak' ? 'Weak' : 'Soak') + ' ' + intent.amt;
    case 'attackDebuff': return '⚔ Attack ' + (intent.amt + str) + ' + ' + (intent.status === 'weak' ? 'Weak' : 'Soak');
    default: return intent.kind;
  }
}
export function intentClass(intent) {
  if (!intent) return '';
  if (intent.kind === 'attack' || intent.kind === 'multi' || intent.kind === 'attackDebuff') return 'intent-attack';
  if (intent.kind === 'defend') return 'intent-defend';
  if (intent.kind === 'buff') return 'intent-buff';
  return 'intent-debuff';
}
export function makeEnemy(id, rng, floorScale = 0) {
  const d = ENEMIES[id];
  if (!d) throw new Error('unknown enemy ' + id);
  const hpBonus = d.boss || d.elite ? 0 : Math.floor(floorScale * 2);
  const maxHp = d.hp + hpBonus + (rng ? rng.int(0, 6) : 0);
  return {
    id, name: d.name, glyph: d.glyph, shape: d.shape, hue: d.hue,
    elite: !!d.elite, boss: !!d.boss,
    hp: maxHp, maxHp, block: 0,
    statuses: { burn: 0, soak: 0, weak: 0, strength: 0 },
    pattern: d.pattern, intentIdx: rng ? rng.int(0, d.pattern.length - 1) : 0,
    intent: null, phase: 1,
  };
}
export function pickEncounter(rng, row, kind) {
  if (kind === 'boss') return ['boss_drowned_sun'];
  if (kind === 'elite') return [rng.pick(ELITE_POOL)];
  const count = row <= 0 ? rng.int(1, 2) : rng.int(2, 3);
  const ids = [];
  for (let i = 0; i < count; i++) ids.push(rng.pick(NORMAL_POOL));
  return ids;
}
