// Ashen Sigils — main module: game state machine, input, and the glue
// between the pure engine (combat.js), the run model (state.js) and the
// pure renderer (render.js).

import { CARDS, DRAFTABLE, RELICS, POTIONS, cardView, cardPrice } from './cards.js';
import { rollEncounter, actElite } from './enemies.js';
import {
  newRun, nodeById, actOfFloor, hasRelic, unownedRelics, EVENTS,
} from './state.js';
import { startCombat, playCard, usePotion, endTurn, logLine } from './combat.js';
import {
  hudHtml, titleHtml, mapHtml, combatHtml, rewardHtml, shopHtml, restHtml,
  eventHtml, pickCardHtml, summaryHtml, deckOverlayHtml, helpOverlayHtml,
} from './render.js';
import { unlockAudio, setMuted, isMuted, sfx } from './sound.js';
import { randomSeedText } from './rng.js';

const app = document.getElementById('app');

const game = {
  screen: 'title',
  run: null,
  combat: null,
  reward: null,
  shop: null,
  event: null,
  pick: null,
  overlay: null,
  seedText: randomSeedText(),
  ui: { selectedCard: null, targeting: false, targetingName: '', pendingPotion: null },
  busy: false,
};

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

function render() {
  let html = '';
  if (game.screen === 'title') {
    html = titleHtml(game.seedText);
  } else {
    html = hudHtml(game.run, isMuted());
    switch (game.screen) {
      case 'map': html += mapHtml(game.run); break;
      case 'combat': html += combatHtml(game.run, game.combat, game.ui); break;
      case 'reward': html += rewardHtml(game.run, game.reward); break;
      case 'shop': html += shopHtml(game.run, game.shop); break;
      case 'rest': html += restHtml(game.run, restHealAmount()); break;
      case 'event': html += eventHtml(game.event); break;
      case 'pick': html += pickCardHtml(game.pick.title, game.pick.subtitle, game.pick.entries, 'pick-card'); break;
      case 'summary': html += summaryHtml(game.run, game.run.over === 'won'); break;
      default: html += mapHtml(game.run);
    }
  }
  if (game.overlay === 'deck' && game.run) html += deckOverlayHtml(game.run);
  if (game.overlay === 'help') html += helpOverlayHtml();
  app.innerHTML = html;
  document.body.dataset.screen = game.screen;
}

/** Floating combat text + shakes + sounds for a batch of engine events. */
function showEvents(events) {
  const layer = document.getElementById('floaters');
  const arena = document.querySelector('.arena');
  let delay = 0;
  for (const ev of events) {
    const spawn = (targetEl, text, cls) => {
      if (!layer || !arena || !targetEl) return;
      const a = arena.getBoundingClientRect();
      const r = targetEl.getBoundingClientRect();
      const el = document.createElement('div');
      el.className = `floater ${cls}`;
      el.textContent = text;
      el.style.left = `${r.left - a.left + r.width / 2 + (Math.random() * 36 - 18)}px`;
      el.style.top = `${r.top - a.top + r.height * 0.32}px`;
      el.style.animationDelay = `${delay}ms`;
      layer.appendChild(el);
      setTimeout(() => el.remove(), 1500 + delay);
      delay += 110;
    };
    const enemyEl = ev.enemyUid
      ? document.querySelector(`[data-enemy-uid="${ev.enemyUid}"]`) : null;
    const playerEl = document.querySelector('[data-player]');
    switch (ev.kind) {
      case 'damage': {
        const el = ev.who === 'player' ? playerEl : enemyEl;
        if (ev.amount > 0) {
          spawn(el, `-${ev.amount}`, ev.who === 'player' ? 'floater-hurt' : 'floater-damage');
          el?.classList.add('shake');
          setTimeout(() => el?.classList.remove('shake'), 420);
          if (ev.who === 'player') sfx.hurt(); else sfx.attack();
        } else if (ev.blocked > 0) {
          spawn(el, 'Blocked', 'floater-block');
          sfx.block();
        }
        break;
      }
      case 'block': spawn(ev.who === 'player' ? playerEl : enemyEl, `+${ev.amount} Block`, 'floater-block'); sfx.block(); break;
      case 'heal': spawn(ev.who === 'player' ? playerEl : enemyEl, `+${ev.amount} HP`, 'floater-heal'); break;
      case 'burnTick': spawn(enemyEl, `Burn ${ev.amount}`, 'floater-burn'); sfx.burn(); break;
      case 'burnApplied': spawn(enemyEl, `+${ev.amount} Burn`, 'floater-burn'); break;
      case 'debuff': spawn(enemyEl, `${ev.amount} ${ev.what}`, 'floater-debuff'); break;
      case 'buff': spawn(playerEl, `+${ev.amount} ${ev.what}`, 'floater-buff'); break;
      case 'playerHex': spawn(playerEl, 'Hexed!', 'floater-debuff'); break;
      case 'enemyDeath': sfx.enemyDeath(); break;
      case 'phoenix': spawn(playerEl, 'Reborn!', 'floater-heal'); sfx.relic(); break;
      case 'cardPlayed': sfx.cardPlay(); break;
      case 'turnStart': sfx.turnStart(); break;
      default: break;
    }
  }
}

