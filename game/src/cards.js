// Card, relic and potion definitions for Ashen Sigils.
//
// Cards are pure data. The combat engine reads these fields:
//   dmg / hits     damage per hit and how many hits
//   block          block gained        draw     cards drawn
//   energy         energy gained       heal     HP restored
//   vuln / weak    stacks applied to the target (or all enemies)
//   burn           Burn stacks (damage at the start of the enemy turn)
//   str / dex      Strength / Dexterity gained for the combat
//   thorns         reflect damage when hit, this combat
//   regen          HP regained each turn, this combat
//   selfDmg        HP you lose          exhaust  card leaves the combat
//   retain         card stays in hand at end of turn
//   power          stays in play as a passive (see `power` kind below)
// `up` holds the upgraded values a rest site or event can grant.

export const CARDS = [
  // ---- Starter deck -------------------------------------------------------
  { id: 'ember-jab', name: 'Ember Jab', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy',
    dmg: 6, text: 'Deal 6 damage.', up: { dmg: 9, text: 'Deal 9 damage.' } },
  { id: 'ash-ward', name: 'Ash Ward', cost: 1, type: 'skill', rarity: 'starter', target: 'none',
    block: 6, text: 'Gain 6 Block.', up: { block: 9, text: 'Gain 9 Block.' } },
  { id: 'kindling', name: 'Kindling', cost: 0, type: 'skill', rarity: 'starter', target: 'none',
    draw: 2, exhaust: true, text: 'Draw 2 cards. Exhaust.',
    up: { draw: 3, text: 'Draw 3 cards. Exhaust.' } },

  // ---- Common attacks -----------------------------------------------------
  { id: 'cinder-slash', name: 'Cinder Slash', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    dmg: 9, text: 'Deal 9 damage.', up: { dmg: 12, text: 'Deal 12 damage.' } },
  { id: 'twin-sparks', name: 'Twin Sparks', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    dmg: 4, hits: 2, text: 'Deal 4 damage twice.', up: { dmg: 6, text: 'Deal 6 damage twice.' } },
  { id: 'soot-lash', name: 'Soot Lash', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    dmg: 5, weak: 1, text: 'Deal 5 damage. Apply 1 Weak.',
    up: { dmg: 7, weak: 2, text: 'Deal 7 damage. Apply 2 Weak.' } },
  { id: 'brand', name: 'Brand', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    dmg: 4, vuln: 2, text: 'Deal 4 damage. Apply 2 Vulnerable.',
    up: { dmg: 6, vuln: 3, text: 'Deal 6 damage. Apply 3 Vulnerable.' } },
  { id: 'sweeping-flame', name: 'Sweeping Flame', cost: 1, type: 'attack', rarity: 'common', target: 'all',
    dmg: 5, text: 'Deal 5 damage to ALL enemies.', up: { dmg: 8, text: 'Deal 8 damage to ALL enemies.' } },
  { id: 'stoke', name: 'Stoke', cost: 0, type: 'attack', rarity: 'common', target: 'enemy',
    dmg: 3, burn: 2, text: 'Deal 3 damage. Apply 2 Burn.',
    up: { dmg: 5, burn: 3, text: 'Deal 5 damage. Apply 3 Burn.' } },
  { id: 'reckless-blow', name: 'Reckless Blow', cost: 2, type: 'attack', rarity: 'common', target: 'enemy',
    dmg: 16, text: 'Deal 16 damage.', up: { dmg: 21, text: 'Deal 21 damage.' } },

  // ---- Common skills ------------------------------------------------------
  { id: 'iron-ashes', name: 'Iron Ashes', cost: 1, type: 'skill', rarity: 'common', target: 'none',
    block: 9, text: 'Gain 9 Block.', up: { block: 13, text: 'Gain 13 Block.' } },
  { id: 'sidestep', name: 'Sidestep', cost: 1, type: 'skill', rarity: 'common', target: 'none',
    block: 6, draw: 1, text: 'Gain 6 Block. Draw 1 card.',
    up: { block: 9, draw: 1, text: 'Gain 9 Block. Draw 1 card.' } },
  { id: 'deep-breath', name: 'Deep Breath', cost: 1, type: 'skill', rarity: 'common', target: 'none',
    draw: 3, text: 'Draw 3 cards.', up: { cost: 0, draw: 3, text: 'Draw 3 cards.' } },
  { id: 'second-wind', name: 'Second Wind', cost: 1, type: 'skill', rarity: 'common', target: 'none',
    heal: 5, exhaust: true, text: 'Heal 5 HP. Exhaust.',
    up: { heal: 9, text: 'Heal 9 HP. Exhaust.' } },
  { id: 'smoke-veil', name: 'Smoke Veil', cost: 1, type: 'skill', rarity: 'common', target: 'all',
    weak: 1, block: 4, text: 'Gain 4 Block. Apply 1 Weak to ALL enemies.',
    up: { weak: 2, block: 6, text: 'Gain 6 Block. Apply 2 Weak to ALL enemies.' } },
  { id: 'flare-up', name: 'Flare Up', cost: 0, type: 'skill', rarity: 'common', target: 'none',
    energy: 1, exhaust: true, text: 'Gain 1 Energy. Exhaust.',
    up: { energy: 2, text: 'Gain 2 Energy. Exhaust.' } },

  // ---- Uncommon -----------------------------------------------------------
  { id: 'pyre-blade', name: 'Pyre Blade', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy',
    dmg: 11, burn: 3, text: 'Deal 11 damage. Apply 3 Burn.',
    up: { dmg: 14, burn: 5, text: 'Deal 14 damage. Apply 5 Burn.' } },
  { id: 'flurry-of-coals', name: 'Flurry of Coals', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy',
    dmg: 3, hits: 3, text: 'Deal 3 damage 3 times.', up: { dmg: 4, text: 'Deal 4 damage 3 times.' } },
  { id: 'executioner', name: 'Executioner', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy',
    dmg: 10, bonusVsVuln: 8, text: 'Deal 10 damage. +8 if the target is Vulnerable.',
    up: { dmg: 13, bonusVsVuln: 11, text: 'Deal 13 damage. +11 if the target is Vulnerable.' } },
  { id: 'blood-price', name: 'Blood Price', cost: 0, type: 'attack', rarity: 'uncommon', target: 'enemy',
    dmg: 12, selfDmg: 3, text: 'Lose 3 HP. Deal 12 damage.',
    up: { dmg: 17, selfDmg: 3, text: 'Lose 3 HP. Deal 17 damage.' } },
  { id: 'wall-of-embers', name: 'Wall of Embers', cost: 2, type: 'skill', rarity: 'uncommon', target: 'none',
    block: 14, thorns: 2, text: 'Gain 14 Block and 2 Thorns.',
    up: { block: 18, thorns: 3, text: 'Gain 18 Block and 3 Thorns.' } },
  { id: 'battle-trance', name: 'Battle Trance', cost: 0, type: 'skill', rarity: 'uncommon', target: 'none',
    draw: 2, energy: 1, exhaust: true, text: 'Draw 2 cards. Gain 1 Energy. Exhaust.',
    up: { draw: 3, energy: 1, text: 'Draw 3 cards. Gain 1 Energy. Exhaust.' } },
  { id: 'sigil-of-might', name: 'Sigil of Might', cost: 1, type: 'power', rarity: 'uncommon', target: 'none',
    str: 2, text: 'Gain 2 Strength.', up: { str: 3, text: 'Gain 3 Strength.' } },
  { id: 'sigil-of-grace', name: 'Sigil of Grace', cost: 1, type: 'power', rarity: 'uncommon', target: 'none',
    dex: 2, text: 'Gain 2 Dexterity.', up: { dex: 3, text: 'Gain 3 Dexterity.' } },
  { id: 'smolder', name: 'Smolder', cost: 1, type: 'power', rarity: 'uncommon', target: 'none',
    power: 'smolder', text: 'At the start of your turn, apply 2 Burn to ALL enemies.',
    up: { powerAmt: 3, text: 'At the start of your turn, apply 3 Burn to ALL enemies.' } },
  { id: 'ashen-aegis', name: 'Ashen Aegis', cost: 1, type: 'power', rarity: 'uncommon', target: 'none',
    power: 'aegis', text: 'At the start of your turn, gain 4 Block.',
    up: { powerAmt: 6, text: 'At the start of your turn, gain 6 Block.' } },
  { id: 'cauterize', name: 'Cauterize', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy',
    burn: 6, text: 'Apply 6 Burn.', up: { burn: 9, text: 'Apply 9 Burn.' } },
  { id: 'patient-ward', name: 'Patient Ward', cost: 1, type: 'skill', rarity: 'uncommon', target: 'none',
    block: 9, retain: true, text: 'Gain 9 Block. Retain.',
    up: { block: 13, text: 'Gain 13 Block. Retain.' } },
  { id: 'expose', name: 'Expose', cost: 0, type: 'skill', rarity: 'uncommon', target: 'enemy',
    vuln: 2, draw: 1, text: 'Apply 2 Vulnerable. Draw 1 card.',
    up: { vuln: 3, draw: 1, text: 'Apply 3 Vulnerable. Draw 1 card.' } },
  { id: 'falling-cinder', name: 'Falling Cinder', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy',
    dmg: 7, draw: 1, text: 'Deal 7 damage. Draw 1 card.',
    up: { dmg: 10, draw: 1, text: 'Deal 10 damage. Draw 1 card.' } },

  // ---- Rare ---------------------------------------------------------------
  { id: 'cataclysm', name: 'Cataclysm', cost: 3, type: 'attack', rarity: 'rare', target: 'all',
    dmg: 18, burn: 2, text: 'Deal 18 damage and apply 2 Burn to ALL enemies.',
    up: { dmg: 24, burn: 3, text: 'Deal 24 damage and apply 3 Burn to ALL enemies.' } },
  { id: 'sigil-storm', name: 'Sigil Storm', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy',
    dmg: 5, hits: 4, text: 'Deal 5 damage 4 times.', up: { dmg: 7, text: 'Deal 7 damage 4 times.' } },
  { id: 'phoenix-heart', name: 'Phoenix Heart', cost: 2, type: 'power', rarity: 'rare', target: 'none',
    regen: 3, text: 'Gain 3 Regen.', up: { regen: 5, text: 'Gain 5 Regen.' } },
  { id: 'heart-of-the-pyre', name: 'Heart of the Pyre', cost: 2, type: 'power', rarity: 'rare', target: 'none',
    power: 'pyre', text: 'At the start of your turn, gain 1 Energy and draw 1 card.',
    up: { cost: 1, text: 'At the start of your turn, gain 1 Energy and draw 1 card.' } },
  { id: 'immolate', name: 'Immolate', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy',
    dmg: 24, selfDmg: 4, exhaust: true, text: 'Lose 4 HP. Deal 24 damage. Exhaust.',
    up: { dmg: 32, selfDmg: 4, text: 'Lose 4 HP. Deal 32 damage. Exhaust.' } },
  { id: 'unbroken', name: 'Unbroken', cost: 2, type: 'skill', rarity: 'rare', target: 'none',
    block: 20, draw: 2, text: 'Gain 20 Block. Draw 2 cards.',
    up: { block: 26, draw: 2, text: 'Gain 26 Block. Draw 2 cards.' } },
  { id: 'grand-sigil', name: 'Grand Sigil', cost: 3, type: 'power', rarity: 'rare', target: 'none',
    str: 3, dex: 3, text: 'Gain 3 Strength and 3 Dexterity.',
    up: { str: 4, dex: 4, text: 'Gain 4 Strength and 4 Dexterity.' } },
  { id: 'ember-dance', name: 'Ember Dance', cost: 1, type: 'skill', rarity: 'rare', target: 'none',
    draw: 2, energy: 1, text: 'Draw 2 cards. Gain 1 Energy.',
    up: { draw: 3, energy: 1, text: 'Draw 3 cards. Gain 1 Energy.' } },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

/** Cards that can be drafted, bought or found (everything but starters). */
export const DRAFTABLE = CARDS.filter((c) => c.rarity !== 'starter');

/** The 10-card deck every climb begins with. */
export const STARTER_DECK = [
  'ember-jab', 'ember-jab', 'ember-jab', 'ember-jab', 'ember-jab',
  'ash-ward', 'ash-ward', 'ash-ward', 'ash-ward', 'kindling',
];

/** Resolve a deck entry {id, up} into displayable, playable values. */
export function cardView(entry) {
  const base = CARD_BY_ID[entry.id];
  if (!entry.up) return { ...base, upgraded: false };
  return { ...base, ...base.up, upgraded: true, name: `${base.name}+` };
}

/** Gold price of a card in a shop, by rarity. */
export function cardPrice(card) {
  return { common: 48, uncommon: 78, rare: 150 }[card.rarity] ?? 50;
}

// ---------------------------------------------------------------------------
// Relics: passive treasures, one copy each, shown in the HUD with tooltips.
// Hooks are read by the engine at the named moment.
// ---------------------------------------------------------------------------
export const RELICS = [
  { id: 'ember-core', name: 'Ember Core', icon: 'core', text: 'Start each combat with 1 extra Energy on turn 1.' },
  { id: 'iron-locket', name: 'Iron Locket', icon: 'locket', text: 'Start each combat with 8 Block.' },
  { id: 'whetstone', name: 'Whetstone', icon: 'stone', text: 'Start each combat with 1 Strength.' },
  { id: 'swift-boots', name: 'Swift Boots', icon: 'boots', text: 'Draw 1 extra card on turn 1 of each combat.' },
  { id: 'blood-vial', name: 'Blood Vial', icon: 'vial', text: 'Heal 3 HP after each combat.' },
  { id: 'golden-ash', name: 'Golden Ash', icon: 'ash', text: 'Gain 25% more gold from battles.' },
  { id: 'thorn-crown', name: 'Thorn Crown', icon: 'crown', text: 'Start each combat with 3 Thorns.' },
  { id: 'phoenix-feather', name: 'Phoenix Feather', icon: 'feather', text: 'The first time you would die, revive at 30% HP instead.' },
  { id: 'merchant-seal', name: 'Merchant Seal', icon: 'seal', text: 'Shop prices are 20% lower.' },
  { id: 'kindled-heart', name: 'Kindled Heart', icon: 'heart', text: 'Gain 12 Max HP. Heal 12 HP now.' },
  { id: 'war-drum', name: 'War Drum', icon: 'drum', text: 'Every 3rd attack you play deals 6 extra damage.' },
  { id: 'glass-sigil', name: 'Glass Sigil', icon: 'glass', text: 'Start each combat with 2 Vulnerable on ALL enemies.' },
  { id: 'deep-pockets', name: 'Deep Pockets', icon: 'pocket', text: 'You can carry 1 extra potion.' },
  { id: 'restful-ember', name: 'Restful Ember', icon: 'ember', text: 'Rest sites heal 15 extra HP.' },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

// ---------------------------------------------------------------------------
// Potions: one-use draughts, usable any time during your turn.
// ---------------------------------------------------------------------------
export const POTIONS = [
  { id: 'fire-draught', name: 'Fire Draught', icon: 'flask-red', target: 'enemy',
    text: 'Deal 20 damage to an enemy.' },
  { id: 'ward-draught', name: 'Ward Draught', icon: 'flask-blue', target: 'none',
    text: 'Gain 14 Block.' },
  { id: 'swift-draught', name: 'Swift Draught', icon: 'flask-green', target: 'none',
    text: 'Draw 3 cards.' },
  { id: 'might-draught', name: 'Might Draught', icon: 'flask-orange', target: 'none',
    text: 'Gain 2 Strength for this combat.' },
  { id: 'ember-draught', name: 'Ember Draught', icon: 'flask-gold', target: 'none',
    text: 'Gain 2 Energy.' },
  { id: 'life-draught', name: 'Life Draught', icon: 'flask-pink', target: 'none',
    text: 'Heal 14 HP.' },
];

export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));
