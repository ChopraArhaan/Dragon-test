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

async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function convertToWebp(inputPath, outputPath) {
  const { data, info } = await sharp(inputPath)
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: 82, alphaQuality: 90, effort: 6 })
    .toBuffer({ resolveWithObject: true });
  await fs.writeFile(outputPath, data);
  return { width: info.width, height: info.height, bytes: data.length };
}

const manifest = {};

for (const [stage, filename] of Object.entries(SOURCES)) {
  const inputPath = path.join(ART_DIR, filename);
  const outputPath = path.join(ART_DIR, `${stage}.webp`);
  const info = await convertToWebp(inputPath, outputPath);
  manifest[stage] = {
    file: `${stage}.webp`,
    ...info
  };
  console.log(`${stage}.webp: ${info.width}x${info.height} (${info.bytes} bytes)`);

  const closedInput = path.join(ART_DIR, `${stage}-closed.png`);
  if (await exists(closedInput)) {
    const closedOutput = path.join(ART_DIR, `${stage}-closed.webp`);
    const closedInfo = await convertToWebp(closedInput, closedOutput);
    manifest[stage].closedFile = `${stage}-closed.webp`;
    console.log(`${stage}-closed.webp: ${closedInfo.width}x${closedInfo.height} (${closedInfo.bytes} bytes)`);
  }
}

await fs.writeFile(
  path.join(ART_DIR, 'manifest.json'),
  `${JSON.stringify(manifest, null, 2)}\n`,
  'utf8'
);
