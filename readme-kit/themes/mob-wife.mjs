import { x, t, style, rich, asset } from '../lib.mjs';
// Mob Wife: oxblood, cream and gold; leopard fur and croc leather; folders and spinning discs.
// Uses real image assets from assets/mob-wife (made by prepare-assets.mjs).
const A = (f) => asset('mob-wife', f);
const img = (f, x0, y0, w, h, extra = '') => `<image href="${A(f)}" x="${Math.round(x0)}" y="${Math.round(y0)}" width="${Math.round(w)}" height="${Math.round(h)}" preserveAspectRatio="xMidYMid slice" ${extra}/>`;
// A spinning disc: the case stays still, the disc rotates inside it.
const disc = (id, name, cx, cy, size, caseOn = true) => {
  const s = Math.round(size), x0 = Math.round(cx - s / 2), y0 = Math.round(cy - s / 2), d = Math.round(s * 0.84);
  return (caseOn ? `<rect x="${x0 + 4}" y="${y0 + 6}" width="${s}" height="${s}" fill="rgba(0,0,0,0.25)" />` + img(`${name}-case.jpg`, x0, y0, s, s) : '') +
    `<g id="${id}spin">${img(`${name}.png`, cx - d / 2, cy - d / 2, d, d)}</g>`;
};
const folder = (name, x0, y0, w, rot) => `<g transform="rotate(${rot} ${Math.round(x0 + w / 2)} ${Math.round(y0 + w * 0.4)})"><g opacity="0.25" transform="translate(5,7)"><rect x="${Math.round(x0 + 4)}" y="${Math.round(y0 + 6)}" width="${Math.round(w - 8)}" height="${Math.round(w * 0.74)}" rx="10" fill="#000" /></g>${img(name, x0, y0, w, w * 0.8)}</g>`;
const fade = (id, x0, w, h, color, dir = 1) => `<defs><linearGradient id="${id}f" x1="${dir > 0 ? 0 : 1}" y1="0" x2="${dir > 0 ? 1 : 0}" y2="0"><stop offset="0" stopColor="${color}" stopOpacity="1" /><stop offset="0.45" stopColor="${color}" stopOpacity="0" /></linearGradient></defs><rect x="${Math.round(x0)}" y="0" width="${Math.round(w)}" height="${h}" fill="url(#${id}f)" />`;

export default {
  id: 'mob-wife', needs: 'assets/mob-wife', label: 'Mob Wife',
  fonts: [
    { family: 'Playfair Display', pkg: '@fontsource/playfair-display', file: 'playfair-display-latin-700-normal.woff', weight: 700 },
    { family: 'Playfair Display', pkg: '@fontsource/playfair-display', file: 'playfair-display-latin-400-normal.woff', weight: 400 },
  ],
  headFont: 'Playfair Display',
  modes: {
    light: { heroBg: '#F3ECE3', cardBg: '#FBF7F1', border: 'rgba(90,15,20,0.16)', text: '#2A0A0D', muted: '#7A5A57', accent: '#7A1420', gold: '#A8834A', radius: 3,
      pillBg: '#7A1420', pillText: '#F6EDE2', pillBorder: '#7A1420', btnBg: '#5C0E17', btnText: '#F6EDE2' },
    dark: { heroBg: '#120607', cardBg: '#1B0A0C', border: 'rgba(201,164,106,0.22)', text: '#F3E9DC', muted: '#BFA69C', accent: '#C9A46A', gold: '#C9A46A', radius: 3,
      pillBg: 'rgba(201,164,106,0.10)', pillText: '#F3E9DC', pillBorder: 'rgba(201,164,106,0.45)', btnBg: '#5C0E17', btnText: '#F3E3C8' },
  },
  align: 'flex-start', displayScale: 0.86,
  hello: { text: "Ciao, I'm", style: { fontFamily: 'Playfair Display', fontWeight: 400, fontSize: 22, marginBottom: 2 } },
  zone: (w, h) => (w < 320 ? Math.round(h * 0.42) : w < 700 ? Math.round(w * 0.36) : Math.round(Math.min(w * 0.42, 340))),
  display: { fontFamily: 'Playfair Display', fontWeight: 700, letterSpacing: -1.5 },
  eyebrow: (tk) => ({ fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', color: tk.accent, fontWeight: 700 }),
  pill: (tk, s, size = 13) => x('div', { fontSize: size - 2, letterSpacing: 1.2, textTransform: 'uppercase', fontWeight: 700, color: tk.pillText, background: tk.pillBg, border: `1px solid ${tk.pillBorder}`, borderRadius: 2, padding: '6px 11px' }, t(s)),
  button: (tk, s) => x('div', { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', background: tk.btnBg, borderRadius: 2, border: `1px solid ${tk.gold}` },
    rich(s + ' ↗', { fontFamily: 'Playfair Display', fontSize: 16, fontWeight: 700, color: tk.btnText })),
  divider: (tk, i = 0) => x('div', { width: 840, height: 30, alignItems: 'center' },
    `<svg width="840" height="30"><rect x="0" y="9" width="840" height="12" fill="${tk.gold}" />${img(i % 2 ? 'leather-croc.jpg' : 'fur-leopard.jpg', 0, 10, 840, 10)}</svg>`),
  backdrop({ w, h, tk, id, variant }) {
    const kind = variant === 'hero' ? 'hero' : variant === 'strip' ? 'strip' : w < 320 ? 'tile' : w > 700 ? 'wide' : 'card';
    const n = +id.replace(/\D/g, '') || 0;
    let art = '';
    if (kind === 'hero') {
      art = img('fur-leopard.jpg', w * 0.56, 0, w * 0.44, h) + fade(id, w * 0.56, w * 0.44, h, tk.heroBg) +
        disc(id, 'disc-leopard', w * 0.755, h * 0.52, h * 0.7) +
        folder('folder-croc.png', w * 0.82, h * 0.42, 130, 10);
    } else if (kind === 'card') {
      art = img('leather-croc.jpg', w * 0.62, 0, w * 0.38, h) + fade(id, w * 0.62, w * 0.38, h, tk.cardBg) + folder('folder-leopard.png', w * 0.7, h * 0.3, 150, -8);
    } else if (kind === 'tile') {
      art = disc(id, ['disc-snow', 'disc-leopard', 'disc-flatlay'][n % 3], w - h * 0.16, h - h * 0.16, h * 0.72, false); // tucked into the corner
    } else if (kind === 'wide') {
      art = img('leather-croc.jpg', w * 0.66, 0, w * 0.34, h) + fade(id, w * 0.66, w * 0.34, h, tk.cardBg) + disc(id, 'disc-flatlay', w * 0.83, h * 0.5, Math.min(h * 0.8, 230));
    } else { // project-card header: material strip + the matching folder
      const leo = n % 2 === 0;
      art = img(leo ? 'fur-leopard.jpg' : 'leather-croc.jpg', 0, 0, w, h) + `<rect width="${w}" height="${h}" fill="rgba(0,0,0,0.12)" />` +
        folder(leo ? 'folder-croc.png' : 'folder-leopard.png', w - 96, 6, 78, leo ? 6 : -6);
    }
    const css = `@keyframes ${id}r{from{transform:rotate(0deg)}to{transform:rotate(360deg)}} #${id}spin{transform-box:fill-box;transform-origin:center;animation:${id}r 14s linear infinite;}`;
    return style(css) + `<svg width="${w}" height="${h}" style={{position:'absolute',top:0,left:0}}>${art}</svg>`;
  },
};
