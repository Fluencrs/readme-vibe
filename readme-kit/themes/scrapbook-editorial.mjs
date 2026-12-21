import { x, t, style, rich } from '../lib.mjs';
// Scrapbook Editorial: Scrapbook Y2K's motifs with grown-up type (fashion serif, elegant hand, clean typewriter).
// Scrapbook Y2K: paper notes, washi tape, clips & pins, animal-print stars and ribbons.
// Every motif is drawn as vector here (no copied artwork), so it ships cleanly in a public repo.
const r2 = (n) => Math.round(n * 10) / 10;
const starPts = (cx, cy, R, r, n = 5, rot = -90) => Array.from({ length: n * 2 }, (_, i) => {
  const a = ((rot + (i * 180) / n) * Math.PI) / 180, rad = i % 2 ? r : R;
  return `${r2(cx + rad * Math.cos(a))},${r2(cy + rad * Math.sin(a))}`;
}).join(' ');
// Animal-print patterns as SVG <pattern>s.
function patterns(id, tk) {
  const spots = [[6, 7], [24, 5], [15, 20], [33, 22], [5, 31], [24, 34]];
  const leo = (pid, base, ring, core) => `<pattern id="${pid}" width="38" height="40" patternUnits="userSpaceOnUse" patternTransform="scale(1.5)"><rect width="38" height="40" fill="${base}" />${spots.map(([sx, sy], i) =>
    `<ellipse cx="${sx}" cy="${sy}" rx="4.6" ry="3.6" fill="${core}" />` +
    [[-4.5, -1], [-1, -4.6], [4, -2.5], [4.2, 2.6], [-0.5, 4.6], [-4.4, 2.8]].filter((_, j) => (j + i) % 5 !== 0)
      .map(([dx, dy]) => `<ellipse cx="${sx + dx}" cy="${sy + dy}" rx="${i % 2 ? 1.9 : 2.2}" ry="1.5" fill="${ring}" />`).join('')).join('')}</pattern>`;
  const zebra = `<pattern id="${id}zb" width="16" height="44" patternUnits="userSpaceOnUse" patternTransform="rotate(18) scale(1.3)"><rect width="16" height="44" fill="#F7F4F0" /><path d="M2 0 C7 11 0 22 5 33 C7 38 5 41 4 44 L9 44 C11 37 9 30 10 22 C11 13 7 7 8 0 Z" fill="#1E1A1C" /></pattern>`;
  const snow = `<pattern id="${id}sn" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="scale(1.4)"><rect width="22" height="22" fill="#FBF8F4" /><ellipse cx="5" cy="6" rx="2.4" ry="1.6" fill="#1E1A1C" /><ellipse cx="15" cy="9" rx="1.6" ry="2.2" fill="#1E1A1C" /><ellipse cx="9" cy="17" rx="2.6" ry="1.5" fill="#1E1A1C" /><ellipse cx="19" cy="19" rx="1.4" ry="1.2" fill="#1E1A1C" /></pattern>`;
  const dots = `<pattern id="${id}dt" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="1.6" fill="${tk.halftone}" /></pattern>`;
  return leo(`${id}lp`, '#D8B07E', '#2B1F18', '#8A5A33') + leo(`${id}pl`, '#F9C6DA', '#3A2530', '#F27CB0') + zebra + snow + dots;
}
// One sticker star: fill, optional border and inner star, like the reference sheet.
function star(id, s, i) {
  const { cx, cy, R, kind, rot = 0 } = s;
  const pts = kind === 'burst' ? starPts(cx, cy, R, R * 0.55, 8, rot - 90) : starPts(cx, cy, R, R * 0.48, 5, rot - 90);
  const inner = (rr) => (kind === 'burst' ? starPts(cx, cy, rr, rr * 0.55, 8, rot - 90) : starPts(cx, cy, rr, rr * 0.48, 5, rot - 90));
  const sh = `<polygon points="${pts}" fill="rgba(40,20,30,0.18)" transform="translate(2.5,3)" />`;
  const map = {
    leopard: `<polygon points="${pts}" fill="url(#${id}lp)" />`,
    'pink-leopard': `<polygon points="${pts}" fill="#FF5FA8" /><polygon points="${inner(R * 0.72)}" fill="url(#${id}sn)" />`,
    zebra: `<polygon points="${pts}" fill="url(#${id}zb)" />`,
    'zebra-pink': `<polygon points="${pts}" fill="#FF5FA8" /><polygon points="${inner(R * 0.74)}" fill="url(#${id}zb)" />`,
    'leopard-heart': `<polygon points="${pts}" fill="url(#${id}lp)" /><polygon points="${inner(R * 0.42)}" fill="#F7A8C8" />`,
    'snow-pink': `<polygon points="${pts}" fill="url(#${id}sn)" /><polygon points="${inner(R * 0.62)}" fill="#F7A8C8" />`,
    burst: `<polygon points="${pts}" fill="#F7A8C8" /><polygon points="${inner(R * 0.75)}" fill="url(#${id}pl)" />`,
  };
  return `<g id="${id}st${i}">${sh}${map[kind === 'burst' ? 'burst' : s.fill]}</g>`;
}
const doodleStar = (cx, cy, R, ink) => `<polygon points="${starPts(cx, cy, R, R * 0.45)}" fill="none" stroke="${ink}" strokeWidth="1.6" strokeLinejoin="round" />`;
const tape = (x0, y0, w, h, rot, fill) => {
  const zig = (xx, dir) => Array.from({ length: 7 }, (_, i) => `${r2(xx + (i % 2 ? dir * 3 : 0))},${r2(y0 + (h * i) / 6)}`);
  return `<g transform="rotate(${rot} ${x0 + w / 2} ${y0 + h / 2})"><polygon points="${[...zig(x0, -1), ...zig(x0 + w, 1).reverse()].join(' ')}" fill="${fill}" /></g>`;
};
const paperclip = (x0, y0, rot, c = '#A6A8B3') => `<g transform="translate(${x0},${y0}) rotate(${rot})"><path d="M5 12 V40 a6 6 0 0 0 12 0 V7 a5 5 0 0 0 -10 0 V36 a2.5 2.5 0 0 0 5 0 V14" stroke="${c}" strokeWidth="2.2" fill="none" strokeLinecap="round" /></g>`;
const binder = (x0, y0, c) => `<g transform="translate(${x0},${y0})"><path d="M9 14 C9 -2 21 -6 23 8 M37 14 C37 -2 25 -6 23 8" stroke="#B9BBC4" strokeWidth="2.2" fill="none" /><path d="M2 14 H44 L40 34 H6 Z" fill="${c}" /><rect x="2" y="12" width="42" height="4" rx="1" fill="rgba(0,0,0,0.18)" /></g>`;
const pin = (x0, y0, c) => `<g transform="translate(${x0},${y0})"><ellipse cx="13" cy="22" rx="8" ry="3" fill="rgba(40,20,30,0.18)" /><circle cx="11" cy="11" r="9" fill="${c}" /><circle cx="8" cy="8" r="3" fill="rgba(255,255,255,0.6)" /></g>`;

