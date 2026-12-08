import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ART_DIR = path.resolve('assets/dragon');
const manifest = JSON.parse(await fs.readFile(path.join(ART_DIR, 'manifest.json'), 'utf8'));
const stages = JSON.parse(await fs.readFile(path.join(ART_DIR, 'stages.json'), 'utf8'));

const CELL_W = 260;
const CELL_H = 260;
const NAMES = ['egg', 'hatchling', 'young', 'adult', 'elder'];

const composites = [];
for (let i = 0; i < NAMES.length; i += 1) {
  const name = NAMES[i];
  const meta = manifest[name];
  const pos = stages[name];
  const scale = Math.min((CELL_W - 24) / meta.width, (CELL_H - 40) / meta.height);
  const w = Math.round(meta.width * scale);
  const h = Math.round(meta.height * scale);
  const x0 = i * CELL_W + Math.round((CELL_W - w) / 2);
  const y0 = Math.round((CELL_H - 24 - h) / 2) + 8;

  const imgBuf = await sharp(path.join(ART_DIR, meta.file)).resize(w, h).png().toBuffer();
  composites.push({ input: imgBuf, left: x0, top: y0 });

  const ex = pos?.eye ? Math.round(x0 + pos.eye.x * w) : null;
  const ey = pos?.eye ? Math.round(y0 + pos.eye.y * h) : null;
  const mx = pos?.mouth ? Math.round(x0 + pos.mouth.x * w) : null;
  const my = pos?.mouth ? Math.round(y0 + pos.mouth.y * h) : null;
  const sx = pos?.snout ? Math.round(x0 + pos.snout.x * w) : null;
  const sy = pos?.snout ? Math.round(y0 + pos.snout.y * h) : null;
  const bx = pos?.belly ? Math.round(x0 + pos.belly.x * w) : null;
  const by = pos?.belly ? Math.round(y0 + pos.belly.y * h) : null;

  const overlaySvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${CELL_W}" height="${CELL_H}">
    ${ex != null ? `
      <line x1="${ex - i * CELL_W - 14}" y1="${ey}" x2="${ex - i * CELL_W + 14}" y2="${ey}" stroke="#00FFFF" stroke-width="2"/>
      <line x1="${ex - i * CELL_W}" y1="${ey - 14}" x2="${ex - i * CELL_W}" y2="${ey + 14}" stroke="#00FFFF" stroke-width="2"/>
      <circle cx="${ex - i * CELL_W}" cy="${ey}" r="5" fill="none" stroke="#FFFF00" stroke-width="1.5"/>
    ` : ''}
    ${mx != null ? `
      <line x1="${mx - i * CELL_W - 10}" y1="${my}" x2="${mx - i * CELL_W + 10}" y2="${my}" stroke="#FF44AA" stroke-width="2"/>
      <line x1="${mx - i * CELL_W}" y1="${my - 10}" x2="${mx - i * CELL_W}" y2="${my + 10}" stroke="#FF44AA" stroke-width="2"/>
      <circle cx="${mx - i * CELL_W}" cy="${my}" r="4" fill="none" stroke="#FF99CC" stroke-width="1.2"/>
    ` : ''}
    ${bx != null ? `
      <line x1="${bx - i * CELL_W - 10}" y1="${by}" x2="${bx - i * CELL_W + 10}" y2="${by}" stroke="#FFE600" stroke-width="2"/>
      <line x1="${bx - i * CELL_W}" y1="${by - 10}" x2="${bx - i * CELL_W}" y2="${by + 10}" stroke="#FFE600" stroke-width="2"/>
      <circle cx="${bx - i * CELL_W}" cy="${by}" r="4" fill="none" stroke="#FF9900" stroke-width="1.2"/>
    ` : ''}
    ${sx != null ? `<circle cx="${sx - i * CELL_W}" cy="${sy}" r="3.5" fill="#00FF66" stroke="#000" stroke-width="1"/>` : ''}
    <text x="${CELL_W / 2}" y="${CELL_H - 8}" text-anchor="middle" fill="#FFF3D2" font-family="monospace" font-size="13" font-weight="700">${name.toUpperCase()}</text>
  </svg>`;
  composites.push({ input: Buffer.from(overlaySvg), left: i * CELL_W, top: 0 });
}

await fs.mkdir('previews', { recursive: true });
await sharp({
  create: { width: CELL_W * NAMES.length, height: CELL_H, channels: 4, background: '#14080C' }
})
  .composite(composites)
  .png()
  .toFile('previews/calibration.png');

console.log('Wrote previews/calibration.png');

// 4x head crops for hatchling, young, adult, elder
const headNames = ['hatchling', 'young', 'adult', 'elder'];
const zoomComposites = [];
const zCell = 240;
for (let i = 0; i < headNames.length; i += 1) {
  const name = headNames[i];
  const meta = manifest[name];
  const pos = stages[name];
  const w = Math.round(meta.width * pos.scale);
  const h = Math.round(meta.height * pos.scale);
  const imgBuf = await sharp(path.join(ART_DIR, meta.file)).resize(w, h).png().toBuffer();

  const ex = Math.round(pos.eye.x * w);
  const ey = Math.round(pos.eye.y * h);
  const mx = Math.round(pos.mouth.x * w);
  const my = Math.round(pos.mouth.y * h);
  const sx = Math.round(pos.snout.x * w);
  const sy = Math.round(pos.snout.y * h);

  const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <line x1="${ex - 8}" y1="${ey}" x2="${ex + 8}" y2="${ey}" stroke="#00FFFF" stroke-width="1.2"/>
    <line x1="${ex}" y1="${ey - 8}" x2="${ex}" y2="${ey + 8}" stroke="#00FFFF" stroke-width="1.2"/>
    <line x1="${mx - 7}" y1="${my}" x2="${mx + 7}" y2="${my}" stroke="#FF44AA" stroke-width="1.2"/>
    <line x1="${mx}" y1="${my - 7}" x2="${mx}" y2="${my + 7}" stroke="#FF44AA" stroke-width="1.2"/>
    <circle cx="${sx}" cy="${sy}" r="2.2" fill="#00FF66" stroke="#000" stroke-width="0.6"/>
  </svg>`;

  const marked = await sharp(imgBuf)
    .composite([{ input: Buffer.from(overlay), left: 0, top: 0 }])
    .png()
    .toBuffer();

  const crop = 56;
  const cx = Math.round((ex + mx) / 2);
  const cy = Math.round((ey + my) / 2);
  const left = Math.max(0, Math.min(w - crop, cx - Math.round(crop / 2)));
  const top = Math.max(0, Math.min(h - crop, cy - Math.round(crop / 2)));
  const zoomed = await sharp(marked)
    .extract({ left, top, width: crop, height: crop })
    .resize(crop * 4, crop * 4, { kernel: 'lanczos3' })
    .toBuffer();

  zoomComposites.push({ input: zoomed, left: i * zCell + 8, top: 6 });
  const lbl = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${zCell}" height="24"><text x="${zCell / 2}" y="17" text-anchor="middle" fill="#FFF3D2" font-family="monospace" font-size="12" font-weight="700">${name.toUpperCase()}</text></svg>`
  );
  zoomComposites.push({ input: lbl, left: i * zCell, top: crop * 4 + 10 });
}

