// Turn-based combat engine for Ashen Sigils.
//
// The engine is UI-agnostic: every action returns a list of events
// ({ kind, ... }) that the renderer turns into floating numbers, shakes,
// sounds and log lines. Rules in brief:
//   - 3 Energy and 5 cards a turn; unplayed cards are discarded
//     (unless they Retain), the discard pile reshuffles when needed.
//   - Block absorbs damage and fades at the start of your turn.
//   - Weak: deal 25% less. Vulnerable: take 50% more. Burn: damage at
//     the start of the enemy turn, then one stack fades.
//   - Enemy intents are chosen ahead and shown, so every turn is a plan.

import { cardView } from './cards.js';
import { ENEMIES } from './enemies.js';
import { hasRelic } from './state.js';

let uidCounter = 1;
const nextUid = () => uidCounter++;

/** Build a combat against the given enemy ids on the given floor. */
export function startCombat(run, enemyIds, kind) {
  const enemies = enemyIds.map((id) => {
    const def = ENEMIES[id];
    const hp = run.rng.int(def.hp[0], def.hp[1]);
    return {
      uid: nextUid(), id, name: def.name, art: def.art,
      hp, maxHp: hp, block: 0, str: 0, weak: 0, vuln: 0, burn: 0,
      intent: null, lastMoveKind: null, phaseShifted: false, alive: true,
    };
  });
  const combat = {
    kind, // 'battle' | 'elite' | 'boss'
    turn: 0,
    enemies,
    drawPile: run.rng.shuffled(run.deck.map((e) => ({ ...e, uid: nextUid() }))),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    energy: 0,
    maxEnergy: 3,
    block: 0,
    str: 0, dex: 0, thorns: 0, regen: 0,
    weak: 0, vuln: 0,
    powers: [],
    attacksPlayed: 0,
    over: null, // 'won' | 'lost'
    log: [],
  };
  const events = [];
  if (hasRelic(run, 'iron-locket')) combat.block += 8;
  if (hasRelic(run, 'whetstone')) combat.str += 1;
  if (hasRelic(run, 'thorn-crown')) combat.thorns += 3;
  if (hasRelic(run, 'glass-sigil')) for (const e of enemies) e.vuln += 2;
  for (const e of enemies) chooseIntent(run, combat, e);
  beginPlayerTurn(run, combat, events, true);
  logLine(combat, kind === 'boss'
    ? 'The First Sigil unfolds above the crown of the tower.'
    : `${enemies.map((e) => e.name).join(' and ')} bar${enemies.length > 1 ? '' : 's'} the way.`);
  return { combat, events };
}

export function logLine(combat, text) {
  combat.log.push(text);
  if (combat.log.length > 40) combat.log.shift();
}

/** Start-of-turn upkeep: block fades, powers tick, energy and hand refill. */
export function beginPlayerTurn(run, combat, events, first = false) {
  combat.turn += 1;
  if (!first) combat.block = 0;
  combat.energy = combat.maxEnergy;
  if (first && hasRelic(run, 'ember-core')) combat.energy += 1;
  for (const power of combat.powers) {
    if (power.kind === 'aegis') {
      gainBlock(combat, power.amt, events);
      logLine(combat, `${power.name} wards you.`);
    }
    if (power.kind === 'smolder') {
      for (const e of living(combat)) applyBurn(combat, e, power.amt, events);
      logLine(combat, `${power.name} sets the air alight.`);
    }
    if (power.kind === 'pyre') {
      combat.energy += 1;
      drawCards(run, combat, 1, events);
      logLine(combat, `${power.name} feeds you energy and a card.`);
    }
  }
  if (combat.regen > 0 && run.hp > 0) healPlayer(run, combat.regen, events);
  let draw = 5;
  if (first && hasRelic(run, 'swift-boots')) draw += 1;
  drawCards(run, combat, draw, events);
  events.push({ kind: 'turnStart', turn: combat.turn });
}