// ---------------------------------------------------------------------------
// Run flow
// ---------------------------------------------------------------------------

function beginRun(seedText) {
  game.run = newRun(seedText);
  game.combat = null;
  game.reward = null;
  game.shop = null;
  game.event = null;
  game.overlay = null;
  clearTargeting();
  game.screen = 'map';
  render();
}

function clearTargeting() {
  game.ui.selectedCard = null;
  game.ui.targeting = false;
  game.ui.targetingName = '';
  game.ui.pendingPotion = null;
}

function enterNode(nodeId) {
  const run = game.run;
  const node = nodeById(run, nodeId);
  if (!node) return;
  run.currentNodeId = node.id;
  run.floor = node.floor;
  node.visited = true;
  const act = actOfFloor(node.floor);
  const floorInAct = ((node.floor - 1) % 5) + 1;
  switch (node.type) {
    case 'battle':
      beginCombat(rollEncounter(run.rng, act, floorInAct), 'battle');
      break;
    case 'elite':
      beginCombat([actElite(act)], 'elite');
      break;
    case 'boss':
      beginCombat(['the-first-sigil'], 'boss');
      break;
    case 'shop':
      game.shop = makeShop();
      game.screen = 'shop';
      render();
      break;
    case 'rest':
      game.screen = 'rest';
      render();
      break;
    case 'event': {
      // Never serve the same mystery twice in a row.
      const pool = EVENTS.filter((e) => e.id !== run.lastEventId);
      game.event = run.rng.pick(pool.length ? pool : EVENTS);
      run.lastEventId = game.event.id;
      game.screen = 'event';
      render();
      break;
    }
    case 'treasure': {
      const relics = run.rng.sample(unownedRelics(run, RELICS), 3);
      const gold = run.rng.int(30, 60);
      gainGold(gold);
      game.reward = {
        title: 'A Forgotten Cache', subtitle: 'Someone hid their hopes here. They are yours now.',
        gold, cards: [], relics, potion: null,
      };
      game.screen = 'reward';
      sfx.coin();
      render();
      break;
    }
    default:
      game.screen = 'map';
      render();
  }
}

function beginCombat(enemyIds, kind) {
  const { combat, events } = startCombat(game.run, enemyIds, kind);
  game.combat = combat;
  game.screen = 'combat';
  clearTargeting();
  render();
  showEvents(events);
}

function gainGold(amount) {
  game.run.gold += amount;
  game.run.goldEarned += amount;
}

/** Weighted rarity roll for drafts and shop stock. */
function rollCardEntry(bonusRare = 0) {
  const rarity = game.run.rng.weighted([
    ['common', 58], ['uncommon', 32], ['rare', 10 + bonusRare],
  ]);
  const pool = DRAFTABLE.filter((c) => c.rarity === rarity);
  return { id: game.run.rng.pick(pool).id, up: false };
}

function draftChoices(count, bonusRare = 0) {
  const seen = new Set();
  const out = [];
  let guard = 0;
  while (out.length < count && guard++ < 60) {
    const entry = rollCardEntry(bonusRare);
    if (seen.has(entry.id)) continue;
    seen.add(entry.id);
    out.push(entry);
  }
  return out;
}

