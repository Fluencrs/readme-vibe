// Turns raw reference images into theme-ready assets: cut out, crop, compress.
// node prepare-assets.mjs  → assets/<theme>/*  (themes embed these into their SVGs)
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

// Remove a flat background (sampled from the corners) → transparent PNG, trimmed.
async function cutout(src, out, width, { t0 = 22, t1 = 70 } = {}) {
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info, px = (x, y) => (y * W + x) * 4;
  const corners = [[2, 2], [W - 3, 2], [2, H - 3], [W - 3, H - 3]].map(([x, y]) => data.slice(px(x, y), px(x, y) + 3));
  const bg = [0, 1, 2].map((c) => corners.reduce((a, k) => a + k[c], 0) / 4);
  for (let i = 0; i < data.length; i += 4) {
    const d = Math.hypot(data[i] - bg[0], data[i + 1] - bg[1], data[i + 2] - bg[2]);
    data[i + 3] = Math.round(255 * Math.min(1, Math.max(0, (d - t0) / (t1 - t0))));
  }
  await sharp(data, { raw: info }).trim({ threshold: 1 }).resize({ width }).png({ palette: true, quality: 85, effort: 10 }).toFile(out);
}
// Crop a box given as fractions of the image, resize, save as JPEG.
async function crop(src, out, [fx, fy, fw, fh], width, q = 78) {
  const m = await sharp(src).metadata();
  const box = { left: Math.round(fx * m.width), top: Math.round(fy * m.height), width: Math.round(fw * m.width), height: Math.round(fh * m.height) };
  await sharp(src).extract(box).resize({ width }).jpeg({ quality: q, mozjpeg: true }).toFile(out);
}
// Disc in a jewel case: the full case (static) + the disc alone as a circle (so it can spin).
async function disc(src, outBase, [cx, cy, r], size) {
  const m = await sharp(src).metadata(), S = Math.min(m.width, m.height);
  await sharp(src).resize(size, size, { fit: 'cover' }).jpeg({ quality: 80, mozjpeg: true }).toFile(`${outBase}-case.jpg`);
  const d = Math.round(2 * r * S), left = Math.round(cx * m.width - r * S), top = Math.round(cy * m.height - r * S);
  const mask = Buffer.from(`<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#fff"/></svg>`);
  await sharp(src).extract({ left, top, width: d, height: d }).resize(size, size)
    .composite([{ input: mask, blend: 'dest-in' }]).png({ palette: true, quality: 85, effort: 10 }).toFile(`${outBase}.png`);
}

const R = 'references/mob-wife', A = 'assets/mob-wife';
mkdirSync(A, { recursive: true });
await cutout(`${R}/09-croc-folder.png`, `${A}/folder-croc.png`, 300);
await cutout(`${R}/11-leopard-fur-folder.webp`, `${A}/folder-leopard.png`, 300, { t0: 14, t1: 50 });
await crop(`${R}/05-leopard-framed-quote.webp`, `${A}/fur-leopard.jpg`, [0, 0, 1, 0.36], 700);
await crop(`${R}/08-croc-leather-texture.webp`, `${A}/leather-croc.jpg`, [0, 0, 1, 1], 700);
await crop(`${R}/07-leopard-stars-on-burgundy.png`, `${A}/stars-burgundy.jpg`, [0.02, 0, 0.96, 1], 520);
await disc(`${R}/12-disc-leopard.webp`, `${A}/disc-leopard`, [0.515, 0.5, 0.415], 360);
await disc(`${R}/13-disc-snow-leopard.webp`, `${A}/disc-snow`, [0.51, 0.505, 0.425], 360);
await disc(`${R}/14-disc-leopard-flatlay.webp`, `${A}/disc-flatlay`, [0.515, 0.505, 0.42], 360);
console.log('assets ready');
