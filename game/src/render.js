// Screen rendering for Ashen Sigils.
//
// Every screen is a pure function from game state to an HTML string;
// the main module owns state and listens for clicks on [data-action]
// elements. Keeping rendering pure makes each screen easy to reason
// about — and to screenshot for the dossier.

import { cardView, RELIC_BY_ID, POTION_BY_ID } from './cards.js';
import { intentLabel } from './enemies.js';
import { ACT_NAMES, NODE_TYPES, actOfFloor, reachableNodes } from './state.js';
import { enemyArt, playerArt, icon, relicArt, potionArt } from './art.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

const TYPE_ICON = { attack: 'sword', skill: 'shield', power: 'sigil' };
const TYPE_LABEL = { attack: 'Attack', skill: 'Skill', power: 'Power' };

/** One playing card. `opts`: {action, index, disabled, selected, price, key} */
export function cardHtml(entry, opts = {}) {
  const card = cardView(entry);
  const classes = [
    'card', `card-${card.type}`, `rarity-${card.rarity}`,
    opts.disabled ? 'card-disabled' : '',
    opts.selected ? 'card-selected' : '',
    card.upgraded ? 'card-upgraded' : '',
  ].join(' ');
  const attrs = opts.action
    ? `data-action="${opts.action}" data-index="${opts.index ?? ''}" role="button" tabindex="0"`
    : '';
  return `<div class="${classes}" ${attrs} title="${esc(card.name)} — ${esc(card.text)}">
    <div class="card-cost">${card.cost}</div>
    ${opts.key ? `<div class="card-key">${opts.key}</div>` : ''}
    <div class="card-name">${esc(card.name)}</div>
    <div class="card-art">${icon(TYPE_ICON[card.type], 'card-art-icon')}
      <span class="card-art-sigil">${icon('sigil', 'card-art-ghost')}</span></div>
    <div class="card-type">${TYPE_LABEL[card.type]}${card.rarity !== 'starter' ? ` · ${card.rarity}` : ''}</div>
    <div class="card-text">${esc(card.text)}</div>
    ${opts.price != null ? `<div class="card-price">${icon('coin')} ${opts.price}</div>` : ''}
  </div>`;
}

/** Top status bar shown on every in-run screen. */
export function hudHtml(run, muted) {
  const relics = run.relics.map((id) => {
    const relic = RELIC_BY_ID[id];
    return `<span class="hud-relic" title="${esc(relic.name)} — ${esc(relic.text)}">${relicArt(relic)}</span>`;
  }).join('');
  const potions = run.potions.map((id, i) => {
    const potion = POTION_BY_ID[id];
    return `<button class="hud-potion" data-action="potion" data-index="${i}"
      title="${esc(potion.name)} — ${esc(potion.text)}">${potionArt(potion)}</button>`;
  }).join('');
  const emptySlots = '<span class="hud-potion-empty"></span>'.repeat(
    Math.max(0, run.potionSlots - run.potions.length));
  const act = actOfFloor(Math.max(1, run.floor));
  return `<header class="hud">
    <div class="hud-left">
      <span class="hud-brand">${icon('sigil')} Ashen Sigils</span>
      <span class="hud-stat hud-hp" title="Health">${icon('heart')} ${run.hp}/${run.maxHp}</span>
      <span class="hud-stat hud-gold" title="Gold">${icon('coin')} ${run.gold}</span>
      <span class="hud-stat" title="Floor">${run.floor > 0 ? `Floor ${run.floor}/15` : 'The Tower'} · ${ACT_NAMES[act - 1]}</span>
    </div>
    <div class="hud-right">
      <span class="hud-relics">${relics}</span>
      <span class="hud-potions">${potions}${emptySlots}</span>
      <button class="hud-btn" data-action="deck" title="View deck (D)">${icon('deck')} ${run.deck.length}</button>
      <button class="hud-btn" data-action="help" title="How to play (?)">?</button>
      <button class="hud-btn" data-action="mute" title="Sound on/off (M)">${icon(muted ? 'mute' : 'sound')}</button>
      <span class="hud-seed" title="Run seed">Seed ${esc(run.seedText)}</span>
    </div>
  </header>`;
}

