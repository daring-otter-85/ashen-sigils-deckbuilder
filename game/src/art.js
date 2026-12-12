// Hand-drawn inline SVG art for Ashen Sigils: the binder, the tower's
// inhabitants, and the small icon set the interface uses. Everything is
// vector shapes and gradients — the game ships no image files at all.

const uid = (() => { let n = 0; return () => `g${++n}`; })();

function gradient(id, stops) {
  const inner = stops.map(([at, color]) => `<stop offset="${at}" stop-color="${color}"/>`).join('');
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${inner}</linearGradient>`;
}

/** Glowing eyes at (x,y) with the given spacing. */
function eyes(x, y, gap, color = '#ffd166', r = 3.2) {
  return `<circle cx="${x - gap}" cy="${y}" r="${r}" fill="${color}"/>
          <circle cx="${x + gap}" cy="${y}" r="${r}" fill="${color}"/>`;
}

/** A hooded robe body: the shared silhouette of the tower's servants. */
function robe(id, top, bottom, width = 46) {
  return `${gradient(id, [[0, top], [1, bottom]])}
    <path d="M100 18 C ${100 - width} 30 ${100 - width - 6} 92 ${100 - width - 12} 168
             L ${100 + width + 12} 168 C ${100 + width + 6} 92 ${100 + width} 30 100 18 Z"
          fill="url(#${id})"/>
    <ellipse cx="100" cy="52" rx="26" ry="30" fill="#120b10"/>
    <path d="M74 52 a26 30 0 0 1 52 0 l-6 -34 a30 22 0 0 0 -40 0 Z" fill="${top}"/>`;
}

const ENEMY_ART = {
  imp: (id) => `${gradient(id, [[0, '#7a2d3b'], [1, '#33121d']])}
    <path d="M62 70 L34 26 L74 44 Z" fill="#571f2c"/><path d="M138 70 L166 26 L126 44 Z" fill="#571f2c"/>
    <ellipse cx="100" cy="104" rx="44" ry="58" fill="url(#${id})"/>
    <circle cx="100" cy="58" r="34" fill="url(#${id})"/>
    <path d="M78 34 L66 8 L92 24 Z" fill="#e8c07a"/><path d="M122 34 L134 8 L108 24 Z" fill="#e8c07a"/>
    ${eyes(100, 56, 13, '#ffb703', 4)}
    <path d="M84 78 Q100 90 116 78 L110 88 L100 82 L90 88 Z" fill="#f4ead5"/>
    <path d="M60 150 Q100 132 140 150 L146 172 L54 172 Z" fill="#241016"/>`,

  hound: (id) => `${gradient(id, [[0, '#8a3b26'], [1, '#3a1a10']])}
    <ellipse cx="102" cy="122" rx="58" ry="36" fill="url(#${id})"/>
    <path d="M52 108 L14 92 L30 128 L58 134 Z" fill="url(#${id})"/>
    <path d="M30 96 L18 66 L44 88 Z" fill="#5d2817"/><path d="M56 92 L52 58 L74 84 Z" fill="#5d2817"/>
    ${eyes(38, 104, 8, '#ffcf56', 3.4)}
    <path d="M16 118 L34 122 L24 132 Z" fill="#f4ead5"/>
    <rect x="58" y="146" width="12" height="30" rx="5" fill="#4a2113"/>
    <rect x="128" y="146" width="12" height="30" rx="5" fill="#4a2113"/>
    <path d="M156 104 Q188 84 182 52 Q196 92 164 122 Z" fill="#c75b39"/>
    <path d="M70 92 Q100 74 132 92 L126 106 Q100 92 76 106 Z" fill="#e07a4a"/>`,

  acolyte: (id) => `${robe(id, '#4a3566', '#1d142e')}
    ${eyes(100, 54, 10, '#c9a7ff')}
    <circle cx="100" cy="104" r="13" fill="none" stroke="#c9a7ff" stroke-width="3"/>
    <path d="M100 94 L106 108 L94 108 Z" fill="#c9a7ff"/>
    <path d="M58 168 L66 108 L76 168 Z" fill="#2c1f45"/><path d="M142 168 L134 108 L124 168 Z" fill="#2c1f45"/>`,

  brute: (id) => `${gradient(id, [[0, '#6e5546'], [1, '#2e211a']])}
    <path d="M40 168 L48 84 Q50 40 100 36 Q150 40 152 84 L160 168 Z" fill="url(#${id})"/>
    <circle cx="100" cy="58" r="27" fill="#574134"/>
    <path d="M72 44 L58 20 L84 34 Z" fill="#d9c9a8"/><path d="M128 44 L142 20 L116 34 Z" fill="#d9c9a8"/>
    ${eyes(100, 56, 11, '#ff9e4f', 3.6)}
    <path d="M84 74 L116 74 L110 84 L90 84 Z" fill="#241812"/>
    <path d="M34 96 Q14 130 26 164 L48 160 Q42 128 52 104 Z" fill="#4a382b"/>
    <path d="M166 96 Q186 130 174 164 L152 160 Q158 128 148 104 Z" fill="#4a382b"/>
    <path d="M76 118 L92 132 L84 150 M118 108 L106 128 L122 144" stroke="#ff8c42" stroke-width="3" fill="none" stroke-linecap="round"/>`,

  wraith: (id) => `${gradient(id, [[0, '#5b7fa6'], [1, '#16283d']])}
    <path d="M100 14 C60 26 52 84 58 128 L70 112 L82 140 L96 116 L108 142 L120 114 L134 132
             C146 84 140 26 100 14 Z" fill="url(#${id})" opacity="0.94"/>
    <ellipse cx="100" cy="56" rx="24" ry="28" fill="#0b1622"/>
    ${eyes(100, 54, 10, '#aee2ff', 3.6)}
    <ellipse cx="100" cy="76" rx="6" ry="10" fill="#0b1622"/>
    <path d="M52 96 Q26 108 22 134 Q44 128 58 112 Z" fill="#41617f"/>
    <path d="M148 96 Q174 108 178 134 Q156 128 142 112 Z" fill="#41617f"/>`,

  golem: (id) => `${gradient(id, [[0, '#7d6a55'], [1, '#33291d']])}
    <rect x="52" y="58" width="96" height="104" rx="18" fill="url(#${id})"/>
    <rect x="72" y="18" width="56" height="48" rx="12" fill="#65543f"/>
    ${eyes(100, 42, 13, '#ffb703', 4)}
    <rect x="84" y="54" width="32" height="6" rx="3" fill="#241a10"/>
    <path d="M52 76 L22 150 L46 158 L62 96 Z" fill="#574634"/>
    <path d="M148 76 L178 150 L154 158 L138 96 Z" fill="#574634"/>
    <circle cx="100" cy="108" r="17" fill="#2a1c10"/>
    <circle cx="100" cy="108" r="10" fill="#ff8c42"/>
    <path d="M64 84 L84 100 M136 84 L118 98 M70 140 L90 128" stroke="#241a10" stroke-width="3" stroke-linecap="round"/>`,

  dancer: (id) => `${gradient(id, [[0, '#c7517d'], [1, '#4a1530']])}
    <path d="M100 60 C74 84 60 128 44 168 L156 168 C140 128 126 84 100 60 Z" fill="url(#${id})"/>
    <circle cx="100" cy="42" r="21" fill="#e8b48f"/>
    <path d="M78 40 a22 22 0 0 1 44 0 l-4 -20 a24 16 0 0 0 -36 0 Z" fill="#2b1020"/>
    ${eyes(100, 44, 8, '#2b1020', 2.6)}
    <path d="M84 76 Q40 58 26 22 Q58 44 92 62 Z" fill="#a53f68"/>
    <path d="M116 76 Q160 58 174 22 Q142 44 108 62 Z" fill="#a53f68"/>
    <circle cx="30" cy="20" r="6" fill="#ffd166"/><circle cx="170" cy="20" r="6" fill="#ffd166"/>
    <path d="M70 140 Q100 126 130 140" stroke="#ffd166" stroke-width="3" fill="none"/>`,

  priest: (id) => `${robe(id, '#8a5a24', '#3a2410')}
    ${eyes(100, 54, 10, '#ffd166')}
    <path d="M84 20 L100 2 L116 20 L110 34 L90 34 Z" fill="#e8c07a"/>
    <rect x="136" y="52" width="6" height="104" rx="3" fill="#6e4a1e"/>
    <circle cx="139" cy="42" r="13" fill="none" stroke="#ffd166" stroke-width="4"/>
    <path d="M78 118 h44 M100 100 v36" stroke="#ffd166" stroke-width="4" stroke-linecap="round"/>`,

  knight: (id) => `${gradient(id, [[0, '#5a6274'], [1, '#1e222e']])}
    <path d="M56 168 L62 92 Q64 60 100 58 Q136 60 138 92 L144 168 Z" fill="url(#${id})"/>
    <path d="M74 62 L78 22 Q100 8 122 22 L126 62 Q100 74 74 62 Z" fill="#454d60"/>
    <rect x="82" y="40" width="36" height="7" rx="3" fill="#0d0f16"/>
    ${eyes(100, 43, 10, '#ff6b4a', 2.8)}
    <path d="M100 10 Q126 0 140 16 Q118 22 104 30 Z" fill="#c75146"/>
    <path d="M140 84 L172 70 L176 128 Q158 148 142 140 Z" fill="#39404f" stroke="#8b95ab" stroke-width="3"/>
    <path d="M158 88 L160 124" stroke="#ff8c42" stroke-width="4" stroke-linecap="round"/>
    <path d="M62 88 L30 140 L40 148 L68 106 Z" fill="#aeb8cc"/>`,

  seraph: (id) => `${gradient(id, [[0, '#cfd6e4'], [1, '#5a6478']])}
    <path d="M84 70 Q30 40 16 4 Q58 22 92 52 Z" fill="#9aa6bd"/>
    <path d="M116 70 Q170 40 184 4 Q142 22 108 52 Z" fill="#9aa6bd"/>
    <path d="M88 96 Q44 84 28 56 Q66 66 94 82 Z" fill="#7c879e"/>
    <path d="M112 96 Q156 84 172 56 Q134 66 106 82 Z" fill="#7c879e"/>
    <path d="M100 52 C78 76 72 124 68 168 L132 168 C128 124 122 76 100 52 Z" fill="url(#${id})"/>
    <circle cx="100" cy="40" r="19" fill="#e8ddcb"/>
    <ellipse cx="100" cy="14" rx="17" ry="5" fill="none" stroke="#ffd166" stroke-width="3.5"/>
    ${eyes(100, 42, 7, '#3a2c18', 2.4)}
    <path d="M100 84 L108 104 L100 124 L92 104 Z" fill="#ffd166"/>`,

  titan: (id) => `${gradient(id, [[0, '#8a4a2e'], [1, '#2e1408']])}
    <path d="M30 168 L40 78 Q44 34 100 30 Q156 34 160 78 L170 168 Z" fill="url(#${id})"/>
    <circle cx="100" cy="56" r="26" fill="#6e3a22"/>
    ${eyes(100, 54, 11, '#ffd166', 4)}
    <path d="M82 72 Q100 82 118 72 L112 84 L88 84 Z" fill="#1c0d05"/>
    <path d="M52 100 L76 122 L62 148 M148 96 L126 120 L142 146 M100 96 L100 130" stroke="#ffb703" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M24 92 Q4 128 16 166 L40 162 Q34 126 44 100 Z" fill="#5d3018"/>
    <path d="M176 92 Q196 128 184 166 L160 162 Q166 126 156 100 Z" fill="#5d3018"/>`,

  thief: (id) => `${robe(id, '#2e6e5e', '#10291f', 40)}
    ${eyes(100, 54, 10, '#b8ffd9')}
    <path d="M74 66 Q100 80 126 66 L122 88 Q100 98 78 88 Z" fill="#17453a"/>
    <path d="M132 108 L168 84 L162 118 L140 128 Z" fill="#cfe3d8"/>
    <circle cx="66" cy="128" r="15" fill="#8a6a3b"/>
    <path d="M56 118 Q66 106 76 118" stroke="#e8c07a" stroke-width="4" fill="none"/>`,

  warden: (id) => `${gradient(id, [[0, '#7a3b2e'], [1, '#2a100c']])}
    <path d="M44 168 L52 84 Q56 40 100 36 Q144 40 148 84 L156 168 Z" fill="url(#${id})"/>
    <rect x="70" y="22" width="60" height="52" rx="10" fill="#4a241c"/>
    <rect x="80" y="34" width="8" height="30" rx="3" fill="#ffb703"/>
    <rect x="96" y="34" width="8" height="30" rx="3" fill="#ff8c42"/>
    <rect x="112" y="34" width="8" height="30" rx="3" fill="#ffb703"/>
    <path d="M30 100 L8 156 L34 162 L48 114 Z" fill="#3d1d16"/>
    <path d="M170 100 L192 156 L166 162 L152 114 Z" fill="#3d1d16"/>
    <circle cx="100" cy="118" r="20" fill="#1c0a06"/><circle cx="100" cy="118" r="12" fill="#ff6b35"/>`,

  twins: (id) => `${gradient(id, [[0, '#e07a4a'], [1, '#7a2d16']])}
    <path d="M64 168 C44 128 48 84 66 48 C84 84 88 128 76 168 Z" fill="url(#${id})"/>
    <path d="M136 168 C116 128 120 84 138 48 C156 84 160 128 148 168 Z" fill="url(#${id})"/>
    ${eyes(64, 92, 9, '#fff3d6', 3.4)}${eyes(136, 92, 9, '#fff3d6', 3.4)}
    <path d="M100 168 C88 140 90 116 100 96 C110 116 112 140 106 168 Z" fill="#ffb703"/>`,

  judge: (id) => `${robe(id, '#2b2f3a', '#0d0f14', 50)}
    ${eyes(100, 54, 10, '#e8ecf4', 3.4)}
    <path d="M76 30 L100 8 L124 30 L116 42 L84 42 Z" fill="#161a22" stroke="#8b95ab" stroke-width="2"/>
    <path d="M44 84 h112 M56 84 l-12 30 h24 Z M144 84 l-12 30 h24 Z" stroke="#c9d2e4" stroke-width="4" fill="none"/>
    <path d="M100 84 v52" stroke="#c9d2e4" stroke-width="4"/>
    <circle cx="100" cy="148" r="9" fill="#c75146"/>`,

  boss: (id) => `${gradient(id, [[0, '#3d2b5c'], [1, '#12081f']])}
    <path d="M100 6 L118 44 L162 30 L136 66 L182 78 L140 100 L168 140 L124 128 L118 172
             L100 138 L82 172 L76 128 L32 140 L60 100 L18 78 L64 66 L38 30 L82 44 Z"
          fill="url(#${id})" stroke="#8a6fd6" stroke-width="2.5"/>
    <circle cx="100" cy="92" r="40" fill="#1d1033" stroke="#c9a7ff" stroke-width="3"/>
    <circle cx="100" cy="92" r="24" fill="#ff6b35"/>
    <circle cx="100" cy="92" r="13" fill="#ffd166"/>
    ${eyes(100, 92, 0, '#fff7e0', 5)}
    <path d="M100 52 v-18 M100 132 v18 M60 92 h-18 M140 92 h18" stroke="#c9a7ff" stroke-width="4" stroke-linecap="round"/>`,
};

/** SVG markup for an enemy portrait, viewBox 0 0 200 180. */
export function enemyArt(art) {
  const draw = ENEMY_ART[art] ?? ENEMY_ART.imp;
  const shadow = '<ellipse cx="100" cy="172" rx="56" ry="7" fill="#000" opacity="0.38"/>';
  return `<svg viewBox="0 0 200 180" class="enemy-svg" aria-hidden="true">${shadow}${draw(uid())}</svg>`;
}

/** The binder: a cloaked sigil-smith with a burning brand. */
export function playerArt() {
  const id = uid();
  return `<svg viewBox="0 0 200 190" class="player-svg" aria-hidden="true">
    ${gradient(id, [[0, '#274156'], [1, '#0e1a26']])}
    <path d="M100 16 C58 28 48 96 40 182 L160 182 C152 96 142 28 100 16 Z" fill="url(#${id})"/>
    <ellipse cx="100" cy="54" rx="25" ry="29" fill="#0a0f16"/>
    <path d="M75 54 a25 29 0 0 1 50 0 l-5 -32 a28 20 0 0 0 -40 0 Z" fill="#33526e"/>
    ${eyes(100, 56, 9, '#ffd166', 3)}
    <path d="M62 120 Q100 104 138 120 L134 140 Q100 126 66 140 Z" fill="#b8532f"/>
    <circle cx="100" cy="112" r="12" fill="none" stroke="#ffb703" stroke-width="3.5"/>
    <path d="M100 103 L106 116 L94 116 Z" fill="#ffb703"/>
    <path d="M142 96 L168 44" stroke="#8a6a3b" stroke-width="7" stroke-linecap="round"/>
    <path d="M168 44 C156 30 160 14 172 4 C180 18 184 32 176 46 C172 52 162 52 168 44 Z" fill="#ff8c42"/>
    <path d="M170 38 C164 30 166 20 173 14 C178 24 178 33 174 40 Z" fill="#ffd166"/>
  </svg>`;
}

// ---------------------------------------------------------------------------
// Small interface icons, drawn on a 24x24 grid, stroke-based.
// ---------------------------------------------------------------------------
const ICON_PATHS = {
  sword: '<path d="M5 19 L16 8 M14 4 l6 6 -3 1 -4 -4 Z M4 14 l6 6 M3 21 l2 -2"/>',
  shield: '<path d="M12 3 l7 3 v6 c0 4 -3 7 -7 9 c-4 -2 -7 -5 -7 -9 V6 Z"/>',
  skull: '<path d="M12 3 a8 8 0 0 1 8 8 c0 3 -2 5 -4 6 v3 h-8 v-3 c-2 -1 -4 -3 -4 -6 a8 8 0 0 1 8 -8 Z"/><circle cx="9" cy="11" r="1.6"/><circle cx="15" cy="11" r="1.6"/>',
  flame: '<path d="M12 3 C9 8 6 10 6 14 a6 6 0 0 0 12 0 c0 -3 -2 -5 -3 -7 c-1 2 -2 3 -3 3 c0 -3 0 -5 0 -7 Z"/>',
  coin: '<circle cx="12" cy="12" r="8"/><path d="M12 7 v10 M15 9 c-1 -1 -5 -1 -5 1 c0 3 6 1 6 4 c0 2 -4 2 -6 0"/>',
  question: '<path d="M9 9 a3 3 0 1 1 4.5 2.6 c-1 .5 -1.5 1.2 -1.5 2.4"/><circle cx="12" cy="18" r="1.2"/>',
  chest: '<path d="M4 10 a8 5 0 0 1 16 0 Z M4 10 h16 v9 H4 Z M12 10 v5 M10 13 h4 v3 h-4 Z"/>',
  sigil: '<circle cx="12" cy="12" r="8"/><path d="M12 6 L17 16 H7 Z"/>',
  heart: '<path d="M12 20 C6 16 4 12.5 4 9.5 A4.5 4.5 0 0 1 12 7 a4.5 4.5 0 0 1 8 2.5 c0 3 -2 6.5 -8 10.5 Z"/>',
  energy: '<path d="M13 2 L5 13 h6 l-2 9 L18 10 h-6 Z"/>',
  deck: '<rect x="6" y="4" width="13" height="17" rx="2"/><path d="M4 7 v12 a2 2 0 0 0 2 2"/>',
  draw: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M12 8 l3 5 h-6 Z"/>',
  discard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 9 l6 6 M15 9 l-6 6"/>',
  exhaust: '<circle cx="12" cy="12" r="8"/><path d="M7 7 l10 10"/>',
  weak: '<path d="M6 4 v10 M6 14 l-3 -3 M6 14 l3 -3 M18 20 V10 M18 10 l-3 3 M18 10 l3 3"/>',
  vuln: '<path d="M12 3 v18 M12 21 l-4 -4 M12 21 l4 -4 M5 8 l14 0"/>',
  burn: '<path d="M12 3 C10 7 7 9 7 13 a5 5 0 0 0 10 0 c0 -2.5 -1.5 -4 -2.5 -6 c-.8 1.6 -1.6 2.4 -2.5 2.4 C12 6.6 12 4.8 12 3 Z"/>',
  strength: '<path d="M7 21 V9 a3 3 0 0 1 6 0 V6 a3 3 0 0 1 6 0 v7 a8 8 0 0 1 -8 8 Z"/>',
  thorns: '<path d="M12 21 V8 M12 12 L6 6 M12 15 l6 -6 M12 8 L9 3 M12 8 l3 -5"/>',
  regen: '<path d="M12 20 C7 16 5 13 5 10 a4 4 0 0 1 7 -2 a4 4 0 0 1 7 2 c0 3 -2 6 -7 10 Z M12 8 v6 M9 11 h6"/>',
  buff: '<path d="M12 20 V6 M12 6 L6 12 M12 6 l6 6"/>',
  hex: '<circle cx="12" cy="12" r="4"/><path d="M12 2 v4 M12 18 v4 M2 12 h4 M18 12 h4 M5 5 l3 3 M16 16 l3 3 M19 5 l-3 3 M8 16 l-3 3"/>',
  mend: '<path d="M12 5 v14 M5 12 h14"/>',
  sound: '<path d="M4 10 v4 h4 l6 5 V5 L8 10 Z M17 9 a4 4 0 0 1 0 6"/>',
  mute: '<path d="M4 10 v4 h4 l6 5 V5 L8 10 Z M17 9 l5 6 M22 9 l-5 6"/>',
  key: '<circle cx="8" cy="15" r="5"/><path d="M11 12 L20 3 M16 7 l3 3 M13 10 l2 2"/>',
  star: '<path d="M12 3 l2.7 5.6 L21 9.5 l-4.5 4.3 L17.6 20 L12 17 L6.4 20 L7.5 13.8 L3 9.5 l6.3 -0.9 Z"/>',
};

/** Inline SVG icon by name; inherits currentColor. */
export function icon(name, cls = 'icon') {
  const path = ICON_PATHS[name] ?? ICON_PATHS.sigil;
  return `<svg viewBox="0 0 24 24" class="${cls}" fill="none" stroke="currentColor"
    stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

/** Relic medallion: a coloured disc with a glyph. */
export function relicArt(relic) {
  const hues = {
    core: '#ff8c42', locket: '#9aa6bd', stone: '#b8a88a', boots: '#7fd6a4',
    vial: '#e05a6b', ash: '#ffd166', crown: '#a4c46a', feather: '#ffb703',
    seal: '#e8c07a', heart: '#ff7d9c', drum: '#d98a5a', glass: '#aee2ff',
    pocket: '#c9a7ff', ember: '#ff9e4f',
  };
  const glyphs = {
    core: 'flame', locket: 'shield', stone: 'sword', boots: 'buff',
    vial: 'heart', ash: 'coin', crown: 'thorns', feather: 'flame',
    seal: 'coin', heart: 'heart', drum: 'energy', glass: 'sigil',
    pocket: 'chest', ember: 'flame',
  };
  const color = hues[relic.icon] ?? '#ffd166';
  return `<span class="relic-medallion" style="--relic:${color}">${icon(glyphs[relic.icon] ?? 'sigil')}</span>`;
}

/** Potion flask with a coloured brew. */
export function potionArt(potion) {
  const colors = {
    'flask-red': '#e5484d', 'flask-blue': '#4a90d9', 'flask-green': '#46a758',
    'flask-orange': '#f76b15', 'flask-gold': '#ffb224', 'flask-pink': '#e93d82',
  };
  const color = colors[potion.icon] ?? '#e5484d';
  return `<svg viewBox="0 0 24 24" class="potion-svg" aria-hidden="true">
    <path d="M10 3 h4 M11 3 v5 l-4.5 8 a3.4 3.4 0 0 0 3 5 h5 a3.4 3.4 0 0 0 3 -5 L13 8 V3"
      fill="${color}33" stroke="${color}" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M8 15 h8 l1.2 2.2 a2.4 2.4 0 0 1 -2 3.6 h-6.4 a2.4 2.4 0 0 1 -2 -3.6 Z" fill="${color}"/>
    <circle cx="11" cy="17.5" r="1.1" fill="#ffffffaa"/><circle cx="14" cy="19" r="0.8" fill="#ffffffaa"/>
  </svg>`;
}