/** Combat ended: build the reward, or finish the run. */
function resolveCombatEnd() {
  const run = game.run;
  const combat = game.combat;
  if (combat.over === 'lost') {
    run.over = 'lost';
    sfx.defeat();
    setTimeout(() => { game.screen = 'summary'; render(); }, 1100);
    return;
  }
  if (combat.kind === 'boss') {
    run.over = 'won';
    sfx.victory();
    setTimeout(() => { game.screen = 'summary'; render(); }, 1100);
    return;
  }
  sfx.victory();
  let healed = 0;
  if (hasRelic(run, 'blood-vial')) {
    healed = Math.min(3, run.maxHp - run.hp);
    run.hp += healed;
  }
  let gold = combat.kind === 'elite' ? run.rng.int(45, 70) : run.rng.int(18, 34);
  if (hasRelic(run, 'golden-ash')) gold = Math.round(gold * 1.25);
  gainGold(gold);
  let potion = null;
  let potionTaken = false;
  if (run.rng.chance(combat.kind === 'elite' ? 0.7 : 0.35)) {
    potion = run.rng.pick(POTIONS).id;
    if (run.potions.length < run.potionSlots) {
      run.potions.push(potion);
      potionTaken = true;
    }
  }
  if (combat.kind === 'elite') run.elitesSlain += 1;
  game.reward = {
    title: combat.kind === 'elite' ? 'Elite vanquished!' : 'Victory!',
    subtitle: combat.kind === 'elite'
      ? 'The warden’s hoard spills across the landing.'
      : 'The way up is clear — for now.',
    gold, healed, potion, potionTaken,
    cards: draftChoices(3, combat.kind === 'elite' ? 14 : 0),
    relics: combat.kind === 'elite'
      ? run.rng.sample(unownedRelics(run, RELICS), 3) : [],
  };
  setTimeout(() => { game.screen = 'reward'; render(); }, 900);
}

function grantRelic(relicId) {
  const run = game.run;
  if (run.relics.includes(relicId)) return;
  run.relics.push(relicId);
  if (relicId === 'kindled-heart') {
    run.maxHp += 12;
    run.hp = Math.min(run.maxHp, run.hp + 12);
  }
  if (relicId === 'deep-pockets') run.potionSlots += 1;
  sfx.relic();
}

function restHealAmount() {
  const base = Math.round(game.run.maxHp * 0.35);
  return base + (hasRelic(game.run, 'restful-ember') ? 15 : 0);
}

// ---------------------------------------------------------------------------
// Shop / rest / event / pick flows
// ---------------------------------------------------------------------------

function priceWithRelic(base) {
  return hasRelic(game.run, 'merchant-seal') ? Math.round(base * 0.8) : base;
}

function makeShop() {
  const run = game.run;
  const cards = draftChoices(5, 6).map((entry) => ({
    entry,
    price: priceWithRelic(Math.round(cardPrice(cardView(entry)) * run.rng.int(90, 115) / 100)),
    sold: false,
  }));
  const relics = run.rng.sample(unownedRelics(run, RELICS), 2).map((relic) => ({
    relic, price: priceWithRelic(run.rng.int(140, 190)), sold: false,
  }));
  return {
    cards, relics,
    potion: { id: run.rng.pick(POTIONS).id, price: priceWithRelic(48), sold: false },
    removeCost: priceWithRelic(run.removeCost),
  };
}

function openPick(title, subtitle, filter, onPick, backScreen) {
  const entries = game.run.deck
    .map((entry, deckIndex) => ({ entry, deckIndex }))
    .filter((item) => filter(item.entry));
  game.pick = { title, subtitle, entries, onPick, backScreen };
  game.screen = 'pick';
  render();
}

function resolveEventChoice(choice) {
  const run = game.run;
  const backToMap = () => { game.screen = 'map'; render(); };
  switch (choice.fx) {
    case 'heal18': run.hp = Math.min(run.maxHp, run.hp + 18); backToMap(); break;
    case 'heal12': run.hp = Math.min(run.maxHp, run.hp + 12); backToMap(); break;
    case 'relicForHp': {
      run.hp = Math.max(1, run.hp - 7);
      const relic = run.rng.pick(unownedRelics(run, RELICS));
      if (relic) grantRelic(relic.id);
      backToMap();
      break;
    }
    case 'upgradeForGold': {
      if (run.gold >= 50) {
        run.gold -= 50;
        const candidates = run.deck.filter((e) => !e.up);
        if (candidates.length) run.rng.pick(candidates).up = true;
        sfx.draft();
      } else sfx.denied();
      backToMap();
      break;
    }
    case 'maxHp8': run.maxHp += 8; run.hp += 8; backToMap(); break;
    case 'stealGold': gainGold(90); run.hp = Math.max(1, run.hp - 6); sfx.coin(); backToMap(); break;
    case 'rareCard': {
      const rare = run.rng.pick(DRAFTABLE.filter((c) => c.rarity === 'rare'));
      run.deck.push({ id: rare.id, up: false });
      run.cardsDrafted += 1;
      sfx.draft();
      backToMap();
      break;
    }
    case 'removeCard':
      openPick('Melt a sigil down', 'Choose a card to remove from your deck.',
        () => true,
        (deckIndex) => { run.deck.splice(deckIndex, 1); backToMap(); },
        'event');
      break;
    case 'duplicateCard': {
      const copy = { ...run.rng.pick(run.deck) };
      run.deck.push(copy);
      sfx.draft();
      backToMap();
      break;
    }
    case 'gold60': gainGold(60); sfx.coin(); backToMap(); break;
    case 'potionForGold':
      if (run.gold >= 35 && run.potions.length < run.potionSlots) {
        run.gold -= 35;
        run.potions.push(run.rng.pick(POTIONS).id);
        sfx.coin();
      } else sfx.denied();
      backToMap();
      break;
    case 'bloodForGold': run.hp = Math.max(1, run.hp - 8); gainGold(110); sfx.coin(); backToMap(); break;
    case 'upgradeChoice':
      openPick('Learn the song', 'Choose a card to upgrade.',
        (entry) => !entry.up,
        (deckIndex) => { run.deck[deckIndex].up = true; sfx.draft(); backToMap(); },
        'event');
      break;
    case 'songReward':
      run.hp = Math.min(run.maxHp, run.hp + 10);
      gainGold(40);
      sfx.coin();
      backToMap();
      break;
    default: backToMap();
  }
}

