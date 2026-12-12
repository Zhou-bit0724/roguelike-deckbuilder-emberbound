// Hand-drawn inline SVG art: the ember sprite and the tide-things it faces.
const DEFS = `<defs>
<radialGradient id="g-ember" cx="42%" cy="34%"><stop offset="0%" stop-color="#fff3c4"/><stop offset="45%" stop-color="#ffb35c"/><stop offset="100%" stop-color="#ff5d2e"/></radialGradient>
<radialGradient id="g-teal" cx="42%" cy="32%"><stop offset="0%" stop-color="#b8fff4"/><stop offset="55%" stop-color="#2fd4c4"/><stop offset="100%" stop-color="#0e6b7a"/></radialGradient>
<radialGradient id="g-ghost" cx="45%" cy="30%"><stop offset="0%" stop-color="#dff6ff"/><stop offset="60%" stop-color="#7fc4e8"/><stop offset="100%" stop-color="#2a5a8a"/></radialGradient>
<radialGradient id="g-deep" cx="45%" cy="30%"><stop offset="0%" stop-color="#5d7fe8"/><stop offset="100%" stop-color="#16294f"/></radialGradient>
<linearGradient id="g-shell" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#cfe8d8"/><stop offset="100%" stop-color="#4a7a5c"/></linearGradient>
</defs>`;

