import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ART_DIR = path.resolve('assets/dragon');
const MAX_WIDTH = 700;

const SOURCES = {
  egg: 'egg.png',
  hatchling: 'hatchling.png',
  young: 'young.png',
  adult: 'adult-hires.png',
  elder: 'elder.png'
};

const manifest = {};

for (const [stage, filename] of Object.entries(SOURCES)) {
  const inputPath = path.join(ART_DIR, filename);
  const outputPath = path.join(ART_DIR, `${stage}.webp`);

  const pipeline = sharp(inputPath).resize({
    width: MAX_WIDTH,
    withoutEnlargement: true
  });

  const { data, info } = await pipeline
    .webp({ quality: 82, alphaQuality: 90, effort: 6 })
    .toBuffer({ resolveWithObject: true });

  await fs.writeFile(outputPath, data);
  manifest[stage] = {
    file: `${stage}.webp`,
    width: info.width,
    height: info.height,
    bytes: data.length
  };
  console.log(`${stage}.webp: ${info.width}x${info.height} (${data.length} bytes)`);
}

await fs.writeFile(
  path.join(ART_DIR, 'manifest.json'),
  `${JSON.stringify(manifest, null, 2)}\n`,
  'utf8'
);

function toHex(r, g, b) {
  return `#${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
}

const stagesPath = path.join(ART_DIR, 'stages.json');
const stagesJson = JSON.parse(await fs.readFile(stagesPath, 'utf8'));

for (const stage of ['hatchling', 'young', 'adult', 'elder']) {
  const entry = stagesJson[stage];
  if (!entry?.eye) continue;
  const { data, info } = await sharp(path.join(ART_DIR, `${stage}.webp`))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const cx = Math.round(entry.eye.x * info.width);
  const cy = Math.round(entry.eye.y * info.height);
  const rIn = Math.max(8, Math.round(info.height * 0.045));
  const rOut = Math.max(16, Math.round(info.height * 0.085));
  let sr = 0;
  let sg = 0;
  let sb = 0;
  let count = 0;

  for (let y = Math.max(0, cy - rOut); y <= Math.min(info.height - 1, cy + rOut); y += 1) {
    for (let x = Math.max(0, cx - rOut); x <= Math.min(info.width - 1, cx + rOut); x += 1) {
      const dist = Math.hypot(x - cx, y - cy);
      if (dist < rIn || dist > rOut) continue;
      const idx = (y * info.width + x) * 4;
      const a = data[idx + 3];
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      // Skip transparent, near-black shadow, or bright yellow-white eye highlight pixels
      if (a < 180 || r < 45 || (r > 210 && g > 140)) continue;
      sr += r;
      sg += g;
      sb += b;
      count += 1;
    }
  }

  if (count > 0) {
    const r = sr / count;
    const g = sg / count;
    const b = sb / count;
    entry.lidColor = toHex(r, g, b);
    entry.lidShade = toHex(r * 0.62, g * 0.62, b * 0.62);
    console.log(`${stage} lidColor=${entry.lidColor} lidShade=${entry.lidShade} (n=${count})`);
  }
}

await fs.writeFile(stagesPath, `${JSON.stringify(stagesJson, null, 2)}\n`, 'utf8');
