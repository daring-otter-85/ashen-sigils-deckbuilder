// Enemy definitions for Ashen Sigils: who haunts each act of the tower,
// how hard they hit, and the moves their intent icon can promise.
//
// A move is one of:
//   { kind: 'attack', dmg, hits }   strike the binder
//   { kind: 'block', amt }          gain block
//   { kind: 'buff', str }           gain strength
//   { kind: 'hex', weak, vuln }     weaken the binder
//   { kind: 'mend', amt }           heal itself
// `w` is the weight when the enemy chooses its next intent; `minTurn`
// keeps a move out of the opening turns, `once` fires a single time.

export const ENEMIES = {
  // ---- Act I: The Ashen Stair ---------------------------------------------
  'soot-imp': {
    name: 'Soot Imp', art: 'imp', hp: [20, 26], act: 1,
    moves: [
      { kind: 'attack', dmg: 5, w: 3 },
      { kind: 'attack', dmg: 3, hits: 2, w: 2 },
      { kind: 'hex', weak: 1, w: 1, minTurn: 2 },
    ],
  },
  'cinder-hound': {
    name: 'Cinder Hound', art: 'hound', hp: [26, 33], act: 1,
    moves: [
      { kind: 'attack', dmg: 7, w: 3 },
      { kind: 'buff', str: 2, w: 1, minTurn: 2 },
      { kind: 'attack', dmg: 4, hits: 2, w: 2 },
    ],
  },
  'ash-acolyte': {
    name: 'Ash Acolyte', art: 'acolyte', hp: [22, 29], act: 1,
    moves: [
      { kind: 'attack', dmg: 6, w: 2 },
      { kind: 'block', amt: 8, w: 2 },
      { kind: 'hex', vuln: 1, w: 2, minTurn: 1 },
    ],
  },
  'slag-brute': {
    name: 'Slag Brute', art: 'brute', hp: [38, 47], act: 1,
    moves: [
      { kind: 'attack', dmg: 10, w: 3 },
      { kind: 'block', amt: 11, w: 1 },
      { kind: 'attack', dmg: 6, hits: 2, w: 1, minTurn: 2 },
    ],
  },

  // ---- Act II: The Ember Galleries ----------------------------------------
  'pyre-wraith': {
    name: 'Pyre Wraith', art: 'wraith', hp: [34, 43], act: 2,
    moves: [
      { kind: 'attack', dmg: 9, w: 3 },
      { kind: 'hex', weak: 2, w: 2, minTurn: 1 },
      { kind: 'attack', dmg: 5, hits: 3, w: 2, minTurn: 2 },
    ],
  },
  'kiln-golem': {
    name: 'Kiln Golem', art: 'golem', hp: [54, 66], act: 2,
    moves: [
      { kind: 'attack', dmg: 12, w: 3 },
      { kind: 'block', amt: 14, w: 2 },
      { kind: 'buff', str: 2, w: 1, minTurn: 3 },
    ],
  },
  'spark-dancer': {
    name: 'Spark Dancer', art: 'dancer', hp: [31, 38], act: 2,
    moves: [
      { kind: 'attack', dmg: 4, hits: 3, w: 3 },
      { kind: 'attack', dmg: 11, w: 2 },
      { kind: 'hex', vuln: 2, w: 1, minTurn: 2 },
    ],
  },
  'ember-priest': {
    name: 'Ember Priest', art: 'priest', hp: [38, 47], act: 2,
    moves: [
      { kind: 'attack', dmg: 8, w: 2 },
      { kind: 'mend', amt: 11, w: 2, minTurn: 2 },
      { kind: 'buff', str: 3, w: 1, minTurn: 2 },
      { kind: 'hex', weak: 1, vuln: 1, w: 2 },
    ],
  },

  // ---- Act III: The Crown of Cinders --------------------------------------
  'cinder-knight': {
    name: 'Cinder Knight', art: 'knight', hp: [58, 72], act: 3,
    moves: [
      { kind: 'attack', dmg: 13, w: 3 },
      { kind: 'block', amt: 16, w: 2 },
      { kind: 'attack', dmg: 7, hits: 2, w: 2 },
      { kind: 'buff', str: 2, w: 1, minTurn: 3 },
    ],
  },
  'ash-seraph': {
    name: 'Ash Seraph', art: 'seraph', hp: [50, 62], act: 3,
    moves: [
      { kind: 'attack', dmg: 6, hits: 3, w: 3 },
      { kind: 'hex', weak: 2, vuln: 1, w: 2, minTurn: 1 },
      { kind: 'mend', amt: 14, w: 1, minTurn: 3 },
    ],
  },
  'magma-titan': {
    name: 'Magma Titan', art: 'titan', hp: [80, 96], act: 3,
    moves: [
      { kind: 'attack', dmg: 16, w: 3 },
      { kind: 'attack', dmg: 9, hits: 2, w: 2 },
      { kind: 'block', amt: 18, w: 1 },
    ],
  },
  'sigil-thief': {
    name: 'Sigil Thief', art: 'thief', hp: [45, 55], act: 3,
    moves: [
      { kind: 'attack', dmg: 5, hits: 4, w: 2, minTurn: 2 },
      { kind: 'attack', dmg: 12, w: 3 },
      { kind: 'hex', weak: 2, w: 2 },
    ],
  },

  // ---- Elites --------------------------------------------------------------
  'furnace-warden': {
    name: 'Furnace Warden', art: 'warden', hp: [82, 94], act: 1, elite: true,
    moves: [
      { kind: 'attack', dmg: 12, w: 3 },
      { kind: 'block', amt: 16, w: 2 },
      { kind: 'buff', str: 2, w: 2, minTurn: 2 },
      { kind: 'attack', dmg: 7, hits: 2, w: 2 },
    ],
  },
  'twin-flames': {
    name: 'Twin Flames', art: 'twins', hp: [62, 72], act: 2, elite: true,
    moves: [
      { kind: 'attack', dmg: 5, hits: 3, w: 3 },
      { kind: 'hex', vuln: 2, w: 2, minTurn: 1 },
      { kind: 'attack', dmg: 15, w: 2, minTurn: 2 },
    ],
  },
  'obsidian-judge': {
    name: 'Obsidian Judge', art: 'judge', hp: [110, 126], act: 3, elite: true,
    moves: [
      { kind: 'attack', dmg: 15, w: 3 },
      { kind: 'hex', weak: 2, vuln: 2, w: 2, minTurn: 1 },
      { kind: 'block', amt: 22, w: 2 },
      { kind: 'buff', str: 3, w: 1, minTurn: 3 },
    ],
  },

  // ---- The boss ------------------------------------------------------------
  'the-first-sigil': {
    name: 'The First Sigil', art: 'boss', hp: [200, 200], act: 3, boss: true,
    moves: [
      { kind: 'attack', dmg: 15, w: 3 },
      { kind: 'attack', dmg: 7, hits: 3, w: 2 },
      { kind: 'hex', weak: 2, vuln: 2, w: 2, minTurn: 1 },
      { kind: 'block', amt: 24, w: 2 },
      { kind: 'buff', str: 2, w: 2, minTurn: 2 },
    ],
  },
};

