import { Context, start, getContext } from "tone";
import {
  sequence,
  loopSequence,
  midi,
  Q,
  type Song,
  capacity,
  sum,
} from "./music";
import { useStore, options } from "./settings";
import { chordChanges, chordNotes } from "./chords";
import { guitar, prepare, strike } from "./soundfont";
let context: AudioContext;
export async function unlock() {
  await start();
  context = (getContext() as Context).rawContext as AudioContext;
  if (context.state === "suspended") await context.resume();
  await Promise.all([
    prepare(context, useStore.getState().voice),
    prepare(context, guitar),
  ]);
}
const scheduled = new Map<AudioScheduledSourceNode, number>();
let bus: GainNode;
function reset() {
  if (bus) {
    bus.gain.cancelScheduledValues(context.currentTime);
    bus.gain.setTargetAtTime(0, context.currentTime, 0.004);
  }
  if (context) {
    bus = context.createGain();
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -9;
    limiter.ratio.value = 5;
    limiter.knee.value = 6;
    bus.connect(limiter).connect(context.destination);
  }
}
function tone(
  hz: number,
  time: number,
  length: number,
  volume: number,
  type: number,
) {
  if (!volume) return;
  if (!bus) reset();
  const parts =
    type === 2 ? [1] : type ? [1, 2, 3, 4, 5] : [1, 2.01, 2.76, 5.4];
  parts.forEach((f, i) => {
    if (hz * f > 18000) return;
    const o = context.createOscillator(),
      g = context.createGain();
    o.frequency.value = hz * f;
    o.connect(g).connect(bus);
    const end = time + Math.min(length + (type === 0 ? 0.34 : 0.08), 4);
    g.gain.setValueAtTime(0, time);
    g.gain.linearRampToValueAtTime(
      Math.max(0.00002, (0.0024 * volume) / (i * 3 + 1)),
      time + 0.004,
    );
    g.gain.exponentialRampToValueAtTime(0.00001, end);
    scheduled.set(o, time);
    o.onended = () => scheduled.delete(o);
    o.start(time);
    o.stop(end + 0.01);
  });
}
function hit(n: number, time: number, len: number) {
  const p = useStore.getState();
  if (!bus) reset();
  const pitch = n + 12 * p.oct;
  const sample = strike(context, bus, p.voice, pitch, time, len, p.volume);
  if (sample) {
    scheduled.set(sample, time);
    sample.onended = () => scheduled.delete(sample);
  } else
    tone(
      440 * 2 ** ((pitch - 69) / 12),
      time,
      len,
      p.volume,
      p.voice === 1 ? 1 : 0,
    );
}
const guitarNotes = new Set<AudioBufferSourceNode>();
useStore.subscribe((p, previous) => {
  if (!p.chords && previous.chords) for (const note of guitarNotes) note.stop();
});
function playChord(symbol: string, shift: number, when: number, length = 0.68) {
  const p = useStore.getState();
  if (!p.chords || !p.volume) return;
  if (!bus) reset();
  for (const pitch of chordNotes(symbol, shift)) {
    const node = strike(context, bus, guitar, pitch, when, length, p.volume);
    if (!node) {
      tone(440 * 2 ** ((pitch - 69) / 12), when, length, p.volume / 3, 1);
      continue;
    }
    guitarNotes.add(node);
    scheduled.set(node, when);
    node.onended = () => {
      scheduled.delete(node);
      guitarNotes.delete(node);
    };
  }
}
export async function preview(ns: number[], chord?: string, shift = 0) {
  await unlock();
  if (chord) playChord(chord, shift, context.currentTime);
  ns.forEach((n) => hit(n, context.currentTime, 0.6));
}
export function pulses(meter: string, division: number) {
  const [a, b] = meter.split("/").map(Number),
    beat = (((4 * Q) / b) * (a === 6 && b === 8 ? 3 : 1)) / division;
  return Array.from(
    { length: Math.round(capacity(meter) / beat) },
    (_, i) => i * beat,
  );
}
export const position = (
  tick: number,
  seconds: number,
  bpm: number,
  unit: number,
) => tick + (seconds * bpm * unit) / 60;
export type Cursor = {
  index: number;
  beat: number;
  count: number;
  playing: boolean;
};
export function player(song: Song, update: (s: Cursor) => void) {
  const { from, to, ab } = options(song, useStore.getState());
  const fragment = ab && loopSequence(song, ab);
  const events = fragment ?? sequence(song, from, to);
  const changes = chordChanges(events);
  const total = events.at(-1)!.time + events.at(-1)!.n.ticks;
  let progress = 0,
    at = 0,
    next = 0,
    bpm = 0,
    frame = 0,
    last = "",
    generation = 0,
    playing = false,
    beat = 0;
  const meter = song.measures[events[0].i].meter;
  const report = (index: number, count = 0) => {
    const key = [index, count, beat, playing].join("/");
    if (key !== last) {
      last = key;
      update({ index, count, playing, beat });
    }
  };
  const indexAt = (tick: number) =>
    Math.max(
      0,
      events.findLastIndex((e) => e.time <= tick),
    );
  function stop(back = true) {
    generation++;
    cancelAnimationFrame(frame);
    playing = false;
    reset();
    if (back) {
      progress = 0;
      beat = 0;
    }
    report(indexAt(progress));
  }
  function jump(index: number, listen = true) {
    stop(false);
    const e = events[Math.max(0, Math.min(events.length - 1, index))];
    progress = e.time;
    report(indexAt(progress));
    if (listen) {
      const { shift } = options(song, useStore.getState());
      preview(
        e.n.pitches.map((p) => midi(p) + shift),
        e.n.chord,
        shift,
      );
    }
  }
  let firstTick = 0;
  let clicks: { time: number; accent: boolean }[] = [];
  function step() {
    const now = context.currentTime,
      p = useStore.getState(),
      o = options(song, p);
    progress = position(progress, now - at, bpm, song.unit);
    at = now;
    if (progress >= total) {
      if (!fragment && !p.loop && !p.alone) {
        stop();
        return;
      }
      next = Math.max(0, next - Math.floor(progress / total) * total);
      progress %= total;
      firstTick = 0;
    }
    const idx = indexAt(progress);
    if (o.tempo !== bpm) {
      // Rebase at the current musical tick. Cancel only future attacks.
      bpm = o.tempo;
      for (const [osc, t] of scheduled) if (t > now) osc.stop(now);
      next = progress;
    }
    const rate = (bpm * song.unit) / 60,
      end = progress + 0.09 * rate;
    // Schedule across the seam before reaching B. At 400 BPM several
    // passes of a short selection can fit inside the lookahead window.
    schedule(next, end, now, rate, 0);
    if (fragment)
      for (let offset = total; offset < end; offset += total)
        schedule(Math.max(0, next - offset), end - offset, now, rate, offset);
    next = fragment ? end : Math.min(end, total);
    beat = clicks.findLastIndex((c) => c.time <= progress);
    report(
      idx,
      Math.max(
        0,
        Math.ceil(-progress / (capacity(meter) / pulses(meter, 1).length)),
      ),
    );
    frame = requestAnimationFrame(step);
  }
  function schedule(
    start: number,
    end: number,
    now: number,
    rate: number,
    offset: number,
  ) {
    if (start >= total || start >= end) return;
    const p = useStore.getState();
    const o = options(song, p);
    const whenAt = (time: number) =>
      now + Math.max(0, (offset + time - progress) / rate);
    for (const [j, e] of events.entries()) {
      if (e.time >= end) break;
      if (e.time < start || p.alone) continue;
      const when = whenAt(e.time);
      const change = changes.get(e.time);
      if (change)
        playChord(
          change.symbol,
          o.shift,
          when,
          Math.min(0.68, change.ticks / rate),
        );
      if (
        j &&
        events[j - 1].n.tie &&
        events[j - 1].i + 1 >= e.i &&
        (offset !== 0 || firstTick !== e.time)
      )
        continue;
      let len = e.n.ticks;
      for (let k = j; events[k]?.n.tie && events[k + 1]; k++)
        len += events[k + 1].n.ticks;
      if (e.n.percussion) tone(350, when, 0.06, p.volume, 2);
      e.n.pitches.forEach((q) => hit(midi(q) + o.shift, when, len / rate));
    }
    for (const c of clicks) {
      if (c.time >= end) break;
      if (c.time >= start && (c.time < 0 || p.click || p.alone))
        tone(c.accent ? 1320 : 820, whenAt(c.time), 0.045, p.clickVol, 2);
    }
  }
  async function play() {
    const g = ++generation;
    await unlock();
    if (g !== generation) return;
    reset();
    const p = useStore.getState();
    if (progress <= 0) progress = -capacity(meter) * p.count;
    firstTick = progress;
    next = progress;
    at = context.currentTime;
    playing = true;
    bpm = options(song, p).tempo;
    clicks = [];
    for (let a = p.count; a > 0; a--)
      pulses(meter, p.division).forEach((t) =>
        clicks.push({ time: t - a * capacity(meter), accent: t === 0 }),
      );
    for (const e of events)
      if (!e.tick || e === events[0]) {
        const b = song.measures[e.i],
          offset = e.i === 0 ? capacity(b.meter) - sum(b) : 0;
        pulses(b.meter, p.division).forEach((t) => {
          const time = e.time + t - offset - e.tick;
          if (time >= 0 && time < total && t >= offset && t - offset < sum(b))
            clicks.push({ time, accent: t === 0 });
        });
      }
    step();
  }
  return {
    events,
    fragment,
    play,
    stop,
    jump,
    dispose() {
      generation++;
      cancelAnimationFrame(frame);
      reset();
    },
  };
}
