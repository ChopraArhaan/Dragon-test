import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import fs from 'node:fs/promises';
import { derivePet } from '../src/pet.js';
import { renderCard } from '../src/templates/card.js';

const fixture = JSON.parse(await fs.readFile('test/fixtures/github-data.json', 'utf8'));
const now = new Date('2026-11-18T12:55:00.000Z');
const webpBuf = await fs.readFile('assets/dragon/young.webp');
const pngB64 = (await sharp(webpBuf).png().toBuffer()).toString('base64');

const levels = [0, 25, 73, 100];
const composites = [];
const cropLeft = 158;
const cropTop = 414;
const cropW = 266;
const cropH = 44;
const scale = 3; // 266 * 3 = 798px wide per row

for (let i = 0; i < levels.length; i += 1) {
  const pct = levels[i];
  const data = { ...fixture, totalCommits: 360, generatedAt: now.toISOString() };
  const pet = { ...derivePet(data, null, now), hunger: pct };
  let svg = renderCard({ data, pet, now, timeZone: 'Asia/Kolkata' });
  svg = svg.replace(/data:image\/webp;base64,[A-Za-z0-9+/=]+/, `data:image/png;base64,${pngB64}`);
  // Force shimmer mid-sweep on 73% so we verify shimmer clipping too
  if (pct === 73) {
    svg = svg.replace('</style>', '.hunger-shimmer { opacity: 0.75 !important; transform: translateX(110px) !important; } </style>');
  }
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 960 } }).render().asPng();
  const bar = await sharp(png)
    .extract({ left: cropLeft, top: cropTop, width: cropW, height: cropH })
    .resize(cropW * scale, cropH * scale, { kernel: 'lanczos3' })
    .toBuffer();

  composites.push({ input: bar, left: 16, top: 12 + i * (cropH * scale + 14) });
}

await sharp({
  create: {
    width: cropW * scale + 32,
    height: levels.length * (cropH * scale + 14) + 12,
    channels: 4,
    background: '#080406'
  }
})
  .composite(composites)
  .png()
  .toFile('previews/hunger-4x.png');

console.log('Wrote previews/hunger-4x.png');