/** Enemy ids that can appear in ordinary battles of an act. */
export function actPool(act) {
  return Object.keys(ENEMIES).filter((id) => ENEMIES[id].act === act && !ENEMIES[id].elite && !ENEMIES[id].boss);
}

/** The elite guarding an act. */
export function actElite(act) {
  return Object.keys(ENEMIES).find((id) => ENEMIES[id].act === act && ENEMIES[id].elite);
}

/**
 * Pick a battle group for a floor. Early floors are single foes; later
 * floors pair them up. Returns a list of enemy ids.
 */
export function rollEncounter(rng, act, floorInAct) {
  const pool = actPool(act);
  if (floorInAct <= 2) return [rng.pick(pool.slice(0, 3))];
  const roll = rng.next();
  const pairChance = act === 1 ? 0.3 : 0.42;
  if (roll < 1 - pairChance - 0.08) return [rng.pick(pool)];
  if (roll < 0.92) return [rng.pick(pool), rng.pick(pool.slice(0, 3))];
  return [rng.pick(pool), rng.pick(pool.slice(0, 2)), rng.pick(pool.slice(0, 2))];
}

/** Human-readable intent, e.g. "14", "5×3", "Block 12", "Hex". */
export function intentLabel(move, strength = 0) {
  switch (move.kind) {
    case 'attack': {
      const per = move.dmg + strength;
      return move.hits > 1 ? `${per}×${move.hits}` : `${per}`;
    }
    case 'block': return `Block ${move.amt}`;
    case 'buff': return `+${move.str} Str`;
    case 'mend': return `Heal ${move.amt}`;
    case 'hex': {
      const parts = [];
      if (move.weak) parts.push(`${move.weak} Weak`);
      if (move.vuln) parts.push(`${move.vuln} Vuln`);
      return parts.join(' · ') || 'Hex';
    }
    default: return '?';
  }
}

/** Short verb for the combat log when a move lands. */
export function moveVerb(move) {
  return {
    attack: 'strikes',
    block: 'raises a ward',
    buff: 'stokes its fury',
    mend: 'knits its wounds',
    hex: 'weaves a hex',
  }[move.kind] ?? 'acts';
}