await sharp({
  create: { width: zCell * headNames.length, height: 56 * 4 + 38, channels: 4, background: '#14080C' }
})
  .composite(zoomComposites)
  .png()
  .toFile('previews/calibration-4x.png');

console.log('Wrote previews/calibration-4x.png');

// 4x belly crops for hatchling, young, adult, elder
const bellyComposites = [];
for (let i = 0; i < headNames.length; i += 1) {
  const name = headNames[i];
  const meta = manifest[name];
  const pos = stages[name];
  const w = Math.round(meta.width * pos.scale);
  const h = Math.round(meta.height * pos.scale);
  const imgBuf = await sharp(path.join(ART_DIR, meta.file)).resize(w, h).png().toBuffer();

  const bx = Math.round(pos.belly.x * w);
  const by = Math.round(pos.belly.y * h);
  const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <line x1="${bx - 9}" y1="${by}" x2="${bx + 9}" y2="${by}" stroke="#FFE600" stroke-width="1.4"/>
    <line x1="${bx}" y1="${by - 9}" x2="${bx}" y2="${by + 9}" stroke="#FFE600" stroke-width="1.4"/>
    <circle cx="${bx}" cy="${by}" r="3.5" fill="none" stroke="#FF9900" stroke-width="1"/>
  </svg>`;

  const marked = await sharp(imgBuf)
    .composite([{ input: Buffer.from(overlay), left: 0, top: 0 }])
    .png()
    .toBuffer();

  const crop = 56;
  const left = Math.max(0, Math.min(w - crop, bx - Math.round(crop / 2)));
  const top = Math.max(0, Math.min(h - crop, by - Math.round(crop / 2)));
  const zoomed = await sharp(marked)
    .extract({ left, top, width: crop, height: crop })
    .resize(crop * 4, crop * 4, { kernel: 'lanczos3' })
    .toBuffer();

  bellyComposites.push({ input: zoomed, left: i * zCell + 8, top: 6 });
  const lbl = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${zCell}" height="24"><text x="${zCell / 2}" y="17" text-anchor="middle" fill="#FFE600" font-family="monospace" font-size="12" font-weight="700">${name.toUpperCase()} · BELLY</text></svg>`
  );
  bellyComposites.push({ input: lbl, left: i * zCell, top: crop * 4 + 10 });
}

await sharp({
  create: { width: zCell * headNames.length, height: 56 * 4 + 38, channels: 4, background: '#14080C' }
})
  .composite(bellyComposites)
  .png()
  .toFile('previews/calibration-belly-4x.png');

console.log('Wrote previews/calibration-belly-4x.png');
