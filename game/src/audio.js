// Moonpetal Garden — audio: tiny WebAudio bleeps, no audio files.
// Created lazily on the first user gesture so browsers allow it.

let ctx = null;

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function blip(freq = 440, ms = 90, type = "sine", gain = 0.08) {
  const ac = ensureAudio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + ms / 1000);
  osc.connect(g).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + ms / 1000);
}

export const sfx = {
  plant: () => { blip(330, 80); setTimeout(() => blip(440, 80), 60); },
  water: () => { blip(880, 60, "sine", 0.05); setTimeout(() => blip(660, 60, "sine", 0.05), 50); setTimeout(() => blip(520, 90, "sine", 0.05), 100); },
  harvest: () => { blip(523, 90); setTimeout(() => blip(659, 90), 70); setTimeout(() => blip(784, 140), 140); },
  coin: () => { blip(988, 70, "triangle", 0.09); setTimeout(() => blip(1319, 120, "triangle", 0.09), 70); },
  error: () => blip(160, 120, "square", 0.04),
};
