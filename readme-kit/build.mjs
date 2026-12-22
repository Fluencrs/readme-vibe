// node build.mjs [layout] [theme]  → out/<layout>--<theme>/README.md (+ light/dark SVGs)
import { existsSync, readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { renderBlock } from 'readme-aura/dist/renderer.js';
import { loadDefaultFonts } from 'readme-aura/dist/fonts.js';
import yaml from 'js-yaml';

const profile = yaml.load(readFileSync('profile.yml', 'utf8'));
const load = async (dir) => Object.fromEntries(await Promise.all(readdirSync(dir).map(async (f) => { const m = (await import(`./${dir}/${f}`)).default; return [m.id, m]; })));
const layouts = await load('layouts'), themes = await load('themes');
const [onlyL, onlyT] = process.argv.slice(2);
const baseFonts = await loadDefaultFonts();
const fontCache = {};
async function fontsFor(T) {
  return fontCache[T.id] ??= [...baseFonts, ...(T.fonts ?? []).map((f) => ({ name: f.family, weight: f.weight ?? 400, style: 'normal',
    data: ((b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))(readFileSync(`node_modules/${f.pkg}/files/${f.file}`)) }))];
}
// readme-aura unpacks nested <svg> but keeps Satori's clip/mask, whose rects are in the parent's
// coordinates, so anything not at (0,0) gets clipped away. A nested <svg> clips to itself anyway.
const fixNested = (svg) => svg.replace(/(<svg x="[^"]*" y="[^"]*"[^>]*?) clip-path="url\(#[^)]+\)" mask="url\(#[^)]+\)"/g, '$1');
// The kit's public name: shown in every README footer.
const KIT = { name: 'readme-vibe', url: 'https://github.com/Fluencrs/readme-vibe' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

for (const L of Object.values(layouts)) for (const T of Object.values(themes)) {
  if ((onlyL && onlyL !== L.id) || (onlyT && onlyT !== T.id)) continue;
  if (T.needs && !onlyT && !existsSync(T.needs)) { console.log(`skipped ${L.id}--${T.id}: ${T.needs} is not in this copy`); continue; }
  const dir = `out/${L.id}--${T.id}`;
  rmSync(dir, { recursive: true, force: true }); mkdirSync(`${dir}/src`, { recursive: true });
  const paths = {}; let parts;
  for (const mode of ['light', 'dark']) {
    parts = L.build(profile, T, { ...T.modes[mode], mode });
    const blocks = parts.flatMap((p) => p.grid ?? [p]).filter((p) => p.aura);
    writeFileSync(`${dir}/src/${mode}.source.md`, blocks.map((p) => '```aura width=' + p.w + ' height=' + p.h + '\n' + p.aura + '\n```').join('\n\n') + '\n');
    mkdirSync(`${dir}/.github/assets/${mode}`, { recursive: true });
    paths[mode] = [];
    for (const [index, p] of blocks.entries()) {
      let svg;
      try { svg = await renderBlock({ index, content: p.aura, meta: `width=${p.w} height=${p.h}` }, await fontsFor(T), { github: null, repo: null }, process.cwd()); }
      catch (e) { console.error(`${dir} ${mode} block ${index}: ${e.message}`); process.exit(1); }
      svg = fixNested(svg).replace(/^<!--[^>]*-->\n?/, '');
      const f = `vibe-${index}-${createHash('sha256').update(svg).digest('hex').slice(0, 8)}.svg`;
      writeFileSync(`${dir}/.github/assets/${mode}/${f}`, svg);
      paths[mode].push(`./.github/assets/${mode}/${f}`);
    }
  }
  let k = 0, out = [], inlineRun = [];
  const pic = (p) => { const i = k++; const size = p.pct ? ` width="${p.pct}"` : p.inline ? ` width="${p.w}" height="${p.h}"` : ''; return `<picture><source media="(prefers-color-scheme: dark)" srcset="${paths.dark[i]}"><img src="${paths.light[i]}" alt="${esc(p.alt)}"${size}></picture>`; };
  const linked = (p, html) => (p.link ? `<a href="${p.link}">${html}</a>` : html);
  const flush = () => { if (inlineRun.length) out.push(`<p align="center">\n${inlineRun.join('\n')}\n</p>`); inlineRun = []; };
  for (const p of parts) {
    if (p.aura && p.inline) { inlineRun.push(linked(p, pic(p))); continue; }
    flush();
    if (p.grid) { // cards side by side, each with its own link
      for (let r = 0; r < p.grid.length; r += p.perRow) out.push(`<p align="center">\n${p.grid.slice(r, r + p.perRow).map((c) => linked(c, pic(c))).join('\n')}\n</p>`);
      continue;
    }
    out.push(p.md ?? `<p align="center">${linked(p, pic(p))}</p>`);
  }
  flush();
  out.push(`<p align="center"><sub>powered by <a href="${KIT.url}">Fluencrs · ${KIT.name}</a></sub></p>`);
  writeFileSync(`${dir}/README.md`, out.join('\n\n') + '\n');
  console.log('built', dir, `(${k} images × 2 modes)`);
}
