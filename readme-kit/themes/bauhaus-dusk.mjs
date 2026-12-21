import { x, t, style, rich } from '../lib.mjs';
export default {
  id: 'bauhaus-dusk', label: 'Bauhaus Dusk',
  modes: {
    light: { heroBg: '#F4EEE3', cardBg: '#FFFBF4', border: 'rgba(30,27,46,0.14)', text: '#1E1B2E', muted: '#6B6478', accent: '#6C5CE7', radius: 6,
      shapes: ['#6C5CE7', '#F2B27E', '#CDB8F5', '#2B2550'], pillBg: '#1E1B2E', pillText: '#F4EEE3' },
    dark: { heroBg: '#141126', cardBg: '#1C1833', border: 'rgba(244,238,227,0.12)', text: '#F4EEE3', muted: '#A9A1BF', accent: '#9B8CFA', radius: 6,
      shapes: ['#7B6CF0', '#F2B27E', '#B9A3F0', '#2E2758'], pillBg: '#F4EEE3', pillText: '#141126' },
  },
  display: { fontWeight: 700, letterSpacing: -1, textTransform: 'uppercase' },
  eyebrow: (tk) => ({ fontSize: 12, letterSpacing: 3, color: tk.accent, textTransform: 'uppercase', fontWeight: 700 }),
  pill: (tk, s, size = 13) => x('div', { fontSize: size - 1, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: tk.pillText, background: tk.pillBg, borderRadius: 3, padding: '6px 12px' }, t(s)),
  button: (tk, s) => x('div', { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', background: tk.pillBg, borderRadius: 4, borderBottom: `4px solid ${tk.shapes[1]}` }, rich(s + ' →', { fontSize: 13, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: tk.pillText })),
  align: 'flex-start', displayScale: 0.8,
  zone: (w, h) => (w < 320 ? Math.round(h * 0.45) : Math.round(Math.min(w * (w < 700 ? 0.3 : 0.4), h * 1.25))),
  backdrop({ w, h, tk, id, intensity = 1 }) {
    const [a, b, c, d] = tk.shapes;
    let shapes;
    if (w < 320) { // small tiles: one quiet corner motif
      const r = Math.round(h * 0.45);
      shapes = `<circle id="${id}s0" cx="${w}" cy="0" r="${r}" fill="${b}" /><rect x="${w - Math.round(r * 0.45)}" y="${h - Math.round(r * 0.9)}" width="${Math.round(r * 0.45)}" height="${Math.round(r * 0.9)}" fill="${a}" />`;
    } else { // composition kept inside a right-hand zone so text stays clear
      const Z = Math.round(Math.min(w * (w < 700 ? 0.3 : 0.4), h * 1.25)), x0 = w - Z, hr = Math.round(Z * 0.3), cr = Math.round(Math.min(Z * 0.34, h * 0.55));
      shapes = [
        `<path id="${id}s1" d="M ${x0 + Z * 0.42 - hr} 0 A ${hr} ${hr} 0 0 0 ${x0 + Z * 0.42 + hr} 0 Z" fill="${c}" />`,
        `<circle id="${id}s0" cx="${Math.round(x0 + Z * 0.28)}" cy="${h}" r="${cr}" fill="${b}" />`,
        `<rect x="${Math.round(w - Z * 0.3)}" y="${Math.round(h * 0.42)}" width="${Math.round(Z * 0.3)}" height="${Math.round(h * 0.58)}" fill="${a}" />`,
        `<polygon id="${id}s3" points="${x0 + Z * 0.38},${h} ${x0 + Z * 0.56},${h} ${x0 + Z * 0.92},${h * 0.18} ${x0 + Z * 0.74},${h * 0.18}" fill="${d}" />`,
        ...(h > 100 ? Array.from({ length: 8 }, (_, i) => `<circle cx="${Math.round(w - Z * 0.22) + (i % 4) * 12}" cy="${Math.round(h * 0.1) + Math.floor(i / 4) * 12}" r="2.5" fill="${a}" />`) : []),
      ].join('');
    }
    const css = `@keyframes ${id}a{0%,100%{transform:translateY(0px)}50%{transform:translateY(-${Math.round(h * 0.08)}px)}} @keyframes ${id}b{0%,100%{transform:translateX(0px)}50%{transform:translateX(-${Math.round(h * 0.1)}px)}} #${id}s0{animation:${id}a 7s ease-in-out infinite;} #${id}s3{animation:${id}b 9s ease-in-out infinite;} #${id}s1{animation:${id}b 11s ease-in-out infinite reverse;}`;
    return style(css) + `<svg width="${w}" height="${h}" style={{position:'absolute',top:0,left:0}}><g opacity="${intensity}">${shapes}</g></svg>`;
  },
};
