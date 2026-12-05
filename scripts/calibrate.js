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