// ---------------------------------------------------------------------------
// Combat input
// ---------------------------------------------------------------------------

function tryPlayCard(handIndex) {
  const combat = game.combat;
  if (!combat || combat.over || game.busy) return;
  const entry = combat.hand[handIndex];
  if (!entry) return;
  const card = cardView(entry);
  if (card.cost > combat.energy) {
    sfx.denied();
    document.querySelectorAll('.card')[handIndex]?.classList.add('shake');
    return;
  }
  if (card.target === 'enemy' && combat.enemies.filter((e) => e.alive).length > 1) {
    game.ui.selectedCard = handIndex;
    game.ui.targeting = true;
    game.ui.targetingName = card.name;
    game.ui.pendingPotion = null;
    render();
    return;
  }
  commitPlayCard(handIndex, null);
}

function commitPlayCard(handIndex, targetUid) {
  const result = playCard(game.run, game.combat, handIndex, targetUid);
  clearTargeting();
  render();
  showEvents(result.events);
  if (game.combat.over) resolveCombatEnd();
}

function tryUsePotion(index) {
  const run = game.run;
  const potionId = run.potions[index];
  if (!potionId) return;
  if (game.screen !== 'combat' || !game.combat || game.combat.over) {
    // Healing draughts may be drunk between fights; the rest need combat.
    if (potionId === 'life-draught' && game.screen !== 'title') {
      run.hp = Math.min(run.maxHp, run.hp + 14);
      run.potions.splice(index, 1);
      sfx.draft();
      render();
    } else {
      sfx.denied();
    }
    return;
  }
  if (potionId === 'fire-draught'
      && game.combat.enemies.filter((e) => e.alive).length > 1) {
    game.ui.pendingPotion = index;
    game.ui.targeting = true;
    game.ui.targetingName = 'Fire Draught';
    game.ui.selectedCard = null;
    render();
    return;
  }
  commitPotion(index, null);
}

function commitPotion(index, targetUid) {
  const potionId = game.run.potions[index];
  const result = usePotion(game.run, game.combat, potionId, targetUid);
  clearTargeting();
  render();
  showEvents(result.events);
  if (game.combat.over) resolveCombatEnd();
}

function doEndTurn() {
  const combat = game.combat;
  if (!combat || combat.over || game.busy) return;
  clearTargeting();
  game.busy = true;
  const events = endTurn(game.run, combat);
  render();
  showEvents(events);
  setTimeout(() => { game.busy = false; }, 420);
  if (combat.over) resolveCombatEnd();
}

// ---------------------------------------------------------------------------
// Action dispatch (click delegation + keyboard)
// ---------------------------------------------------------------------------

