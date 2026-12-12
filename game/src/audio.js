// Tiny WebAudio bleeps, generated in code. No audio files.
let ctx = null;
let muted = false;
export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }
function tone(freq, dur, type = 'sine', gain = 0.06, when = 0) {
  if (muted) return;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch (e) { /* audio is optional */ }
}
export const sfx = {
  play() { tone(520, 0.12, 'triangle'); tone(780, 0.1, 'triangle', 0.04, 0.05); },
  hit() { tone(160, 0.15, 'sawtooth', 0.05); },
  block() { tone(300, 0.1, 'square', 0.03); },
  heal() { tone(660, 0.18, 'sine'); tone(880, 0.2, 'sine', 0.04, 0.08); },
  click() { tone(440, 0.06, 'triangle', 0.03); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, 'triangle', 0.06, i * 0.11)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'sine', 0.06, i * 0.14)); },
  coin() { tone(988, 0.08, 'square', 0.03); tone(1319, 0.14, 'square', 0.03, 0.06); },
};