/** Title screen with the pitch, controls and seed entry. */
export function titleHtml(seedText) {
  return `<section class="screen title-screen">
    <div class="title-embers" aria-hidden="true">${'<span></span>'.repeat(26)}</div>
    <div class="title-card">
      <div class="title-sigil">${icon('sigil', 'title-sigil-icon')}</div>
      <h1>Ashen Sigils</h1>
      <p class="title-sub">A roguelike deckbuilder. Bind burning sigils into a deck,
        climb fifteen floors of a tower that is already on fire, and unmake
        the First Sigil at its crown — or join the ash.</p>
      <div class="title-features">
        <span>${icon('deck')} Draft 38 cards</span>
        <span>${icon('skull')} Read enemy intents</span>
        <span>${icon('flame')} Rest, shop, gamble</span>
        <span>${icon('star')} 14 relics to find</span>
      </div>
      <button class="btn btn-primary btn-big" data-action="start">Begin the climb</button>
      <label class="seed-row">Seed
        <input id="seed-input" type="text" value="${esc(seedText)}" maxlength="24"
          aria-label="Run seed" autocomplete="off" spellcheck="false">
        <button class="btn btn-ghost" data-action="random-seed">Random</button>
      </label>
      <div class="title-how">
        <h2>How to play</h2>
        <p>Each turn you draw <strong>5 cards</strong> and gain <strong>3 Energy</strong>.
          Click a card to play it — attacks then ask for a target. Enemies telegraph
          their <strong>intent</strong> above their heads: block the big hits, race the
          rest. Win battles to draft new cards, spend gold at merchants, rest to heal
          or upgrade, and choose your route up the branching tower. Death is permanent;
          the next climb starts from a fresh deck.</p>
        <p class="keys">Keys: <kbd>1</kbd>–<kbd>9</kbd> play card · <kbd>E</kbd> end turn ·
          <kbd>D</kbd> deck · <kbd>M</kbd> mute · <kbd>Esc</kbd> cancel / close</p>
      </div>
    </div>
  </section>`;
}