export function heroArt(size = 190) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-label="Ember sprite">${DEFS}
  <ellipse cx="100" cy="182" rx="46" ry="10" fill="#000" opacity=".35"/>
  <path d="M100 14 C126 52 148 78 148 116 a48 48 0 1 1 -96 0 C52 78 74 52 100 14Z" fill="url(#g-ember)"/>
  <path d="M100 58 C114 82 126 96 126 120 a26 26 0 1 1 -52 0 C74 96 86 82 100 58Z" fill="#ffe9b0" opacity=".85"/>
  <circle cx="84" cy="118" r="7" fill="#3a1e08"/><circle cx="116" cy="118" r="7" fill="#3a1e08"/>
  <circle cx="86.5" cy="115.5" r="2.4" fill="#fff"/><circle cx="118.5" cy="115.5" r="2.4" fill="#fff"/>
  <path d="M90 134 Q100 142 110 134" stroke="#3a1e08" stroke-width="4" fill="none" stroke-linecap="round"/>
  <circle cx="68" cy="130" r="8" fill="#ff8a5c" opacity=".65"/><circle cx="132" cy="130" r="8" fill="#ff8a5c" opacity=".65"/>
  <path d="M54 122 Q34 112 30 94" stroke="#ff8a3d" stroke-width="9" fill="none" stroke-linecap="round"/>
  <path d="M146 122 Q168 108 170 88" stroke="#ff8a3d" stroke-width="9" fill="none" stroke-linecap="round"/>
  <circle cx="172" cy="80" r="10" fill="url(#g-teal)"/><rect x="166" y="62" width="12" height="9" rx="3" fill="#8a5a2a"/>
  <path d="M78 176 l-6 12 M122 176 l6 12" stroke="#ff8a3d" stroke-width="9" stroke-linecap="round"/>
  </svg>`;
}

const ENEMY_ART = {
  wraith: `<ellipse cx="100" cy="184" rx="44" ry="9" fill="#000" opacity=".35"/>
    <path d="M100 22 a52 56 0 0 1 52 56 v74 l-17 -16 -17 18 -18 -18 -17 18 -17 -18 -18 16 v-74 a52 56 0 0 1 52 -56Z" fill="url(#g-ghost)" opacity=".95"/>
    <circle cx="80" cy="86" r="9" fill="#0b2742"/><circle cx="120" cy="86" r="9" fill="#0b2742"/>
    <circle cx="83" cy="83" r="3" fill="#b8fff4"/><circle cx="123" cy="83" r="3" fill="#b8fff4"/>
    <ellipse cx="100" cy="118" rx="11" ry="16" fill="#0b2742"/>
    <path d="M50 108 Q26 96 20 74 M150 108 Q174 96 180 74" stroke="#7fc4e8" stroke-width="11" fill="none" stroke-linecap="round"/>`,
  fish: `<ellipse cx="100" cy="182" rx="50" ry="9" fill="#000" opacity=".35"/>
    <path d="M28 116 Q70 62 138 78 Q176 88 178 116 Q176 146 138 156 Q70 172 28 116Z" fill="url(#g-deep)"/>
    <path d="M34 116 L6 84 Q22 116 6 150Z" fill="#2a5a8a"/>
    <path d="M96 76 Q104 40 140 34" stroke="#7fc4e8" stroke-width="5" fill="none"/>
    <circle cx="146" cy="32" r="15" fill="url(#g-ember)"/><circle cx="146" cy="32" r="26" fill="#ffb35c" opacity=".25"/>
    <circle cx="140" cy="104" r="10" fill="#fff"/><circle cx="143" cy="104" r="5" fill="#0b2742"/>
    <path d="M150 130 Q166 122 176 130 L164 138 L172 146 Q158 150 148 142Z" fill="#dff6ff"/>
    <path d="M84 150 Q96 172 120 168 Q104 152 96 140Z" fill="#2fd4c4" opacity=".8"/>`,
  knight: `<ellipse cx="100" cy="186" rx="48" ry="9" fill="#000" opacity=".4"/>
    <path d="M52 178 V84 a48 48 0 0 1 96 0 V178Z" fill="url(#g-shell)"/>
    <path d="M52 108 H148 M58 140 H142" stroke="#33543f" stroke-width="5"/>
    <circle cx="72" cy="66" r="9" fill="#e8f4e4"/><circle cx="126" cy="58" r="11" fill="#e8f4e4"/><circle cx="100" cy="46" r="8" fill="#e8f4e4"/>
    <rect x="72" y="88" width="56" height="12" rx="6" fill="#12291c"/>
    <circle cx="88" cy="94" r="4" fill="#ffd35c"/><circle cx="112" cy="94" r="4" fill="#ffd35c"/>
    <path d="M148 96 L186 40 M186 40 l-16 2 M186 40 l-4 16" stroke="#c9d6e2" stroke-width="7" stroke-linecap="round"/>
    <path d="M40 110 a30 36 0 0 0 0 62 l14 -8 V118Z" fill="#8a5a2a" stroke="#5c3a16" stroke-width="4"/>`,
  eel: `<ellipse cx="100" cy="184" rx="52" ry="9" fill="#000" opacity=".35"/>
    <path d="M36 168 Q20 110 66 96 Q116 82 104 48 Q96 22 128 18" stroke="url(#g-teal)" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path d="M36 168 Q20 110 66 96 Q116 82 104 48" stroke="#b8fff4" stroke-width="8" fill="none" stroke-linecap="round" opacity=".55"/>
    <circle cx="136" cy="20" r="19" fill="#0e6b7a"/><circle cx="142" cy="16" r="5" fill="#ffe9b0"/>
    <path d="M150 28 l14 6 -14 6Z" fill="#dff6ff"/>
    <path d="M58 128 l-16 -12 M84 104 l-10 -18" stroke="#ffd35c" stroke-width="5" stroke-linecap="round"/>`,
  gull: `<ellipse cx="100" cy="184" rx="42" ry="9" fill="#000" opacity=".35"/>
    <path d="M100 74 Q34 30 12 58 Q48 74 66 96Z" fill="#cfe6f5"/><path d="M100 74 Q166 30 188 58 Q152 74 134 96Z" fill="#cfe6f5"/>
    <ellipse cx="100" cy="122" rx="38" ry="50" fill="#eef7fd"/>
    <circle cx="100" cy="66" r="27" fill="#fff"/>
    <circle cx="90" cy="62" r="5" fill="#0b2742"/><circle cx="110" cy="62" r="5" fill="#0b2742"/>
    <path d="M88 76 L100 98 L112 76Z" fill="#ffb35c"/>
    <path d="M84 170 v14 M116 170 v14" stroke="#ffb35c" stroke-width="6" stroke-linecap="round"/>`,
  keeper: `<ellipse cx="100" cy="188" rx="52" ry="10" fill="#000" opacity=".45"/>
    <path d="M58 186 L68 84 a32 36 0 0 1 64 0 L142 186Z" fill="#1c3a2e"/>
    <path d="M68 84 a32 36 0 0 1 64 0 l4 26 H64Z" fill="#12291c"/>
    <circle cx="100" cy="78" r="24" fill="url(#g-ghost)"/>
    <circle cx="91" cy="76" r="4.5" fill="#0b2742"/><circle cx="109" cy="76" r="4.5" fill="#0b2742"/>
    <path d="M88 94 Q100 88 112 94" stroke="#0b2742" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M62 44 h76 l-8 -20 H70Z" fill="#0e2a1e"/><rect x="58" y="42" width="84" height="8" rx="4" fill="#0e2a1e"/>
    <path d="M140 110 Q172 104 176 132" stroke="#1c3a2e" stroke-width="13" fill="none" stroke-linecap="round"/>
    <rect x="162" y="128" width="28" height="36" rx="5" fill="#8a5a2a"/><circle cx="176" cy="146" r="10" fill="url(#g-ember)"/>
    <circle cx="176" cy="146" r="20" fill="#ffb35c" opacity=".3"/>`,
  leviathan: `<ellipse cx="100" cy="188" rx="66" ry="10" fill="#000" opacity=".5"/>
    <path d="M26 138 L2 96 Q34 104 44 122 L8 158 Q28 156 40 150Z" fill="#2a5a8a"/>
    <path d="M14 150 Q30 62 104 44 Q172 28 190 84 Q196 132 150 158 Q76 190 14 150Z" fill="url(#g-deep)"/>
    <path d="M58 66 L84 96 L62 104 L88 128 M118 54 L132 84 L112 90" stroke="#b8fff4" stroke-width="3.5" fill="none" opacity=".65"/>
    <path d="M44 158 Q30 180 8 178 Q28 168 34 150Z" fill="#2fd4c4" opacity=".8"/>
    <path d="M30 146 Q90 172 156 148 Q92 186 30 146Z" fill="#7fc4e8" opacity=".7"/>
    <path d="M52 52 L74 14 L92 48 M104 42 L132 8 L142 46" fill="#2fd4c4" opacity=".85"/>
    <circle cx="150" cy="88" r="13" fill="#ffe9b0"/><circle cx="154" cy="88" r="6" fill="#0b2742"/>
    <path d="M118 128 Q154 112 188 126 L172 140 L186 148 Q148 160 120 144Z" fill="#dff6ff"/>
    <path d="M60 96 a9 9 0 1 0 .1 0 M96 74 a7 7 0 1 0 .1 0" fill="#b8fff4" opacity=".8"/>`,
};

export function enemyArt(kind, size = 190) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 200" role="img">${DEFS}${ENEMY_ART[kind] || ENEMY_ART.wraith}</svg>`;
}

