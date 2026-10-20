/**
 * Turns a promo's beats + voiceover word timings into a timed scene plan.
 *
 * Every scene type lists its key moments ("events", seconds from scene start at
 * full length) and the sound effects that fire on them. The same plan drives both
 * the HyperFrames animation and the Remotion sound design, so clicks, pops and
 * whooshes land exactly on the motion.
 */

export const SCENES = {
  slam: {
    min: 1.4,
    events: { w0: 0.08, w1: 0.36, w2: 0.64, rule: 0.9 },
    sfx: [
      ["start", "whoosh", 0.45],
      ["w0", "hit", 0.7],
      ["w1", "hit", 0.55],
      ["w2", "hit", 0.55],
    ],
  },
  search: {
    min: 3.2,
    events: { phone: 0.0, type: 0.5, r0: 1.5, r1: 1.62, r2: 1.74, stamp: 2.3 },
    sfx: [
      ["start", "whoosh", 0.45],
      ["type", "typing", 0.45],
      ["r0", "pop", 0.4],
      ["r1", "pop", 0.35],
      ["r2", "pop", 0.35],
      ["stamp", "hit", 0.7],
    ],
  },
  loss: {
    min: 2.2,
    events: { card: 0.05, draw: 0.35, dot: 1.65 },
    sfx: [
      ["start", "whoosh", 0.45],
      ["draw", "tick", 0.35],
      ["dot", "hit", 0.6],
    ],
  },
  missed: {
    min: 2.6,
    events: { phone: 0.0, n0: 0.45, n1: 0.75, n2: 1.05, n3: 1.35, n4: 1.65 },
    sfx: [
      ["start", "whoosh", 0.45],
      ["n0", "ding", 0.45],
      ["n1", "ding", 0.4],
      ["n2", "ding", 0.4],
      ["n3", "ding", 0.35],
      ["n4", "ding", 0.35],
    ],
  },
  build: {
    min: 3.6,
    events: { browser: 0.0, nav: 0.45, hero: 0.6, img: 0.8, cards: 1.0, btn: 1.3, cursor: 1.5, click: 2.35, booked: 2.45, phone: 2.8 },
    sfx: [
      ["start", "whoosh", 0.45],
      ["hero", "pop", 0.35],
      ["img", "pop", 0.3],
      ["cards", "pop", 0.35],
      ["btn", "pop", 0.4],
      ["click", "click", 0.8],
      ["booked", "chime", 0.45],
      ["phone", "whoosh", 0.3],
    ],
  },
  automate: {
    min: 3.4,
    events: { n1: 0.15, beam1: 0.55, core: 0.85, beam2: 1.35, n3: 1.65, t0: 2.0, t1: 2.35, t2: 2.7 },
    sfx: [
      ["start", "whoosh", 0.45],
      ["n1", "pop", 0.4],
      ["core", "hit", 0.4],
      ["n3", "chime", 0.45],
      ["t0", "ding", 0.4],
      ["t1", "ding", 0.35],
      ["t2", "ding", 0.35],
    ],
  },
  cta: {
    min: 3.0,
    events: { logo: 0.1, pill: 0.45, sub: 0.75, composer: 1.0, type: 1.3, cursor: 1.4, click: 2.1, sent: 2.2 },
    sfx: [
      ["start", "whoosh", 0.45],
      ["pill", "hit", 0.6],
      ["type", "typing", 0.4],
      ["click", "click", 0.8],
      ["sent", "pop", 0.45],
    ],
  },
};

const wordCount = (s) => s.trim().split(/\s+/).filter(Boolean).length;

/** The spoken script is just the beats joined together. */
export const promoScript = (promo) => promo.beats.map((b) => b.say.trim()).join(" ");

export function buildPlan(promo, words, { voiceStartSeconds, totalSeconds }) {
  const seen = new Set();
  let wordIndex = 0;
  const starts = promo.beats.map((beat, i) => {
    if (!SCENES[beat.scene]) throw new Error(`Unknown scene "${beat.scene}" in promo ${promo.id}`);
    if (seen.has(beat.scene)) throw new Error(`Scene "${beat.scene}" used twice in promo ${promo.id}`);
    seen.add(beat.scene);
    const word = words[Math.min(wordIndex, words.length - 1)];
    wordIndex += wordCount(beat.say);
    // First scene starts with the promo; later ones land a hair before their first word.
    return i === 0 ? 0 : Math.max(0, voiceStartSeconds + word.startMs / 1000 - 0.12);
  });

  const beats = [];
  const sfx = [];
  promo.beats.forEach((beat, i) => {
    const template = SCENES[beat.scene];
    const start = starts[i];
    const end = i + 1 < starts.length ? starts[i + 1] : totalSeconds;
    const duration = end - start;
    const k = Math.min(1, duration / template.min);
    const events = { start };
    for (const [name, offset] of Object.entries(template.events)) events[name] = start + offset * k;
    const { say, scene, ...params } = beat;
    beats.push({ scene, start, end, k, events, params, last: i === promo.beats.length - 1 });
    for (const [event, sound, volume] of template.sfx) {
      if (events[event] !== undefined && events[event] < end - 0.05) sfx.push({ at: events[event], sound, volume });
    }
  });
  return { beats, sfx };
}

/** Merge spoken spellings back into display text, e.g. "sleek dot studio" → "sleek.studio". */
export function applyCaptionReplacements(words, replacements = []) {
  const norm = (t) => t.toLowerCase().replace(/[^a-z0-9']/g, "");
  let out = [...words];
  for (const { say, show } of replacements) {
    const target = say.toLowerCase().split(/\s+/);
    const merged = [];
    for (let i = 0; i < out.length; i++) {
      const window = out.slice(i, i + target.length);
      if (window.length === target.length && window.every((w, j) => norm(w.text) === target[j])) {
        const last = window[window.length - 1];
        const trailing = last.text.trim().match(/[^a-z0-9']+$/i)?.[0] ?? "";
        merged.push({ ...window[0], text: ` ${show}${trailing}`, endMs: last.endMs, timestampMs: Math.round((window[0].startMs + last.endMs) / 2) });
        i += target.length - 1;
      } else merged.push(out[i]);
    }
    out = merged;
  }
  return out;
}