/** Draw n cards, reshuffling the discard pile when the draw pile empties. */
export function drawCards(run, combat, n, events) {
  for (let i = 0; i < n; i++) {
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) return;
      combat.drawPile = run.rng.shuffled(combat.discardPile);
      combat.discardPile = [];
      events.push({ kind: 'reshuffle' });
    }
    if (combat.hand.length >= 10) return;
    combat.hand.push(combat.drawPile.pop());
  }
}

export function living(combat) {
  return combat.enemies.filter((e) => e.alive);
}

/** Damage after Strength, Weak and Vulnerable are applied. */
export function modifiedDamage(base, attackerStr, attackerWeak, targetVuln) {
  let dmg = base + attackerStr;
  if (attackerWeak > 0) dmg = Math.floor(dmg * 0.75);
  if (targetVuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

function gainBlock(combat, amount, events) {
  const total = amount + combat.dex;
  combat.block += total;
  events.push({ kind: 'block', amount: total, who: 'player' });
}

export function healPlayer(run, amount, events) {
  const healed = Math.min(amount, run.maxHp - run.hp);
  run.hp += healed;
  if (healed > 0) events.push({ kind: 'heal', amount: healed, who: 'player' });
  return healed;
}

function applyBurn(combat, enemy, stacks, events) {
  enemy.burn += stacks;
  events.push({ kind: 'burnApplied', enemyUid: enemy.uid, amount: stacks });
}

/** Deal damage to an enemy through its block; handles death. */
export function damageEnemy(run, combat, enemy, amount, events, source = 'card') {
  if (!enemy.alive) return 0;
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  events.push({
    kind: 'damage', who: 'enemy', enemyUid: enemy.uid,
    amount: dealt, blocked, source,
  });
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    enemy.alive = false;
    run.kills += 1;
    events.push({ kind: 'enemyDeath', enemyUid: enemy.uid, name: enemy.name });
    logLine(combat, `${enemy.name} crumbles to ash.`);
    if (living(combat).length === 0) combat.over = 'won';
  }
  return dealt;
}

/** Deal damage to the binder through block; Phoenix Feather may intervene. */
export function damagePlayer(run, combat, amount, events, source = 'enemy') {
  const blocked = Math.min(combat.block, amount);
  combat.block -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  events.push({ kind: 'damage', who: 'player', amount: dealt, blocked, source });
  if (run.hp <= 0) {
    if (hasRelic(run, 'phoenix-feather') && !run.phoenixUsed) {
      run.phoenixUsed = true;
      run.hp = Math.max(1, Math.floor(run.maxHp * 0.3));
      events.push({ kind: 'phoenix', hp: run.hp });
      logLine(combat, 'The Phoenix Feather flares — you rise from your own ashes!');
    } else {
      run.hp = 0;
      combat.over = 'lost';
      events.push({ kind: 'playerDeath' });
    }
  }
  return dealt;
}

/**
 * Play a card from hand. `targetUid` names the enemy for targeted cards.
 * Returns { ok, events, error } — on error nothing changes.
 */
export function playCard(run, combat, handIndex, targetUid = null) {
  const events = [];
  const entry = combat.hand[handIndex];
  if (!entry || combat.over) return { ok: false, error: 'No such card.', events };
  const card = cardView(entry);
  if (card.cost > combat.energy) return { ok: false, error: 'Not enough Energy.', events };
  let target = null;
  if (card.target === 'enemy') {
    target = combat.enemies.find((e) => e.uid === targetUid && e.alive)
      ?? living(combat)[0];
    if (!target) return { ok: false, error: 'No target.', events };
  }

  combat.energy -= card.cost;
  combat.hand.splice(handIndex, 1);
  events.push({ kind: 'cardPlayed', name: card.name, cardType: card.type });
  logLine(combat, `You play ${card.name}.`);

  if (card.selfDmg) damagePlayer(run, combat, card.selfDmg, events, 'self');
  if (card.type === 'attack') combat.attacksPlayed += 1;
  const drumBonus = card.type === 'attack' && hasRelic(run, 'war-drum')
    && combat.attacksPlayed % 3 === 0 ? 6 : 0;
  if (drumBonus) logLine(combat, 'The War Drum booms — +6 damage!');

  const targets = card.target === 'all' ? living(combat) : target ? [target] : [];
  if (card.dmg) {
    const hits = card.hits ?? 1;
    for (const foe of targets) {
      for (let h = 0; h < hits; h++) {
        if (!foe.alive) break;
        let base = card.dmg + (h === 0 ? drumBonus : 0);
        if (card.bonusVsVuln && foe.vuln > 0) base += card.bonusVsVuln;
        const dmg = modifiedDamage(base, combat.str, combat.weak, foe.vuln);
        damageEnemy(run, combat, foe, dmg, events);
      }
    }
  }
  for (const foe of targets) {
    if (!foe.alive) continue;
    if (card.vuln) { foe.vuln += card.vuln; events.push({ kind: 'debuff', enemyUid: foe.uid, what: 'Vulnerable', amount: card.vuln }); }
    if (card.weak) { foe.weak += card.weak; events.push({ kind: 'debuff', enemyUid: foe.uid, what: 'Weak', amount: card.weak }); }
    if (card.burn) applyBurn(combat, foe, card.burn, events);
  }
  if (card.block) gainBlock(combat, card.block, events);
  if (card.str) { combat.str += card.str; events.push({ kind: 'buff', what: 'Strength', amount: card.str }); }
  if (card.dex) { combat.dex += card.dex; events.push({ kind: 'buff', what: 'Dexterity', amount: card.dex }); }
  if (card.thorns) { combat.thorns += card.thorns; events.push({ kind: 'buff', what: 'Thorns', amount: card.thorns }); }
  if (card.regen) { combat.regen += card.regen; events.push({ kind: 'buff', what: 'Regen', amount: card.regen }); }
  if (card.power) {
    const amt = card.powerAmt ?? { smolder: 2, aegis: 4, pyre: 1 }[card.power] ?? 1;
    combat.powers.push({ kind: card.power, amt, name: card.name });
    events.push({ kind: 'power', name: card.name });
  }
  if (card.energy) { combat.energy += card.energy; events.push({ kind: 'energy', amount: card.energy }); }
  if (card.heal) healPlayer(run, card.heal, events);
  if (card.draw) drawCards(run, combat, card.draw, events);

  if (card.type === 'power') {
    // Powers stay in play; the card itself leaves the piles.
  } else if (card.exhaust) {
    combat.exhaustPile.push(entry);
  } else {
    combat.discardPile.push(entry);
  }
  return { ok: true, events };
}

/** Use a potion by id. Fire Draught needs a target enemy. */
export function usePotion(run, combat, potionId, targetUid = null) {
  const events = [];
  const at = run.potions.indexOf(potionId);
  if (at < 0 || combat.over) return { ok: false, error: 'No such potion.', events };
  if (potionId === 'fire-draught') {
    const target = combat.enemies.find((e) => e.uid === targetUid && e.alive) ?? living(combat)[0];
    if (!target) return { ok: false, error: 'No target.', events };
    damageEnemy(run, combat, target, 20, events, 'potion');
  } else if (potionId === 'ward-draught') gainBlock(combat, 14, events);
  else if (potionId === 'swift-draught') drawCards(run, combat, 3, events);
  else if (potionId === 'might-draught') { combat.str += 2; events.push({ kind: 'buff', what: 'Strength', amount: 2 }); }
  else if (potionId === 'ember-draught') { combat.energy += 2; events.push({ kind: 'energy', amount: 2 }); }
  else if (potionId === 'life-draught') healPlayer(run, 14, events);
  run.potions.splice(at, 1);
  events.push({ kind: 'potionUsed', potionId });
  return { ok: true, events };
}

/** Choose an enemy's next intent from its move table. */
export function chooseIntent(run, combat, enemy) {
  const def = ENEMIES[enemy.id];
  // The boss enrages once, at half health: stronger and more aggressive.
  if (def.boss && !enemy.phaseShifted && enemy.hp <= enemy.maxHp / 2) {
    enemy.phaseShifted = true;
    enemy.str += 3;
    logLine(combat, 'The First Sigil cracks open — its heart is a furnace!');
  }
  const options = def.moves.filter((m) => {
    if (m.minTurn && combat.turn < m.minTurn) return false;
    if (m.kind === 'mend' && enemy.hp > enemy.maxHp * 0.75) return false;
    if (m.kind === 'buff' && enemy.lastMoveKind === 'buff') return false;
    return true;
  });
  const move = run.rng.weighted(options.map((m) => [m, m.w ?? 1]));
  enemy.intent = { ...move };
  enemy.lastMoveKind = move.kind;
  return enemy.intent;
}

/**
 * End the player's turn: discard down, Burn ticks, each living enemy
 * performs its intent, debuffs fade, and a new turn begins.
 */
export function endTurn(run, combat) {
  const events = [];
  if (combat.over) return events;
  const kept = [];
  for (const entry of combat.hand) {
    if (cardView(entry).retain) kept.push(entry);
    else combat.discardPile.push(entry);
  }
  combat.hand = kept;
  if (combat.weak > 0) combat.weak -= 1;
  if (combat.vuln > 0) combat.vuln -= 1;
  events.push({ kind: 'enemyPhase' });

  for (const enemy of living(combat)) {
    if (combat.over) break;
    enemy.block = 0;
    if (enemy.burn > 0) {
      const tick = enemy.burn;
      enemy.burn -= 1;
      events.push({ kind: 'burnTick', enemyUid: enemy.uid, amount: tick });
      logLine(combat, `${enemy.name} burns for ${tick}.`);
      damageEnemy(run, combat, enemy, tick, events, 'burn');
      if (!enemy.alive) continue;
    }
    performIntent(run, combat, enemy, events);
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vuln > 0) enemy.vuln -= 1;
  }

  if (!combat.over) {
    for (const enemy of living(combat)) chooseIntent(run, combat, enemy);
    beginPlayerTurn(run, combat, events);
  }
  return events;
}

