// Web Audio API synthesizer for Korean bronze temple bell (맥놀이 resonance)

let audioCtx = null;

export function ensureAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) audioCtx = new AudioContext();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playBellSound(intensity = 1.0) {
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const baseFreq = 104.5;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.linearRampToValueAtTime(0.36 * intensity, now + 0.015);
  master.gain.exponentialRampToValueAtTime(0.0008, now + 7.2);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1600, now);
  filter.frequency.exponentialRampToValueAtTime(340, now + 5.5);

  master.connect(filter);
  filter.connect(ctx.destination);

  // Slightly detuned fundamental pair creates the iconic maeknori (맥놀이) beat
  const partials = [
    { ratio: 1.0, gain: 0.9, decay: 6.8 },
    { ratio: 1.0055, gain: 0.65, decay: 6.6 },
    { ratio: 2.002, gain: 0.42, decay: 4.9 },
    { ratio: 2.756, gain: 0.24, decay: 3.4 },
    { ratio: 4.07, gain: 0.14, decay: 2.0 },
    { ratio: 5.42, gain: 0.08, decay: 1.2 },
  ];

  partials.forEach(({ ratio, gain: amp, decay }) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq * ratio, now);
    g.gain.setValueAtTime(amp, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + decay);
    osc.connect(g);
    g.connect(master);
    osc.start(now);
    osc.stop(now + decay + 0.1);
  });
}

export function playTickSound() {
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(660, now);
  osc.frequency.exponentialRampToValueAtTime(280, now + 0.06);
  gain.gain.setValueAtTime(0.09, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.09);
}
