// Run state and tower-map generation for Ashen Sigils.
//
// A run climbs 15 floors in three acts. Each floor is a row of rooms;
// edges link a room to the rooms it can reach on the floor above, so
// every climb is a route-planning choice: safe rests, greedy elites,
// shops when the purse is full.

import { Rng } from './rng.js';
import { STARTER_DECK } from './cards.js';

export const FLOORS = 15;
export const ACT_NAMES = ['The Ashen Stair', 'The Ember Galleries', 'The Crown of Cinders'];

export function actOfFloor(floor) {
  return Math.min(3, Math.floor((floor - 1) / 5) + 1);
}

/** Room kinds and how the map legend names them. */
export const NODE_TYPES = {
  battle: { label: 'Battle', glyph: 'sword' },
  elite: { label: 'Elite', glyph: 'skull' },
  rest: { label: 'Rest', glyph: 'flame' },
  shop: { label: 'Shop', glyph: 'coin' },
  event: { label: 'Mystery', glyph: 'question' },
  treasure: { label: 'Treasure', glyph: 'chest' },
  boss: { label: 'The First Sigil', glyph: 'sigil' },
};

/**
 * Generate the branching tower. Rows are floors 1..15; the last row is
 * the boss alone. Node x positions spread across [0,1] with jitter so
 * the drawn map feels hand-placed rather than gridded.
 */
export function generateMap(rng) {
  const rows = [];
  for (let row = 0; row < FLOORS; row++) {
    const floor = row + 1;
    const width = floor === FLOORS ? 1 : rng.int(3, 4);
    const nodes = [];
    for (let col = 0; col < width; col++) {
      const spread = width === 1 ? 0.5 : 0.15 + (0.7 * col) / (width - 1);
      nodes.push({
        id: `${row}-${col}`,
        row,
        col,
        floor,
        x: Math.min(0.94, Math.max(0.06, spread + (rng.next() - 0.5) * 0.045)),
        type: 'battle',
        edges: [],
        visited: false,
      });
    }
    rows.push(nodes);
  }

  // Link each room upward to the nearest rooms on the next floor, then
  // guarantee every room above has at least one way in.
  for (let row = 0; row < FLOORS - 1; row++) {
    const here = rows[row];
    const above = rows[row + 1];
    for (const node of here) {
      const sorted = [...above].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.edges.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.edges.push(sorted[1].id);
      node.edges = [...new Set(node.edges)];
    }
    for (const target of above) {
      const linked = here.some((n) => n.edges.includes(target.id));
      if (!linked) {
        const nearest = [...here].sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.edges.push(target.id);
      }
    }
  }

  assignNodeTypes(rng, rows);
  return rows;
}

/** Scatter room kinds with pacing rules a fair tower needs. */
function assignNodeTypes(rng, rows) {
  for (const nodes of rows) {
    for (const node of nodes) {
      const { floor } = node;
      if (floor === FLOORS) { node.type = 'boss'; continue; }
      if (floor === 1) { node.type = 'battle'; continue; }
      if (floor === FLOORS - 1) { node.type = rng.chance(0.6) ? 'rest' : 'shop'; continue; }
      node.type = rng.weighted([
        ['battle', 46],
        ['event', 16],
        ['elite', floor >= 3 ? 13 : 0],
        ['rest', 11],
        ['shop', 9],
        ['treasure', floor >= 4 ? 5 : 0],
      ]);
    }
  }
  // No two rests or shops stacked directly on one route feels broken;
  // soften by turning a stacked rest into a battle half the time.
  const byId = new Map(rows.flat().map((n) => [n.id, n]));
  for (const nodes of rows) {
    for (const node of nodes) {
      if (node.type !== 'rest' && node.type !== 'shop') continue;
      for (const id of node.edges) {
        const above = byId.get(id);
        if (above && above.type === node.type && rng.chance(0.6)) above.type = 'battle';
      }
    }
  }
  // Guarantee each act offers at least one rest and one shop somewhere,
  // and that acts II and III each hold an elite worth hunting.
  for (let act = 1; act <= 3; act++) {
    const inAct = rows.flat().filter((n) => actOfFloor(n.floor) === act && n.floor > 1 && n.floor < FLOORS);
    const neededTypes = act === 1 ? ['rest', 'shop'] : ['rest', 'shop', 'elite'];
    for (const needed of neededTypes) {
      if (!inAct.some((n) => n.type === needed)) {
        const candidate = rng.pick(inAct.filter((n) => n.type === 'battle' || n.type === 'event'));
        if (candidate) candidate.type = needed;
      }
    }
  }
}