// Small card glyphs, drawn as simple bold shapes in a 60x60 box.
const GLYPHS = {
  spark: 'M32 4 L14 34 H28 L22 56 L46 24 H32Z', flame: 'M30 4 C40 18 48 26 48 40 a18 18 0 1 1 -36 0 C12 26 20 18 30 4Z',
  veil: 'M30 4 L50 12 V30 C50 44 41 52 30 57 C19 52 10 44 10 30 V12Z', dart: 'M6 54 L44 16 L54 6 L50 22 L22 50Z',
  wave: 'M4 38 Q16 22 28 38 T52 38 V52 H4Z', fan: 'M30 54 L8 18 A30 30 0 0 1 52 18Z',
  lantern: 'M20 12 H40 V48 H20Z M24 6 H36', drop: 'M30 4 C38 20 46 28 46 40 a16 16 0 1 1 -32 0 C14 28 22 20 30 4Z',
  wick: 'M30 6 C36 16 42 22 42 34 a12 12 0 1 1 -24 0 C18 22 24 16 30 6Z M26 46 H34 V56 H26Z',
  wall: 'M8 14 H52 V52 H8Z M8 27 H52 M8 40 H52 M22 14 V27 M38 27 V40 M22 40 V52',
  flare: 'M30 4 L36 22 L54 16 L42 30 L56 40 L38 40 L42 56 L30 44 L18 56 L22 40 L4 40 L18 30 L6 16 L24 22Z',
  rain: 'M12 10 l6 10 M30 6 l6 10 M46 10 l6 10 M16 30 l6 10 M36 30 l6 10 M26 46 l6 10',
  draft: 'M8 22 H38 a10 10 0 1 0 -10 -12 M6 38 H46 a10 10 0 1 1 -10 12',
  hammer: 'M36 6 L54 24 L42 36 L24 18Z M28 30 L10 52 L4 46 L22 24Z',
  wind: 'M6 24 H36 a9 9 0 1 0 -9 -11 M4 40 H44 a9 9 0 1 1 -9 11',
  ward: 'M30 4 L50 12 V30 C50 44 41 52 30 57 C19 52 10 44 10 30 V12Z M30 16 V44 M20 26 H40',
  heart: 'M30 54 C10 38 6 26 14 16 C21 8 30 12 30 20 C30 12 39 8 46 16 C54 26 50 38 30 54Z',
  drown: 'M4 44 Q16 30 28 44 T52 44 V56 H4Z M30 6 v22 M20 18 l10 12 10 -12',
  aegis: 'M30 4 L52 14 V32 C52 46 42 53 30 58 C18 53 8 46 8 32 V14Z M30 14 L42 20 V32 C42 41 37 46 30 49 C23 46 18 41 18 32 V20Z',
  coals: 'M14 44 a10 10 0 1 1 8 -16 a12 12 0 1 1 14 6 a10 10 0 1 1 -6 14Z',
  beam: 'M28 56 L34 56 L52 8 L40 4 L30 34 L20 4 L8 8Z',
  inferno: 'M30 2 C44 20 54 30 54 42 a24 24 0 1 1 -48 0 C6 30 16 20 30 2Z',
  phoenix: 'M30 54 C22 38 24 24 34 12 L30 26 C40 18 48 20 52 14 C52 32 44 46 30 54Z M12 30 C16 42 22 50 30 54 C20 52 12 44 12 30Z',
  shatter: 'M30 4 L36 22 L54 14 L42 30 L56 42 L38 40 L40 56 L30 42 L18 56 L21 39 L4 42 L18 29 L6 15 L24 22Z',
  mirror: 'M30 6 a20 24 0 1 0 .1 0 M30 14 a12 16 0 1 0 .1 0',
  ash: 'M14 50 Q30 34 46 50 L42 56 H18Z M24 34 q-6 -12 2 -22 M38 34 q6 -12 -2 -22',
  key: 'M22 38 a14 14 0 1 1 10 -20 L52 38 L44 46 L38 40 L32 46Z',
  lamp: 'M20 16 H40 L46 52 H14Z M24 8 H36', pearl: 'M30 12 a18 18 0 1 0 .1 0',
  charm: 'M30 6 C40 20 46 28 46 38 a16 16 0 1 1 -32 0 C14 28 20 20 30 6Z',
  slipper: 'M10 44 Q30 44 44 30 L52 44 Q52 52 42 52 H14Z', coin: 'M30 8 a22 22 0 1 0 .1 0 M30 20 v20 M22 26 h16 M22 34 h16',
  crown: 'M8 46 L12 18 L26 32 L30 12 L36 32 L50 18 L54 46Z',
};
export function glyph(name, size = 54, color = '#8a3a10') {
  const d = GLYPHS[name] || GLYPHS.spark;
  return `<svg width="${size}" height="${size}" viewBox="0 0 60 60"><path d="${d}" fill="${color}" opacity=".88"/></svg>`;
}
export function lighthouseArt(size = 150) {
  return `<svg width="${size}" height="${size * 1.5}" viewBox="0 0 120 180">${DEFS}
  <path d="M38 178 L48 52 H72 L82 178Z" fill="#dff6ff"/>
  <path d="M44 132 L76 132 L79 156 L41 156Z M47 84 L73 84 L75 106 L45 106Z" fill="#ff5d2e"/>
  <rect x="42" y="34" width="36" height="20" rx="3" fill="#0b2742"/>
  <circle cx="60" cy="44" r="9" fill="url(#g-ember)"/>
  <path d="M42 34 L60 16 L78 34Z" fill="#0b2742"/>
  <path d="M69 40 L118 24 V58 L69 50Z" fill="#ffe9b0" opacity=".35"/>
  <path d="M51 40 L2 24 V58 L51 50Z" fill="#ffe9b0" opacity=".22"/>
  <rect x="53" y="158" width="14" height="20" rx="6" fill="#0b2742"/></svg>`;
}
