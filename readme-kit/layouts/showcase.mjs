import { x, t, panel, pills, rich } from '../lib.mjs';
const W = 840;
export default {
  id: 'showcase', label: 'Showcase',
  build(p, th, tk) {
    const hf = th.headFont ? { fontFamily: th.headFont } : {}, nf = th.noteFont ? { fontFamily: th.noteFont } : {};
    const dv = (i) => (th.divider ? [{ aura: th.divider(tk, i), w: W, h: 30, alt: '' }] : []);
    const ey = th.eyebrow(tk), ds = th.displayScale ?? 1;
    const hero = panel(th, tk, { w: W, h: 230, id: 'h', variant: 'hero', pad: 44 },
      th.hello ? x('div', { color: tk.text, marginBottom: 0, ...th.hello.style }, t(th.hello.text)) : x('div', { fontSize: 14, color: tk.muted, fontFamily: 'monospace', marginBottom: 10 }, t("> hello_world(), I'm")),
      x('div', { fontSize: Math.round(54 * ds), color: tk.text, ...th.display, marginBottom: 10 }, t(p.name)),
      x('div', { fontSize: 18, color: tk.text, marginBottom: 6, ...nf }, t([p.role, p.company && `@ ${p.company}`].filter(Boolean).join(' '))),
      x('div', { fontSize: 14, color: tk.muted, ...nf }, t(`${p.location} · ${p.focus.join(' · ')}`)));
    const metrics = x('div', { width: '100%', height: '100%', gap: 16 }, p.metrics.map((m, i) =>
      panel(th, tk, { w: 269, h: 120, id: `m${i}`, art: 0.35, pad: 22 },
        rich(m.value, { fontSize: m.value.length > 8 ? 22 : 34, fontWeight: 700, color: tk.accent, marginBottom: 6, ...hf }),
        x('div', { fontSize: 13, color: tk.muted, ...nf, maxWidth: 269 - 44 - (th.zone ? th.zone(269, 120) : 0) }, t(m.label)))));
    const card = (pr, i) => x('div', { width: 412, height: 236, flexDirection: 'column', background: tk.cardBg, border: `1px solid ${tk.border}`, borderRadius: tk.radius, overflow: 'hidden' },
      x('div', { width: 412, height: 64, position: 'relative', background: tk.heroBg }, th.backdrop({ w: 412, h: 64, tk, id: `c${i}`, intensity: 0.9, variant: 'strip' })),
      x('div', { flexDirection: 'column', padding: '12px 18px' },
        x('div', { ...ey, fontSize: Math.round((ey.fontSize || 12) * 0.82), marginBottom: 6 }, t(`Project / 0${i + 1} · ${pr.kind}`)),
        rich(pr.url ? `${pr.title} ↗` : pr.title, { fontSize: 19, fontWeight: 700, color: tk.text, marginBottom: 6, ...hf }),
        x('div', { fontSize: 13, color: tk.muted, lineHeight: 1.45, marginBottom: 12, ...nf }, t(pr.text)),
        x('div', { gap: 6 }, pr.tags.map((s) => th.pill(tk, s, 11)))));
    // each card carries a transparent margin so separate images keep the old 16px gaps
    const cards = p.projects.map((pr, i) => ({ aura: x('div', { width: '100%', height: '100%', padding: '0 8px 16px 8px' }, card(pr, i)), w: 428, h: 252, pct: '49%', link: pr.url, alt: `${pr.title}: ${pr.text}` }));
    const groups = Object.entries(p.tools);
    const stack = x('div', { width: '100%', height: '100%', gap: 16 }, groups.map(([g, items], i) =>
      panel(th, tk, { w: 269, h: 150, id: `s${i}`, art: 0.3, pad: 20, justify: 'flex-start' },
        x('div', { ...ey, fontSize: Math.round((ey.fontSize || 12) * 0.82), marginBottom: 12 }, t(g)), x('div', { maxWidth: 269 - 40 - (th.zone ? Math.min(th.zone(269, 150), 44) : 0) }, pills(th, tk, items, 12, 'flex-start')))));
    const wr = p.writing[0];
    const writing = panel(th, tk, { w: W, h: 160, id: 'w', art: 0.6, pad: 28 },
      x('div', { ...ey, marginBottom: 8 }, t('Latest writing')),
      x('div', { fontSize: 21, fontWeight: 700, color: tk.text, marginBottom: 8, ...hf, lineHeight: 1.25, maxWidth: W - 56 - (th.zone ? th.zone(W, 160) : 0) }, t(wr.title)),
      rich('Read on Substack ↗', { fontSize: 13, color: tk.accent }));
    return [
      { aura: hero, w: W, h: 230, alt: `${p.name} — ${p.role}` },
      ...p.links.map((l) => ({ aura: th.button(tk, l.label), w: 176, h: 46, link: l.url, inline: true, alt: l.label })),
      { md: `### About\n\n**${p.tagline}** ${p.subline}\n\n${p.about.map((a) => `- ${a}`).join('\n')}` },
      ...dv(0),
      { aura: metrics, w: W, h: 120, alt: p.metrics.map((m) => `${m.value} ${m.label}`).join(' · ') },
      ...dv(1),
      { md: `### Featured work` },
      { grid: cards, perRow: 2 },
      ...dv(2),
      { md: `### Stack` },
      { aura: stack, w: W, h: 150, alt: `Stack: ${groups.flatMap(([, i]) => i).join(', ')}` },
      { aura: writing, w: W, h: 160, link: wr.url, alt: `Latest writing: ${wr.title}` },
    ];
  },
};
