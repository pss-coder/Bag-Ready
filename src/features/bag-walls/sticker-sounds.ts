"use client";

/**
 * Tiny synthesized sticker sounds (Web Audio, no assets):
 * - peel:   a rising, crackly tear of vinyl lifting off felt
 * - rustle: a soft paper scuff while a sticker slides around
 * - stick:  a muffled thump as it's pressed back down
 * Plus a matching haptic tap where the device supports it.
 */

const muteKey = "bagready.muted";
let context: AudioContext | null = null;
let noise: AudioBuffer | null = null;

export function isMuted() {
  return typeof window !== "undefined" && window.localStorage.getItem(muteKey) === "1";
}

export function setMuted(muted: boolean) {
  window.localStorage.setItem(muteKey, muted ? "1" : "0");
}

function audio(): AudioContext | null {
  if (typeof window === "undefined" || isMuted()) return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  context ??= new Ctor();
  // Browsers start audio suspended until a user gesture; pointer events count.
  if (context.state === "suspended") void context.resume();
  return context;
}

function noiseBuffer(ctx: AudioContext) {
  if (noise) return noise;
  const length = Math.floor(ctx.sampleRate * 0.6);
  noise = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < length; i++) {
    // Crackly noise: mostly quiet with sparse spikes, like adhesive letting go.
    const crackle = Math.random() < 0.08 ? (Math.random() * 2 - 1) : (Math.random() * 2 - 1) * 0.25;
    data[i] = crackle;
  }
  return noise;
}

function haptic(pattern: number | number[]) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator && !isMuted()) navigator.vibrate?.(pattern);
}

function burst(ctx: AudioContext, { duration, from, to, q, gain, type = "bandpass" }: {
  duration: number;
  from: number;
  to: number;
  q: number;
  gain: number;
  type?: BiquadFilterType;
}) {
  const now = ctx.currentTime;
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx);
  source.playbackRate.value = 0.9 + Math.random() * 0.2;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, now);
  filter.frequency.exponentialRampToValueAtTime(to, now + duration);
  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(0.0001, now);
  envelope.gain.exponentialRampToValueAtTime(gain, now + Math.min(0.02, duration / 4));
  envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  source.connect(filter).connect(envelope).connect(ctx.destination);
  source.start(now, Math.random() * 0.2);
  source.stop(now + duration + 0.02);
}

export function playPeel(volume = 1) {
  const ctx = audio();
  if (!ctx) return;
  burst(ctx, { duration: 0.22, from: 1400, to: 6500, q: 0.9, gain: 0.55 * volume });
  haptic(8);
}

let lastRustle = 0;
/** Call on every move; throttles itself to a soft scuff every ~140 ms. */
export function playRustle() {
  const now = performance.now();
  if (now - lastRustle < 140) return;
  lastRustle = now;
  const ctx = audio();
  if (!ctx) return;
  burst(ctx, { duration: 0.08, from: 3000, to: 2200, q: 0.7, gain: 0.07 });
}

export function playStick(volume = 1) {
  const ctx = audio();
  if (!ctx) return;
  const now = ctx.currentTime;
  // Low "thup" of the sticker meeting the felt.
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(170, now);
  osc.frequency.exponentialRampToValueAtTime(55, now + 0.09);
  const body = ctx.createGain();
  body.gain.setValueAtTime(0.0001, now);
  body.gain.exponentialRampToValueAtTime(0.5 * volume, now + 0.008);
  body.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
  osc.connect(body).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.14);
  // A short soft press of air as it's smoothed down.
  burst(ctx, { duration: 0.06, from: 900, to: 500, q: 0.6, gain: 0.18 * volume, type: "lowpass" });
  haptic([6, 30, 10]);
}
