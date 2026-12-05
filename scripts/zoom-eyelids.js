import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import fs from 'node:fs/promises';

const stagesJson = JSON.parse(await fs.readFile('assets/dragon/stages.json', 'utf8'));
const manifest = JSON.parse(await fs.readFile('assets/dragon/manifest.json', 'utf8'));
const stList = ['hatchling', 'young', 'adult', 'elder'];
const mList = ['sleepy', 'asleep', 'peckish'];
const cellW = 240;
const cellH = 224;
const composites = [];

for (let r = 0; r < stList.length; r += 1) {
  const s = stList[r];
  const webpBuf = await fs.readFile(`assets/dragon/${s}.webp`);
  const pngB64 = (await sharp(webpBuf).png().toBuffer()).toString('base64');
  const pos = stagesJson[s];
  const meta = manifest[s];
  const w = Math.round(meta.width * pos.scale);
  const h = Math.round(meta.height * pos.scale);
  const x0 = 300 - w / 2;
  const y0 = 398 - h;
  const ex = Math.round(x0 + pos.eye.x * w);
  const ey = Math.round(y0 + pos.eye.y * h);

  for (let c = 0; c < mList.length; c += 1) {
    const m = mList[c];
    let svg = await fs.readFile(`previews/calm-${s}-${m}.svg`, 'utf8');
    svg = svg.replace(/data:image\/webp;base64,[A-Za-z0-9+/=]+/, `data:image/png;base64,${pngB64}`);
    const fullPng = new Resvg(svg, { fitTo: { mode: 'width', value: 960 } }).render().asPng();
    const cropSize = 54;
    const left = Math.max(0, Math.round(ex - cropSize / 2));
    const top = Math.max(0, Math.round(ey - cropSize / 2));
    const zoomed = await sharp(fullPng)
      .extract({ left, top, width: cropSize, height: cropSize })
      .resize(cropSize * 4, cropSize * 4, { kernel: 'lanczos3' })
      .extract({ left: 0, top: 0, width: cellW - 24, height: cellH - 34 })
      .toBuffer();
    composites.push({ input: zoomed, left: c * cellW + 12, top: r * cellH + 6 });
    const lbl = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${cellW}" height="24"><text x="${cellW / 2}" y="17" text-anchor="middle" fill="#F5B841" font-family="monospace" font-size="12" font-weight="700">${s.toUpperCase()} · ${m.toUpperCase()}</text></svg>`
    );
    composites.push({ input: lbl, left: c * cellW, top: r * cellH + cellH - 26 });
  }
}

await sharp({ create: { width: cellW * 3, height: cellH * 4, channels: 4, background: '#0B0609' } })
  .composite(composites)
  .png()
  .toFile('previews/eyelids-4x.png');
console.log('Wrote previews/eyelids-4x.png');