const actions = {
  start() {
    const input = document.getElementById('seed-input');
    const seed = (input?.value || game.seedText).trim() || randomSeedText();
    game.seedText = seed;
    sfx.draft();
    beginRun(seed);
  },
  'random-seed'() {
    game.seedText = randomSeedText();
    render();
  },
  again() {
    game.seedText = randomSeedText();
    game.screen = 'title';
    game.run = null;
    render();
  },
  node(el) { enterNode(el.dataset.id); },
  card(el) { tryPlayCard(Number(el.dataset.index)); },
  enemy(el) {
    if (!game.ui.targeting) return;
    const uid = Number(el.dataset.id);
    if (game.ui.pendingPotion != null) commitPotion(game.ui.pendingPotion, uid);
    else if (game.ui.selectedCard != null) commitPlayCard(game.ui.selectedCard, uid);
  },
  'end-turn'() { doEndTurn(); },
  potion(el) { tryUsePotion(Number(el.dataset.index)); },
  draft(el) {
    const entry = game.reward.cards[Number(el.dataset.index)];
    if (entry) {
      game.run.deck.push(entry);
      game.run.cardsDrafted += 1;
      sfx.draft();
    }
    game.screen = 'map';
    render();
  },
  relic(el) {
    const relic = game.reward.relics[Number(el.dataset.index)];
    if (relic) grantRelic(relic.id);
    game.reward.relics = [];
    if (!game.reward.cards.length) {
      game.screen = 'map';
    }
    render();
  },
  'skip-reward'() { game.screen = 'map'; render(); },
  'buy-card'(el) {
    const item = game.shop.cards[Number(el.dataset.index)];
    if (!item || item.sold || game.run.gold < item.price) { sfx.denied(); return; }
    game.run.gold -= item.price;
    item.sold = true;
    game.run.deck.push(item.entry);
    game.run.cardsDrafted += 1;
    sfx.coin();
    render();
  },
  'buy-relic'(el) {
    const item = game.shop.relics[Number(el.dataset.index)];
    if (!item || item.sold || game.run.gold < item.price) { sfx.denied(); return; }
    game.run.gold -= item.price;
    item.sold = true;
    grantRelic(item.relic.id);
    render();
  },
  'buy-potion'() {
    const item = game.shop.potion;
    if (!item || item.sold || game.run.gold < item.price
        || game.run.potions.length >= game.run.potionSlots) { sfx.denied(); return; }
    game.run.gold -= item.price;
    item.sold = true;
    game.run.potions.push(item.id);
    sfx.coin();
    render();
  },
  'shop-remove'() {
    if (game.run.gold < game.shop.removeCost) { sfx.denied(); return; }
    openPick('The merchant’s crucible', `Remove a card for ${game.shop.removeCost} gold.`,
      () => true,
      (deckIndex) => {
        game.run.gold -= game.shop.removeCost;
        game.run.removeCost += 25;
        game.shop.removeCost = priceWithRelic(game.run.removeCost);
        game.run.deck.splice(deckIndex, 1);
        sfx.coin();
        game.screen = 'shop';
        render();
      },
      'shop');
  },
  leave() { game.screen = 'map'; render(); },
  'rest-heal'() {
    game.run.hp = Math.min(game.run.maxHp, game.run.hp + restHealAmount());
    sfx.draft();
    game.screen = 'map';
    render();
  },
  'rest-upgrade'() {
    openPick('Hone a sigil', 'Choose a card to upgrade for the rest of the climb.',
      (entry) => !entry.up,
      (deckIndex) => {
        game.run.deck[deckIndex].up = true;
        sfx.draft();
        game.screen = 'map';
        render();
      },
      'rest');
  },
  'event-choice'(el) {
    resolveEventChoice(game.event.choices[Number(el.dataset.index)]);
  },
  'pick-card'(el) {
    const deckIndex = Number(el.dataset.index);
    const pick = game.pick;
    game.pick = null;
    pick.onPick(deckIndex);
  },
  'cancel-pick'() {
    game.screen = game.pick?.backScreen ?? 'map';
    game.pick = null;
    render();
  },
  deck() { game.overlay = 'deck'; render(); },
  help() { game.overlay = 'help'; render(); },
  'close-overlay'(el, event) {
    // Clicks inside the panel (except its Close button) stay open.
    if (event.target.closest('.overlay-panel') && !event.target.closest('button')) return;
    game.overlay = null;
    render();
  },
  mute() {
    setMuted(!isMuted());
    render();
  },
};

app.addEventListener('click', (event) => {
  unlockAudio();
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const action = actions[el.dataset.action];
  if (action) action(el, event);
});