const SETS = { // sticker placement per surface, as fractions of width/height
  hero: [{ x: 0.64, y: 0.3, R: 52, fill: 'leopard', rot: -12 }, { x: 0.8, y: 0.62, R: 68, fill: 'zebra-pink', rot: 10 }, { x: 0.94, y: 0.2, R: 44, kind: 'burst' }, { x: 0.66, y: 0.84, R: 34, fill: 'snow-pink', rot: 20 }, { x: 0.96, y: 0.86, R: 30, fill: 'leopard-heart', rot: -8 }],
  card: [{ x: 0.89, y: 0.74, R: 40, fill: 'pink-leopard', rot: 12 }, { x: 0.74, y: 0.9, R: 22, fill: 'zebra', rot: -14 }],
  tile: [{ x: 0.88, y: 0.8, R: 22, fill: 'leopard-heart', rot: 8 }],
  wide: [{ x: 0.93, y: 0.32, R: 46, kind: 'burst' }, { x: 0.83, y: 0.74, R: 32, fill: 'leopard', rot: 14 }],
};

export default {
  id: 'scrapbook-editorial', label: 'Scrapbook Editorial',
  fonts: [
    { family: 'DM Serif Display', pkg: '@fontsource/dm-serif-display', file: 'dm-serif-display-latin-400-normal.woff', weight: 400 },
    { family: 'Nothing You Could Do', pkg: '@fontsource/nothing-you-could-do', file: 'nothing-you-could-do-latin-400-normal.woff', weight: 400 },
    { family: 'Courier Prime', pkg: '@fontsource/courier-prime', file: 'courier-prime-latin-400-normal.woff', weight: 400 },
    { family: 'Courier Prime', pkg: '@fontsource/courier-prime', file: 'courier-prime-latin-700-normal.woff', weight: 700 },
  ],
  headFont: 'DM Serif Display', noteFont: 'Courier Prime',
  hello: { text: "hello, i'm", style: { fontFamily: 'Nothing You Could Do', fontSize: 24, fontWeight: 400, marginBottom: 4 } },
  modes: {
    light: { heroBg: '#EFE8E0', cardBg: '#FFFDF8', border: 'rgba(70,45,50,0.10)', text: '#26201F', muted: '#76676A', accent: '#E24E95', radius: 3,
      block: '#F6B9D1', halftone: 'rgba(226,78,149,0.28)', tape: 'rgba(246,168,201,0.78)', tape2: 'rgba(214,180,130,0.75)', ink: '#26201F' },
    dark: { heroBg: '#1C1719', cardBg: '#27201F', border: 'rgba(255,220,235,0.10)', text: '#FBEFF2', muted: '#C3AEB5', accent: '#FF7DBA', radius: 3,
      block: '#5A2A42', halftone: 'rgba(255,125,186,0.30)', tape: 'rgba(255,125,186,0.60)', tape2: 'rgba(214,180,130,0.55)', ink: '#FBEFF2' },
  },
  align: 'flex-start', displayScale: 1.05,
  zone: (w, h) => (w < 320 ? 66 : w < 700 ? Math.round(w * 0.22) : Math.round(Math.min(w * 0.4, 340))),
  display: { fontFamily: 'DM Serif Display', fontWeight: 400, letterSpacing: -1.5 },
  eyebrow: (tk) => ({ fontFamily: 'Nothing You Could Do', fontWeight: 400, fontSize: 18, color: tk.accent }),
  pill: (tk, s, size = 13) => x('div', { fontFamily: 'Courier Prime', fontSize: size, color: tk.text, background: tk.mode === 'dark' ? '#3A2F30' : '#FFFFFF', border: `1px solid ${tk.border}`, borderRadius: 2, padding: '5px 10px', boxShadow: '2px 2px 0 rgba(40,20,30,0.12)' }, t(s.toLowerCase())),
  button: (tk, s) => x('div', { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', background: tk.mode === 'dark' ? '#3A2F30' : '#FFFFFF', border: `1.5px solid ${tk.ink}`, borderRadius: 2, boxShadow: `3px 3px 0 ${tk.accent}` },
    rich(s + ' ↗', { fontFamily: 'DM Serif Display', fontSize: 17, fontWeight: 400, color: tk.text })),
  divider: (tk, i = 0) => {
    const fills = ['lp', 'pl', 'zb', 'sn'];
    return x('div', { width: 840, height: 30 }, `<svg width="840" height="30"><defs>${patterns('d', tk)}</defs><polygon points="0,5 840,1 837,26 3,29" fill="url(#d${fills[i % fills.length]})" /></svg>`);
  },
  backdrop({ w, h, tk, id, intensity = 1, variant }) {
    const kind = variant === 'hero' ? 'hero' : variant === 'strip' ? 'strip' : w < 320 ? 'tile' : w > 700 ? 'wide' : 'card';
    let art = '';
    if (kind === 'strip') { // project-card header = an animal-print ribbon
      const f = ['lp', 'zb', 'pl', 'sn'][+id.replace(/\D/g, '') % 4];
      art = `<rect width="${w}" height="${h}" fill="url(#${id}${f})" />` + tape(w - 70, 6, 56, 16, 8, tk.tape);
    } else {
      if (kind === 'hero') art += `<rect x="${r2(w * 0.62)}" y="0" width="${r2(w * 0.38)}" height="${h}" fill="${tk.block}" /><rect x="${r2(w * 0.62)}" y="0" width="${r2(w * 0.38)}" height="${h}" fill="url(#${id}dt)" />`;
      art += SETS[kind].map((s, i) => star(id, { ...s, cx: r2(w * s.x), cy: r2(h * s.y), kind: s.kind ?? 'star' }, i)).join('');
      if (kind === 'hero') art += doodleStar(w * 0.5, h * 0.12, 10, tk.ink) + doodleStar(w * 0.585, h * 0.5, 8, tk.ink) + tape(14, 8, 90, 20, -8, tk.tape) + pin(w * 0.86, 10, '#FF5FA8');
      if (kind === 'card') art += tape(w / 2 - 45, -4, 90, 22, -3, tk.tape) + paperclip(w - 40, -8, 8);
      if (kind === 'tile') art += binder(w - 62, 2, '#FF5FA8');
      if (kind === 'wide') art += tape(18, -4, 80, 20, -6, tk.tape2) + paperclip(w - 120, -8, -6) + doodleStar(w * 0.78, h * 0.25, 8, tk.ink);
    }
    const css = Array.from({ length: 5 }, (_, i) => `@keyframes ${id}w${i}{0%,100%{transform:rotate(0deg)}50%{transform:rotate(${i % 2 ? -4 : 4}deg)}} #${id}st${i}{transform-box:fill-box;transform-origin:center;animation:${id}w${i} ${4 + i}s ease-in-out infinite;}`).join(' ');
    return style(css) + `<svg width="${w}" height="${h}" style={{position:'absolute',top:0,left:0}}><defs>${patterns(id, tk)}</defs><g opacity="${intensity < 0.5 ? 1 : 1}">${art}</g></svg>`;
  },
};
