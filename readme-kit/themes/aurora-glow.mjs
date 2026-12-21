import { x, t, style, rich } from '../lib.mjs';
const orbPos = [[0.12, 0.25], [0.55, 0.85], [0.88, 0.2], [0.35, 0.05], [0.75, 0.7]];
export default {
  id: 'aurora-glow', label: 'Aurora Glow',
  modes: {
    light: { heroBg: '#FBFAFF', cardBg: '#FFFFFF', border: 'rgba(76,52,170,0.12)', text: '#16141F', muted: '#6E6A85', accent: '#6D4CFF', radius: 18,
      pillBg: 'rgba(109,76,255,0.07)', pillText: '#4A3AB0', pillBorder: 'rgba(109,76,255,0.20)',
      orbs: ['rgba(167,139,250,0.55)', 'rgba(253,176,130,0.55)', 'rgba(125,211,252,0.50)', 'rgba(244,164,214,0.45)', 'rgba(134,239,200,0.40)'] },
    dark: { heroBg: '#08080C', cardBg: '#0B0B12', border: 'rgba(140,110,255,0.22)', text: '#F4F3FA', muted: '#9C99B2', accent: '#B39DFF', radius: 18,
      pillBg: 'rgba(255,255,255,0.05)', pillText: '#DCD8EE', pillBorder: 'rgba(255,255,255,0.12)',
      orbs: ['rgba(110,20,210,0.72)', 'rgba(40,60,255,0.58)', 'rgba(0,150,255,0.42)', 'rgba(190,40,170,0.42)', 'rgba(0,190,200,0.30)'] },
  },
  display: { fontWeight: 700, letterSpacing: -2 },
  eyebrow: (tk) => ({ fontSize: 12, letterSpacing: 4, color: tk.muted, textTransform: 'uppercase' }),
  pill: (tk, s, size = 13) => x('div', { fontSize: size, color: tk.pillText, background: tk.pillBg, border: `1px solid ${tk.pillBorder}`, borderRadius: 999, padding: '6px 14px' }, t(s)),
  button: (tk, s) => x('div', { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', background: tk.cardBg, border: `1.5px solid ${tk.accent}`, borderRadius: 999 }, rich(s + ' ↗', { fontSize: 14, fontWeight: 700, color: tk.text })),
  backdrop({ w, h, tk, id, intensity = 1 }) {
    const r = Math.max(w, h) * 0.42;
    const defs = tk.orbs.map((c, i) => `<radialGradient id="${id}g${i}" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="${c}" /><stop offset="70%" stopColor="${c.replace(/[\d.]+\)$/, '0)')}" /></radialGradient>`).join('');
    const orbs = tk.orbs.map((_, i) => `<ellipse id="${id}o${i}" cx="${Math.round(w * orbPos[i][0])}" cy="${Math.round(h * orbPos[i][1])}" rx="${Math.round(r)}" ry="${Math.round(r * 0.8)}" fill="url(#${id}g${i})" />`).join('');
    const css = tk.orbs.map((_, i) => `@keyframes ${id}k${i}{0%,100%{transform:translateX(0px)}50%{transform:translateX(${(i % 2 ? -1 : 1) * Math.round(w * 0.18)}px)}} #${id}o${i}{animation:${id}k${i} ${9 + i * 2}s ease-in-out infinite;}`).join(' ');
    return style(css) + `<svg width="${w}" height="${h}" style={{position:'absolute',top:0,left:0}}><defs>${defs}</defs><g opacity="${intensity}">${orbs}</g></svg>`;
  },
};