document.addEventListener('keydown', (event) => {
  if (event.target.tagName === 'INPUT') {
    if (event.key === 'Enter') actions.start();
    return;
  }
  unlockAudio();
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    if (game.overlay) { game.overlay = null; render(); }
    else if (game.ui.targeting) { clearTargeting(); render(); }
    return;
  }
  if (key === 'm') { actions.mute(); return; }
  if (game.screen === 'title' && (key === 'enter' || key === ' ')) { actions.start(); return; }
  if (!game.run) return;
  if (key === 'd') { game.overlay = game.overlay === 'deck' ? null : 'deck'; render(); return; }
  if (key === '?') { game.overlay = 'help'; render(); return; }
  if (game.screen !== 'combat' || game.overlay) return;
  if (key === 'e') { doEndTurn(); return; }
  const num = Number(key);
  if (num >= 1 && num <= 9) tryPlayCard(num - 1);
});

// ---------------------------------------------------------------------------
// Screenshot / test hooks: ?shot=combat|map|draft|boss|shop&seed=EMBER-417
// stages a deterministic scene so the dossier screenshots are real renders
// of real game states. Normal play never passes these parameters.
// ---------------------------------------------------------------------------

function stageShot(shot, seed) {
  beginRun(seed);
  const run = game.run;
  if (shot === 'map') {
    // Walk a plausible route so visited/reachable states show.
    let node = run.map[0][1];
    for (let step = 0; step < 6 && node; step++) {
      node.visited = true;
      run.currentNodeId = node.id;
      run.floor = node.floor;
      const next = node.edges.map((id) => nodeById(run, id));
      node = next[Math.min(1, next.length - 1)];
    }
    run.hp = 62; run.gold = 168;
    run.relics = ['ember-core', 'blood-vial'];
    run.potions = ['fire-draught'];
    run.deck.push({ id: 'pyre-blade', up: true }, { id: 'sigil-of-might', up: false },
      { id: 'sweeping-flame', up: false }, { id: 'battle-trance', up: false });
    game.screen = 'map';
    render();
  } else if (shot === 'combat' || shot === 'boss') {
    run.floor = shot === 'boss' ? 15 : 7;
    run.hp = shot === 'boss' ? 71 : 66;
    run.gold = 214;
    run.relics = ['ember-core', 'whetstone', 'thorn-crown', 'blood-vial'];
    run.potions = ['fire-draught', 'ward-draught'];
    run.deck = [
      { id: 'pyre-blade', up: true }, { id: 'cinder-slash', up: false },
      { id: 'wall-of-embers', up: false }, { id: 'brand', up: false },
      { id: 'sigil-of-might', up: false }, { id: 'twin-sparks', up: true },
      { id: 'ash-ward', up: false }, { id: 'sweeping-flame', up: false },
      { id: 'deep-breath', up: false }, { id: 'ember-jab', up: false },
      { id: 'iron-ashes', up: false }, { id: 'kindling', up: false },
    ];
    beginCombat(shot === 'boss' ? ['the-first-sigil'] : ['kiln-golem', 'spark-dancer'],
      shot === 'boss' ? 'boss' : 'battle');
    const combat = game.combat;
    combat.turn = 3;
    combat.block = 9;
    combat.str = 2;
    combat.thorns = 3;
    combat.enemies[0].vuln = 2;
    combat.enemies[0].burn = 3;
    combat.enemies[0].hp = Math.round(combat.enemies[0].maxHp * 0.68);
    if (combat.enemies[1]) combat.enemies[1].weak = 1;
    combat.energy = 3;
    logLine(combat, shot === 'boss' ? 'The crown itself is burning.' : 'You play Brand. The golem smoulders.');
    render();
  } else if (shot === 'draft') {
    run.floor = 4; run.hp = 69; run.gold = 143;
    run.relics = ['swift-boots'];
    game.reward = {
      title: 'Victory!', subtitle: 'The way up is clear — for now.',
      gold: 27, healed: 0, potion: 'ember-draught', potionTaken: true,
      cards: [{ id: 'flurry-of-coals', up: false }, { id: 'smolder', up: false },
        { id: 'cataclysm', up: false }],
      relics: [],
    };
    game.screen = 'reward';
    render();
  } else if (shot === 'shop') {
    run.floor = 9; run.hp = 57; run.gold = 286;
    run.relics = ['merchant-seal', 'iron-locket'];
    run.potions = ['swift-draught'];
    game.shop = makeShop();
    game.screen = 'shop';
    render();
  }
}

const params = new URLSearchParams(location.search);
if (params.get('seed')) game.seedText = params.get('seed');
if (params.get('shot')) stageShot(params.get('shot'), game.seedText);
else render();

// Exposed for automated play-testing; harmless in normal play.
window.__ashen = { game, beginRun, enterNode, tryPlayCard, doEndTurn, CARDS };
