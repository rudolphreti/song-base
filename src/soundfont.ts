import samples from "./gm.json";

// One-based General MIDI programs, indexed by the saved UI choice.
export const programs = [10, 1, 13, 12, 25] as const;
export const guitar = programs.indexOf(25);
const voices = new Map<number, Promise<void>>();
const decoded = new Map<number, AudioBuffer[]>();

export function prepare(ctx: AudioContext, voice: number) {
  const existing = voices.get(voice);
  if (existing) return existing;
  const ready = Promise.all(
    samples[voice].map((data) => {
      const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
      return ctx.decodeAudioData(bytes.buffer);
    }),
  )
    .then((buffers) => {
      decoded.set(voice, buffers);
    })
    .catch(() => {
      voices.delete(voice); // synthesis is available when MP3 decoding fails
    });
  voices.set(voice, ready);
  return ready;
}

export function strike(
  ctx: AudioContext,
  bus: GainNode,
  voice: number,
  n: number,
  time: number,
  len: number,
  volume: number,
) {
  const buffers = decoded.get(voice);
  if (!buffers) return;
  // FluidR3_GM, GM 10 Glockenspiel, 1 Piano, 13 Marimba, 12 Vibraphone, 25 Nylon Guitar.
  // C3 to C7 (guitar to A4), sampled in minor thirds. Rate changes preserve fractional timing.
  const index = Math.min(
    buffers.length - 1,
    Math.max(0, Math.round((n - 48) / 3)),
  );
  const node = ctx.createBufferSource(),
    gain = ctx.createGain();
  node.buffer = buffers[index];
  node.playbackRate.value = 2 ** ((n - (48 + 3 * index)) / 12);
  const bell = programs[voice] === 10;
  if (bell) {
    const eq = ctx.createBiquadFilter();
    eq.type = "highshelf";
    eq.frequency.value = Math.min(
      7500,
      Math.max(900, 2.8 * 440 * 2 ** ((n - 69) / 12)),
    );
    eq.gain.value = -7;
    node.connect(eq).connect(gain);
  } else node.connect(gain);
  gain.connect(bus);
  const level = ([2.45, 2.1, 1.9, 1.85, 1.35][voice] * volume) / 100;
  gain.gain.setValueAtTime(level, time);
  const release = time + Math.min(2.4, Math.max(0.085, len * 0.85));
  gain.gain.setTargetAtTime(
    0,
    release,
    bell ? 0.21 : voice === guitar ? 0.035 : 0.12,
  );
  node.start(time);
  node.stop(release + 1.3);
  return node;
}