/** Resolve one enemy's promised move. */
function performIntent(run, combat, enemy, events) {
  const move = enemy.intent;
  if (!move) return;
  events.push({ kind: 'enemyAct', enemyUid: enemy.uid, moveKind: move.kind });
  switch (move.kind) {
    case 'attack': {
      const hits = move.hits ?? 1;
      for (let h = 0; h < hits; h++) {
        if (combat.over) return;
        const dmg = modifiedDamage(move.dmg, enemy.str, enemy.weak, combat.vuln);
        const dealt = damagePlayer(run, combat, dmg, events);
        logLine(combat, `${enemy.name} hits you for ${dealt}.`);
        if (combat.thorns > 0 && enemy.alive) {
          damageEnemy(run, combat, enemy, combat.thorns, events, 'thorns');
        }
      }
      break;
    }
    case 'block':
      enemy.block += move.amt;
      events.push({ kind: 'block', amount: move.amt, who: 'enemy', enemyUid: enemy.uid });
      logLine(combat, `${enemy.name} wards itself (+${move.amt} Block).`);
      break;
    case 'buff':
      enemy.str += move.str;
      events.push({ kind: 'enemyBuff', enemyUid: enemy.uid, amount: move.str });
      logLine(combat, `${enemy.name} grows stronger (+${move.str} Strength).`);
      break;
    case 'mend': {
      const healed = Math.min(move.amt, enemy.maxHp - enemy.hp);
      enemy.hp += healed;
      events.push({ kind: 'heal', amount: healed, who: 'enemy', enemyUid: enemy.uid });
      logLine(combat, `${enemy.name} mends ${healed} HP.`);
      break;
    }
    case 'hex':
      if (move.weak) combat.weak += move.weak;
      if (move.vuln) combat.vuln += move.vuln;
      events.push({ kind: 'playerHex', weak: move.weak ?? 0, vuln: move.vuln ?? 0 });
      logLine(combat, `${enemy.name} hexes you.`);
      break;
    default:
      break;
  }
}