/** A fresh run: full HP, starter deck, empty pockets, a new tower. */
export function newRun(seedText) {
  const rng = new Rng(seedText);
  return {
    seedText,
    rng,
    screen: 'map',
    floor: 0,
    currentNodeId: null,
    map: generateMap(rng),
    hp: 80,
    maxHp: 80,
    gold: 99,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [],
    potions: [],
    potionSlots: 2,
    kills: 0,
    elitesSlain: 0,
    cardsDrafted: 0,
    goldEarned: 0,
    phoenixUsed: false,
    removeCost: 75,
    over: null,
  };
}

/** Look a node up by id. */
export function nodeById(run, id) {
  for (const row of run.map) {
    const found = row.find((n) => n.id === id);
    if (found) return found;
  }
  return null;
}

/**
 * Rooms the binder may step to next: any first-floor room at the start,
 * otherwise the current room's upward edges.
 */
export function reachableNodes(run) {
  if (!run.currentNodeId) return run.map[0];
  const current = nodeById(run, run.currentNodeId);
  return current.edges.map((id) => nodeById(run, id)).filter(Boolean);
}

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

/** Relics the run does not own yet, for rewards and shops. */
export function unownedRelics(run, allRelics) {
  return allRelics.filter((r) => !run.relics.includes(r.id));
}

// ---------------------------------------------------------------------------
// Mystery-room events. Each choice is resolved by the main module; the
// `fx` tag says what happens so the text here stays pure flavour + terms.
// ---------------------------------------------------------------------------
export const EVENTS = [
  {
    id: 'wailing-font',
    title: 'The Wailing Font',
    body: 'A basin of black water whispers your name in a voice you almost know. Something glints at the bottom.',
    choices: [
      { label: 'Drink deep', detail: 'Heal 18 HP', fx: 'heal18' },
      { label: 'Reach for the glint', detail: 'Lose 7 HP, gain a relic', fx: 'relicForHp' },
      { label: 'Walk away', detail: 'Nothing happens', fx: 'nothing' },
    ],
  },
  {
    id: 'charred-shrine',
    title: 'Charred Shrine',
    body: 'Offerings of ash and coin smoulder before a faceless saint. The air hums with old bargains.',
    choices: [
      { label: 'Offer 50 gold', detail: 'Upgrade a random card', fx: 'upgradeForGold' },
      { label: 'Pray', detail: 'Gain 8 Max HP', fx: 'maxHp8' },
      { label: 'Take the offerings', detail: 'Gain 90 gold, take 6 damage', fx: 'stealGold' },
    ],
  },
  {
    id: 'forgotten-forge',
    title: 'The Forgotten Forge',
    body: 'The bellows still breathe. A half-finished sigil waits on the anvil, warm to the touch.',
    choices: [
      { label: 'Finish the sigil', detail: 'Add a random rare card to your deck', fx: 'rareCard' },
      { label: 'Melt a card down', detail: 'Remove a card from your deck', fx: 'removeCard' },
      { label: 'Rest by the coals', detail: 'Heal 12 HP', fx: 'heal12' },
    ],
  },
  {
    id: 'mirror-of-soot',
    title: 'Mirror of Soot',
    body: 'Your reflection is a half-second slow, and smiling. It holds out a card you do not own.',
    choices: [
      { label: 'Take its card', detail: 'Duplicate a random card in your deck', fx: 'duplicateCard' },
      { label: 'Shatter the mirror', detail: 'Gain 60 gold', fx: 'gold60' },
      { label: 'Turn away', detail: 'Nothing happens', fx: 'nothing' },
    ],
  },
  {
    id: 'ember-merchant-ghost',
    title: 'A Merchant, Mostly',
    body: '"Fine wares," says the translucent shopkeeper, "priced for the living."',
    choices: [
      { label: 'Buy a draught', detail: 'Pay 35 gold, gain a random potion', fx: 'potionForGold' },
      { label: 'Trade blood for gold', detail: 'Lose 8 HP, gain 110 gold', fx: 'bloodForGold' },
      { label: 'Decline politely', detail: 'Nothing happens', fx: 'nothing' },
    ],
  },
  {
    id: 'stairwell-choir',
    title: 'The Stairwell Choir',
    body: 'Voices harmonise from a landing that should not exist. The song is almost a lesson.',
    choices: [
      { label: 'Listen and learn', detail: 'Upgrade a card of your choice', fx: 'upgradeChoice' },
      { label: 'Sing along', detail: 'Heal 10 HP and gain 40 gold', fx: 'songReward' },
      { label: 'Hurry past', detail: 'Nothing happens', fx: 'nothing' },
    ],
  },
];
