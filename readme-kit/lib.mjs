// Tiny helpers that write JSX strings for readme-aura blocks.
export const t = (s) => `{${JSON.stringify(String(s))}}`;
export function x(tag, style = {}, ...kids) {
  const st = ['div', 'span'].includes(tag) ? { display: 'flex', ...style } : style;
  return `<${tag} style={${JSON.stringify(st)}}>${kids.flat(Infinity).filter(Boolean).join('')}</${tag}>`;
}
export const style = (css) => `<style>${t(css)}</style>`;
// A positioned box with the theme's art behind its content.
export function panel(theme, tk, { w, h, id, art = 1, variant = 'card', pad = 32, align = 'flex-start', justify = 'center', extra = {} }, ...kids) {
  return x('div', {
    width: w, height: h, position: 'relative', overflow: 'hidden',
    background: variant === 'hero' ? tk.heroBg : tk.cardBg,
    border: `1px solid ${tk.border}`, borderRadius: tk.radius, ...extra,
  },
    art ? theme.backdrop({ w, h, tk, id, intensity: art, variant }) : '',
    x('div', { position: 'absolute', top: 0, left: 0, width: w, height: h, padding: pad, flexDirection: 'column', alignItems: align, justifyContent: justify }, ...kids),
  );
}
export const pills = (theme, tk, items, size = 13, justify = 'center') => x('div', { flexWrap: 'wrap', gap: 8, justifyContent: justify }, items.map((s) => theme.pill(tk, s, size)));
// Arrows aren't in the bundled Inter subset, so draw them.
const ARROWS = { '→': 'M2 8h11M9 4l4 4-4 4', '↗': 'M4 12L12 4M6 4h6v6' };
// readme-aura drops nested viewBox, so scale the path numbers ourselves.
export const arrow = (ch, color, size) => {
  const k = size / 16, d = ARROWS[ch].replace(/-?\d+(\.\d+)?/g, (n) => +(n * k).toFixed(2));
  return `<svg width="${size}" height="${size}"><path d="${d}" stroke="${color}" strokeWidth="${Math.max(1.5, 2 * k).toFixed(2)}" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>`;
};
export function rich(s, st) {
  const size = Math.round((st.fontSize || 14) * 0.85);
  const bits = String(s).split(/([→↗])/).filter((b) => b.trim() !== '' || b === ' ').map((b) => (ARROWS[b] ? arrow(b, st.color, size) : x('span', {}, t(b.trim()))));
  return x('div', { alignItems: 'center', gap: Math.round(size * 0.4), ...st }, bits);
}
// Theme image assets (assets/<theme>/<file>) embedded as data URIs, so the SVG stays self-contained.
import { readFileSync, existsSync } from 'node:fs';
const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' }; // the renderer can't decode WebP
const assetCache = {};
export function asset(themeId, file) {
  const p = `assets/${themeId}/${file}`;
  if (!existsSync(p)) throw new Error(`Theme "${themeId}" needs ${p} (run: node prepare-assets.mjs)`);
  return (assetCache[p] ??= `data:${MIME[file.split('.').pop()]};base64,${readFileSync(p).toString('base64')}`);
}