/** The branching tower map: rooms, routes, legend. */
export function mapHtml(run) {
  const reachable = new Set(reachableNodes(run).map((n) => n.id));
  const W = 880;
  const H = 612;
  const pos = (node) => ({
    x: node.x * W,
    y: H - 34 - (node.row / 14) * (H - 72),
  });
  const byId = new Map(run.map.flat().map((n) => [n.id, n]));
  let lines = '';
  for (const node of run.map.flat()) {
    const a = pos(node);
    for (const id of node.edges) {
      const b = pos(byId.get(id));
      const live = node.id === run.currentNodeId && reachable.has(id);
      const walked = node.visited && byId.get(id).visited;
      lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
        class="map-edge${live ? ' map-edge-live' : ''}${walked ? ' map-edge-walked' : ''}"/>`;
    }
  }
  let nodes = '';
  for (const node of run.map.flat()) {
    const p = pos(node);
    const meta = NODE_TYPES[node.type];
    const state = node.id === run.currentNodeId ? 'current'
      : reachable.has(node.id) ? 'reachable'
        : node.visited ? 'visited' : 'locked';
    nodes += `<button class="map-node node-${node.type} node-${state}"
        style="left:${(p.x / W) * 100}%;top:${(p.y / H) * 100}%"
        ${state === 'reachable' ? `data-action="node" data-id="${node.id}"` : 'disabled'}
        title="Floor ${node.floor} — ${meta.label}${state === 'reachable' ? ' (click to enter)' : ''}">
        ${icon(meta.glyph, 'map-node-icon')}
        <span class="map-node-label">${node.type === 'boss' ? 'BOSS' : meta.label}</span>
      </button>`;
  }
  const legend = Object.entries(NODE_TYPES)
    .map(([type, meta]) => `<span class="legend-item node-${type}">${icon(meta.glyph)} ${meta.label}</span>`)
    .join('');
  return `<section class="screen map-screen">
    <div class="map-head">
      <h2>${run.floor === 0 ? 'Choose your first room' : 'Choose the way up'}</h2>
      <p>Floor ${Math.min(15, run.floor + 1)} of 15 · ${ACT_NAMES[actOfFloor(Math.min(15, run.floor + 1)) - 1]}.
        Glowing rooms are within reach; the crown holds the First Sigil.</p>
    </div>
    <div class="map-board">
      <svg class="map-lines" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>
      ${nodes}
      <div class="map-act map-act-3">III · Crown of Cinders</div>
      <div class="map-act map-act-2">II · Ember Galleries</div>
      <div class="map-act map-act-1">I · Ashen Stair</div>
    </div>
    <div class="map-legend">${legend}</div>
  </section>`;
}

function statusChips(unit, isPlayer) {
  const chips = [];
  const add = (iconName, label, value, cls) => {
    if (value > 0) chips.push(`<span class="chip chip-${cls}" title="${label}">${icon(iconName)} ${value}</span>`);
  };
  add('strength', 'Strength: attacks deal more damage', unit.str, 'buff');
  if (isPlayer) add('shield', 'Dexterity: block cards give more', unit.dex, 'buff');
  add('thorns', 'Thorns: attackers take damage', unit.thorns ?? 0, 'buff');
  add('regen', 'Regen: heal each turn', unit.regen ?? 0, 'buff');
  add('weak', 'Weak: deals 25% less damage', unit.weak, 'debuff');
  add('vuln', 'Vulnerable: takes 50% more damage', unit.vuln, 'debuff');
  if (!isPlayer) add('burn', 'Burn: takes damage each turn', unit.burn, 'burn');
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}

function hpBar(hp, maxHp, block) {
  const pct = Math.max(0, Math.round((hp / maxHp) * 100));
  return `<div class="hpbar">
    <div class="hpbar-fill" style="width:${pct}%"></div>
    <span class="hpbar-text">${hp}/${maxHp}</span>
    ${block > 0 ? `<span class="block-badge" title="Block">${icon('shield')} ${block}</span>` : ''}
  </div>`;
}

function intentHtml(enemy) {
  if (!enemy.alive || !enemy.intent) return '';
  const move = enemy.intent;
  const iconName = { attack: 'sword', block: 'shield', buff: 'buff', mend: 'mend', hex: 'hex' }[move.kind];
  const danger = move.kind === 'attack' && (move.dmg + enemy.str) * (move.hits ?? 1) >= 14;
  return `<div class="intent intent-${move.kind}${danger ? ' intent-danger' : ''}"
    title="Intent: ${esc(intentLabel(move, enemy.str))}">
    ${icon(iconName)}<span>${esc(intentLabel(move, enemy.str))}</span></div>`;
}

/** The combat arena: binder, enemies with intents, hand, piles, log. */
export function combatHtml(run, combat, ui) {
  const enemies = combat.enemies.map((enemy) => `
    <div class="enemy${enemy.alive ? '' : ' enemy-dead'}${ui.targeting ? ' enemy-targetable' : ''}"
      data-enemy-uid="${enemy.uid}" ${enemy.alive ? 'data-action="enemy" data-id="' + enemy.uid + '"' : ''}
      title="${esc(enemy.name)}">
      ${intentHtml(enemy)}
      <div class="enemy-art">${enemyArt(enemy.art)}</div>
      <div class="enemy-name">${esc(enemy.name)}</div>
      ${hpBar(enemy.hp, enemy.maxHp, enemy.block)}
      ${statusChips(enemy, false)}
    </div>`).join('');

  const hand = combat.hand.map((entry, i) => {
    const card = cardView(entry);
    const playable = card.cost <= combat.energy && !combat.over;
    return cardHtml(entry, {
      action: 'card', index: i,
      disabled: !playable,
      selected: ui.selectedCard === i,
      key: i < 9 ? String(i + 1) : '',
    });
  }).join('');

  const powers = combat.powers.length
    ? `<div class="powers">${combat.powers.map((p) =>
      `<span class="chip chip-power" title="Power in play">${icon('sigil')} ${esc(p.name)}</span>`).join('')}</div>`
    : '';

  const log = combat.log.slice(-6).map((line) => `<div>${esc(line)}</div>`).join('');
  const banner = combat.over === 'won'
    ? '<div class="combat-banner banner-won">Victory!</div>'
    : combat.over === 'lost' ? '<div class="combat-banner banner-lost">You have fallen…</div>' : '';
  const prompt = ui.targeting
    ? `<div class="target-prompt">Choose a target for ${esc(ui.targetingName)} — <kbd>Esc</kbd> to cancel</div>`
    : '';

  return `<section class="screen combat-screen">
    <div class="arena">
      <div class="combatant player-side" data-player="1">
        <div class="player-art">${playerArt()}</div>
        <div class="enemy-name">Sigil-Binder · Turn ${combat.turn}</div>
        ${hpBar(run.hp, run.maxHp, combat.block)}
        ${statusChips(combat, true)}
        ${powers}
      </div>
      <div class="enemies enemies-${combat.enemies.length}">${enemies}</div>
      <div class="floaters" id="floaters"></div>
      ${banner}${prompt}
    </div>
    <div class="combat-bottom">
      <div class="pile pile-draw" title="Draw pile">${icon('draw')}<span>${combat.drawPile.length}</span><small>Draw</small></div>
      <div class="energy-orb" title="Energy">
        <span class="energy-num">${combat.energy}</span><small>/ ${combat.maxEnergy}</small>
      </div>
      <div class="hand hand-${combat.hand.length}">${hand || '<div class="hand-empty">No cards in hand</div>'}</div>
      <div class="combat-side">
        <button class="btn btn-endturn" data-action="end-turn" ${combat.over ? 'disabled' : ''}>
          End Turn <kbd>E</kbd></button>
        <div class="pile-row">
          <div class="pile" title="Discard pile">${icon('discard')}<span>${combat.discardPile.length}</span><small>Discard</small></div>
          <div class="pile" title="Exhaust pile">${icon('exhaust')}<span>${combat.exhaustPile.length}</span><small>Exhaust</small></div>
        </div>
      </div>
    </div>
    <aside class="combat-log" aria-label="Combat log">${log}</aside>
  </section>`;
}

/** Post-battle rewards: gold, a 1-of-3 draft, maybe a potion or relic. */
export function rewardHtml(run, reward) {
  const cards = reward.cards.map((entry, i) =>
    cardHtml(entry, { action: 'draft', index: i })).join('');
  const relics = (reward.relics ?? []).map((relic, i) => `
    <button class="relic-choice" data-action="relic" data-index="${i}">
      ${relicArt(relic)}<strong>${esc(relic.name)}</strong><span>${esc(relic.text)}</span>
    </button>`).join('');
  return `<section class="screen reward-screen">
    <h2>${reward.title}</h2>
    <p class="reward-sub">${reward.subtitle}</p>
    <div class="reward-loot">
      ${reward.gold ? `<span class="loot-chip">${icon('coin')} +${reward.gold} gold</span>` : ''}
      ${reward.potion ? `<span class="loot-chip">${potionArt(POTION_BY_ID[reward.potion])}
        ${esc(POTION_BY_ID[reward.potion].name)}${reward.potionTaken ? '' : ' (potion belt full)'}</span>` : ''}
      ${reward.healed ? `<span class="loot-chip">${icon('heart')} +${reward.healed} HP</span>` : ''}
    </div>
    ${relics ? `<h3>Claim a relic</h3><div class="relic-choices">${relics}</div>` : ''}
    ${cards ? `<h3>Add a card to your deck (${run.deck.length} cards)</h3><div class="draft-row">${cards}</div>` : ''}
    <button class="btn ${cards || relics ? 'btn-ghost' : 'btn-primary'}" data-action="skip-reward">
      ${cards || relics ? 'Skip and climb on' : 'Climb on'}</button>
  </section>`;
}

/** The merchant: cards, relics, a potion, and card removal. */
export function shopHtml(run, shop) {
  const cards = shop.cards.map((item, i) => `
    <div class="shop-item${item.sold ? ' shop-sold' : ''}">
      ${cardHtml(item.entry, { action: item.sold ? null : 'buy-card', index: i, price: item.price,
        disabled: run.gold < item.price })}
      ${item.sold ? '<div class="sold-tag">Sold</div>' : ''}
    </div>`).join('');
  const relics = shop.relics.map((item, i) => `
    <button class="relic-choice shop-relic${item.sold ? ' shop-sold' : ''}"
      ${item.sold ? 'disabled' : `data-action="buy-relic" data-index="${i}"`}>
      ${relicArt(item.relic)}<strong>${esc(item.relic.name)}</strong>
      <span>${esc(item.relic.text)}</span>
      <span class="card-price">${icon('coin')} ${item.sold ? 'Sold' : item.price}</span>
    </button>`).join('');
  const potion = shop.potion && !shop.potion.sold ? `
    <button class="relic-choice shop-relic" data-action="buy-potion">
      ${potionArt(POTION_BY_ID[shop.potion.id])}<strong>${esc(POTION_BY_ID[shop.potion.id].name)}</strong>
      <span>${esc(POTION_BY_ID[shop.potion.id].text)}</span>
      <span class="card-price">${icon('coin')} ${shop.potion.price}</span>
    </button>` : '';
  return `<section class="screen shop-screen">
    <h2>The Ember Merchant</h2>
    <p class="reward-sub">"Everything burns eventually, friend. Buy before it does."
      You carry <strong>${run.gold} gold</strong>.</p>
    <div class="draft-row shop-cards">${cards}</div>
    <div class="relic-choices">${relics}${potion}</div>
    <div class="shop-actions">
      <button class="btn btn-ghost" data-action="shop-remove" ${run.gold < shop.removeCost ? 'disabled' : ''}>
        ${icon('exhaust')} Remove a card — ${shop.removeCost} gold</button>
      <button class="btn btn-primary" data-action="leave">Leave the shop</button>
    </div>
  </section>`;
}

/** Rest site: heal, or upgrade a card. */
export function restHtml(run, healAmount) {
  return `<section class="screen rest-screen">
    <div class="rest-fire">${icon('flame', 'rest-fire-icon')}</div>
    <h2>A Quiet Landing</h2>
    <p class="reward-sub">The fire here is almost friendly. Rest, or hone a sigil
      while the tower holds its breath. (HP ${run.hp}/${run.maxHp})</p>
    <div class="choice-row">
      <button class="choice-card" data-action="rest-heal">
        ${icon('heart', 'choice-icon')}<strong>Rest</strong>
        <span>Heal ${healAmount} HP</span></button>
      <button class="choice-card" data-action="rest-upgrade">
        ${icon('buff', 'choice-icon')}<strong>Hone a sigil</strong>
        <span>Upgrade a card in your deck</span></button>
    </div>
  </section>`;
}

/** Mystery-room event with narrative choices. */
export function eventHtml(event) {
  const choices = event.choices.map((choice, i) => `
    <button class="choice-card event-choice" data-action="event-choice" data-index="${i}">
      <strong>${esc(choice.label)}</strong><span>${esc(choice.detail)}</span>
    </button>`).join('');
  return `<section class="screen event-screen">
    <div class="event-sigil">${icon('question', 'event-icon')}</div>
    <h2>${esc(event.title)}</h2>
    <p class="event-body">${esc(event.body)}</p>
    <div class="choice-row">${choices}</div>
  </section>`;
}

/** Pick a card from the deck (upgrade / remove / duplicate flows). */
export function pickCardHtml(title, subtitle, entries, action) {
  const cards = entries.map((item) =>
    cardHtml(item.entry, { action, index: item.deckIndex })).join('');
  return `<section class="screen pick-screen">
    <h2>${esc(title)}</h2>
    <p class="reward-sub">${esc(subtitle)}</p>
    <div class="deck-grid">${cards || '<p>Nothing here can change.</p>'}</div>
    <button class="btn btn-ghost" data-action="cancel-pick">Back</button>
  </section>`;
}

/** End-of-run summary, win or lose. */
export function summaryHtml(run, won) {
  const deck = run.deck.map((entry) => cardHtml(entry)).join('');
  const relics = run.relics.length
    ? run.relics.map((id) => {
      const relic = RELIC_BY_ID[id];
      return `<span class="summary-relic" title="${esc(relic.text)}">${relicArt(relic)} ${esc(relic.name)}</span>`;
    }).join('')
    : '<span>None found</span>';
  return `<section class="screen summary-screen">
    <div class="summary-sigil">${icon(won ? 'star' : 'skull', 'summary-icon')}</div>
    <h2>${won ? 'The First Sigil is unmade' : 'The tower keeps another binder'}</h2>
    <p class="reward-sub">${won
      ? 'Dawn comes up through the smoke. The tower cools, floor by floor, behind you.'
      : `You fell on floor ${run.floor} of 15. The ash remembers the attempt.`}</p>
    <div class="summary-stats">
      <span><strong>${run.floor}</strong> floors climbed</span>
      <span><strong>${run.kills}</strong> foes unmade</span>
      <span><strong>${run.elitesSlain}</strong> elites slain</span>
      <span><strong>${run.cardsDrafted}</strong> cards drafted</span>
      <span><strong>${run.goldEarned}</strong> gold earned</span>
      <span>Seed <strong>${esc(run.seedText)}</strong></span>
    </div>
    <h3>Relics carried</h3>
    <div class="summary-relics">${relics}</div>
    <h3>Final deck (${run.deck.length})</h3>
    <div class="deck-grid deck-grid-small">${deck}</div>
    <button class="btn btn-primary btn-big" data-action="again">Climb again</button>
  </section>`;
}

/** Deck viewer overlay. */
export function deckOverlayHtml(run) {
  const sorted = [...run.deck].sort((a, b) =>
    cardView(a).name.localeCompare(cardView(b).name));
  const cards = sorted.map((entry) => cardHtml(entry)).join('');
  return `<div class="overlay" data-action="close-overlay">
    <div class="overlay-panel" role="dialog" aria-label="Your deck">
      <h2>Your deck (${run.deck.length} cards)</h2>
      <div class="deck-grid deck-grid-small">${cards}</div>
      <button class="btn btn-primary" data-action="close-overlay">Close</button>
    </div>
  </div>`;
}

/** Help overlay: rules and keyword glossary. */
export function helpOverlayHtml() {
  return `<div class="overlay" data-action="close-overlay">
    <div class="overlay-panel help-panel" role="dialog" aria-label="How to play">
      <h2>How to play Ashen Sigils</h2>
      <p>Climb 15 floors and defeat <strong>The First Sigil</strong>. Choose rooms on the
        map: battles draft new cards, elites guard relics, merchants sell power,
        rest sites heal or upgrade, and mystery rooms gamble.</p>
      <ul class="glossary">
        <li><strong>Energy</strong> — 3 per turn; cards cost what their orb shows.</li>
        <li><strong>Block</strong> — absorbs damage, then fades at your next turn.</li>
        <li><strong>Intent</strong> — the icon above an enemy is exactly what it will do.</li>
        <li><strong>Weak</strong> — deals 25% less damage. <strong>Vulnerable</strong> — takes 50% more.</li>
        <li><strong>Burn</strong> — damage at the start of the enemy turn, then a stack fades.</li>
        <li><strong>Strength / Dexterity</strong> — +damage / +block for the whole combat.</li>
        <li><strong>Exhaust</strong> — the card leaves this combat. <strong>Retain</strong> — it stays in hand.</li>
        <li><strong>Power</strong> — a lasting effect once played.</li>
      </ul>
      <p class="keys">Keys: <kbd>1</kbd>–<kbd>9</kbd> play card · <kbd>E</kbd> end turn ·
        <kbd>D</kbd> deck · <kbd>M</kbd> mute · <kbd>Esc</kbd> cancel / close</p>
      <button class="btn btn-primary" data-action="close-overlay">Back to the climb</button>
    </div>
  </div>`;
}
