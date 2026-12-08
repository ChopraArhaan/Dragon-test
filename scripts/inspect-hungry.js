import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import fs from 'node:fs/promises';

const stagesJson = JSON.parse(await fs.readFile('assets/dragon/stages.json', 'utf8'));
const manifest = JSON.parse(await fs.readFile('assets/dragon/manifest.json', 'utf8'));

async function renderPng(svg, stage) {
  const webpBuf = await fs.readFile(`assets/dragon/${stage}.webp`);
  const pngB64 = (await sharp(webpBuf).png().toBuffer()).toString('base64');
  const patched = svg.replace(/data:image\/webp;base64,[A-Za-z0-9+/=]+/, `data:image/png;base64,${pngB64}`);
  return new Resvg(patched, { fitTo: { mode: 'width', value: 960 } }).render().asPng();
}

// 1. Three forced animation moments on adult hungry
const adultSvg = await fs.readFile('previews/mood-adult-hungry.svg', 'utf8');
const frames = [
  ['small', 'opacity: 0.88 !important; transform: scale(0.40) !important;'],
  ['mid', 'opacity: 0.55 !important; transform: scale(1.00) !important;'],
  ['large', 'opacity: 0.22 !important; transform: scale(1.60) !important;']
];

const frameImgs = [];
for (const [label, css] of frames) {
  const forced = adultSvg.replace(
    '</style>',
    `.belly-ring { ${css} } .rumble-wave { opacity: 0.85 !important; } </style>`
  );
  const png = await renderPng(forced, 'adult');
  await fs.writeFile(`previews/hungry-adult-${label}.png`, png);
  frameImgs.push({ label, png });
}

// 2. 4x belly crop for hatchling, young, adult, elder (mid ring)
const bellyComposites = [];
const stList = ['hatchling', 'young', 'adult', 'elder'];
const cellW = 260;
const cellH = 260;

for (let i = 0; i < stList.length; i += 1) {
  const s = stList[i];
  const rawSvg = await fs.readFile(`previews/mood-${s}-hungry.svg`, 'utf8');
  const forced = rawSvg.replace(
    '</style>',
    `.belly-ring { opacity: 0.72 !important; transform: scale(0.95) !important; } .rumble-wave { opacity: 0.88 !important; } </style>`
  );
  const fullPng = await renderPng(forced, s);
  const pos = stagesJson[s];
  const meta = manifest[s];
  const w = Math.round(meta.width * pos.scale);
  const h = Math.round(meta.height * pos.scale);
  const bx = Math.round(300 - w / 2 + pos.belly.x * w);
  const by = Math.round(398 - h + pos.belly.y * h);

  const cropW = 60;
  const cropH = 56;
  const left = Math.max(0, Math.min(960 - cropW, bx - 18));
  const top = Math.max(0, Math.min(480 - cropH, by - 28));
  const zoomed = await sharp(fullPng)
    .extract({ left, top, width: cropW, height: cropH })
    .resize(cropW * 4, cropH * 4, { kernel: 'lanczos3' })
    .toBuffer();

  bellyComposites.push({ input: zoomed, left: i * cellW + 10, top: 6 });
  const lbl = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${cellW}" height="24"><text x="${cellW / 2}" y="17" text-anchor="middle" fill="#F2C14E" font-family="monospace" font-size="12" font-weight="700">${s.toUpperCase()} · HUNGRY BELLY</text></svg>`
  );
  bellyComposites.push({ input: lbl, left: i * cellW, top: cropH * 4 + 10 });
}

await sharp({ create: { width: cellW * 4, height: cellH, channels: 4, background: '#0B0609' } })
  .composite(bellyComposites)
  .png()
  .toFile('previews/hungry-belly-4x.png');

console.log('Wrote hungry-adult-{small,mid,large}.png and hungry-belly-4x.png');
