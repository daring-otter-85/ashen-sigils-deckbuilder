// Seeded randomness for Ashen Sigils.
// Every run is built from one seed string, so a climb can be replayed
// exactly: map layout, card rewards, shop stock and enemy intents all
// draw from the same stream.

/** Hash a seed string into a 32-bit integer (xmur3-style finaliser). */
export function hashSeed(text) {
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

/** A small fast PRNG (mulberry32) wrapped with game-friendly helpers. */
export class Rng {
  constructor(seedText) {
    this.state = hashSeed(String(seedText)) || 1;
    this.seedText = String(seedText);
  }

  /** Next float in [0, 1). */
  next() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Integer in [min, max], both ends included. */
  int(min, max) {
    return min + Math.floor(this.next() * (max - min + 1));
  }

  /** True with probability p. */
  chance(p) {
    return this.next() < p;
  }

  /** One element of a non-empty array. */
  pick(list) {
    return list[Math.floor(this.next() * list.length)];
  }

  /** Weighted pick: entries are [value, weight] pairs. */
  weighted(pairs) {
    const usable = pairs.filter(([, w]) => w > 0);
    if (usable.length === 0) return pairs[0][0];
    pairs = usable;
    let total = 0;
    for (const [, w] of pairs) total += w;
    let roll = this.next() * total;
    for (const [value, w] of pairs) {
      roll -= w;
      if (roll <= 0) return value;
    }
    return pairs[pairs.length - 1][0];
  }

  /** In-place Fisher-Yates shuffle; returns the same array. */
  shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  /** A shuffled copy, leaving the input untouched. */
  shuffled(list) {
    return this.shuffle([...list]);
  }

  /** n distinct elements sampled without replacement. */
  sample(list, n) {
    return this.shuffled(list).slice(0, Math.min(n, list.length));
  }
}

/** A short pronounceable seed for a fresh run, e.g. "EMBER-417". */
export function randomSeedText() {
  const words = ['EMBER', 'ASHEN', 'CINDER', 'SIGIL', 'PYRE', 'SOOT', 'FLINT', 'SMOKE'];
  const word = words[Math.floor(Math.random() * words.length)];
  return `${word}-${Math.floor(100 + Math.random() * 900)}`;
}
