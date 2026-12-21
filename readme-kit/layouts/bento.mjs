import { x, t, panel, pills, rich } from '../lib.mjs';
const W = 840;
export default {
  id: 'bento', label: 'Bento',
  build(p, th, tk) {
    const hf = th.headFont ? { fontFamily: th.headFont } : {}, nf = th.noteFont ? { fontFamily: th.noteFont } : {};
    const dv = (i) => (th.divider ? [{ aura: th.divider(tk, i), w: W, h: 30, alt: '' }] : []);
    const ey = th.eyebrow(tk), al = th.align ?? 'center', ds = th.displayScale ?? 1, zone = (w, h) => (th.zone ? th.zone(w, h) : 0);
    const where = [p.role, p.company && `@ ${p.company}`, p.location].filter(Boolean).join(' · ').replace(' · @', ' @');
    const hero = panel(th, tk, { w: W, h: 250, id: 'h', variant: 'hero', align: al, pad: al === 'center' ? 32 : 44 },
      th.hello ? x('div', { color: tk.text, marginBottom: -6, ...th.hello.style }, t(th.hello.text)) : '',
      x('div', { ...ey, marginBottom: 14 }, t(where)),
      x('div', { fontSize: Math.round(66 * ds), color: tk.text, ...th.display, marginBottom: 18 }, t(p.name)),
      pills(th, tk, p.focus, 12, al));
    const tile = (m, i) => panel(th, tk, { w: 264, h: 111, id: `t${i}`, art: 0.55, pad: 20, justify: 'flex-end' },
      rich(m.value, { fontSize: m.value.length > 8 ? 20 : 30, fontWeight: 700, color: tk.text, marginBottom: 4, ...hf }),
      x('div', { fontSize: 12, color: tk.muted, ...nf, maxWidth: 264 - 40 - zone(264, 111) }, t(m.label)));
    const middle = x('div', { width: '100%', height: '100%', gap: 16 },
      panel(th, tk, { w: 560, h: 238, id: 'a', art: 0.8 },
        x('div', { ...ey, marginBottom: 12 }, t('About')),
        x('div', { fontSize: 27, fontWeight: 700, color: tk.text, lineHeight: 1.2, ...hf, maxWidth: Math.min(420, 560 - 64 - zone(560, 238)), marginBottom: 14 }, t(p.tagline)),
        x('div', { fontSize: 13, color: tk.muted, fontFamily: 'monospace', ...nf }, t(`> ${p.status}_`))),
      x('div', { flexDirection: 'column', gap: 16 }, p.metrics.slice(0, 2).map(tile)));
    const groups = Object.entries(p.tools);
    const stack = panel(th, tk, { w: W, h: 96 + groups.length * 62, id: 's', art: 0.45, align: al, justify: 'flex-start', pad: 28 },
      x('div', { ...ey, marginBottom: 18 }, t('Stack')),
      x('div', { flexDirection: 'column', gap: 16, alignItems: al }, groups.map(([g, items]) =>
        x('div', { flexDirection: 'column', alignItems: al, gap: 8 },
          x('div', { fontSize: 11, color: tk.muted, letterSpacing: 1 }, t(g)),
          x('div', { gap: 8, justifyContent: al }, items.map((s) => th.pill(tk, s, 13)))))));
    return [
      { aura: hero, w: W, h: 250, alt: `${p.name} — ${where}` },
      { aura: middle, w: W, h: 238, alt: `About: ${p.tagline}` },
      ...dv(0),
      { md: `**${p.subline}**\n\n${p.about.map((a) => `- ${a}`).join('\n')}` },
      ...dv(1),
      { aura: stack, w: W, h: 96 + groups.length * 62, alt: `Stack: ${groups.flatMap(([, i]) => i).join(', ')}` },
      ...p.links.map((l, i) => ({ aura: th.button(tk, l.label), w: 176, h: 46, link: l.url, inline: true, alt: l.label })),
      { md: `**Writing** · ${p.writing.map((w) => `[${w.title}](${w.url})`).join(' · ')}` },
    ];
  },
};
