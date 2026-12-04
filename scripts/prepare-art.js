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
