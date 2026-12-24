// audio.js — procedural WebAudio: a soft vale theme, footsteps of the
// story (chimes, splashes, hoofbeats) with no audio files at all.

let ctx = null, master = null, themeTimer = null;

export function unlockAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    startValeTheme();
  } catch { ctx = null; }
}

function tone(freq, dur, type = "sine", gain = 0.12, when = 0, slide = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g); g.connect(master); osc.start(t); osc.stop(t + dur + 0.05);
}

const SCALE = [262, 294, 330, 392, 440, 523, 587, 659];
function startValeTheme() {
  let step = 0;
  const phrase = [0, 2, 4, 3, 2, 1, 2, 0, 4, 5, 4, 2, 1, 2, -1, -1];
  themeTimer = setInterval(() => {
    if (!ctx || ctx.state !== "running") return;
    const n = phrase[step % phrase.length]; step++;
    if (n >= 0) tone(SCALE[n], 1.4, "triangle", 0.045);
    if (step % 8 === 0) tone(SCALE[0] / 2, 3.2, "sine", 0.05);
  }, 620);
}

export const sfx = {
  swing: () => tone(720, 0.16, "sawtooth", 0.03, 0, -520),
  hit: () => { tone(160, 0.18, "square", 0.08, 0, -70); tone(90, 0.24, "sine", 0.12); },
  hurt: () => tone(220, 0.25, "sawtooth", 0.07, 0, -110),
  shard: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.9, "sine", 0.1, i * 0.11)),
  mote: () => tone(1175, 0.5, "sine", 0.07, 0, 320),
  talk: () => tone(440, 0.12, "triangle", 0.05),
  discover: () => [392, 523, 659].forEach((f, i) => tone(f, 0.8, "triangle", 0.07, i * 0.09)),
  splash: () => tone(300, 0.3, "sine", 0.05, 0, -180),
  hoof: () => tone(95, 0.09, "sine", 0.09, 0, -30),
  beacon: () => [262, 392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 1.6, "triangle", 0.09, i * 0.16)),
  coin: () => { tone(988, 0.12, "square", 0.04); tone(1319, 0.3, "square", 0.04, 0.07); },
};
