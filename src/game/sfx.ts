let ctx: AudioContext | null = null;
let muted = false;
export const setMuted = (m: boolean) => { muted = m; };
export const isMuted = () => muted;
function ac() { if (!ctx) ctx = new AudioContext(); if (ctx.state === "suspended") ctx.resume(); return ctx; }

function tone(freq: number, dur: number, type: OscillatorType = "sine", vol = 0.08, slide = 0.5, delay = 0) {
  if (muted) return;
  const a = ac(), t0 = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t0 + dur);
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
  o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + dur);
}
function noise(dur: number, vol = 0.2, cutoff = 900) {
  if (muted) return;
  const a = ac(), len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  f.type = "lowpass"; f.frequency.value = cutoff; g.gain.value = vol;
  src.buffer = buf; src.connect(f).connect(g).connect(a.destination); src.start();
}

export const sfx = {
  stamp: () => { noise(0.18, 0.5, 700); tone(90, 0.18, "sine", 0.25, 0.4); },
  flag: () => tone(1300, 0.05, "square", 0.03, 0.8),
  unflag: () => tone(700, 0.05, "square", 0.02, 0.8),
  slide: () => noise(0.12, 0.05, 2500),
  good: () => { tone(660, 0.12, "triangle", 0.07, 1); tone(990, 0.18, "triangle", 0.07, 1, 0.09); },
  bad: () => { tone(220, 0.35, "sawtooth", 0.05, 0.5); },
  cash: () => { tone(500, 0.5, "triangle", 0.07, 0.3); noise(0.3, 0.06, 1500); },
  tick: () => tone(1800, 0.03, "sine", 0.025, 1),
  offer: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, "triangle", 0.08, 1, i * 0.11)); },
  type: () => tone(2400 + Math.random() * 400, 0.015, "square", 0.012, 1),
};
