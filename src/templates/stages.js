import fs from 'node:fs';
import path from 'node:path';

const ART_DIR = path.resolve('assets/dragon');
const ART_SCALE = 0.56;
const manifest = JSON.parse(fs.readFileSync(path.join(ART_DIR, 'manifest.json'), 'utf8'));
const cache = new Map();

function loadStageArt(stageId) {
  if (cache.has(stageId)) return cache.get(stageId);
  const meta = manifest[stageId] || manifest.adult;
  const buf = fs.readFileSync(path.join(ART_DIR, meta.file));
  const entry = {
    href: `data:image/webp;base64,${buf.toString('base64')}`,
    width: Math.round(meta.width * ART_SCALE),
    height: Math.round(meta.height * ART_SCALE)
  };
  cache.set(stageId, entry);
  return entry;
}

export function renderDragon(ctx) {
  const stage = ctx.pet.growth.id;
  const art = loadStageArt(stage);
  const x = Math.round(ctx.scene.dragonX - art.width / 2);
  const y = Math.round(ctx.scene.groundY - art.height);
  const shadowRx = Math.max(48, Math.round(art.width * 0.34));

  return {
    transform: { x: ctx.scene.dragonX, y: ctx.scene.groundY, scale: ART_SCALE },
    markup: `<g class="dragon-stage dragon-${stage}">
      <ellipse cx="${ctx.scene.dragonX}" cy="${ctx.scene.groundY + 4}" rx="${shadowRx}" ry="10" fill="#050203" opacity="0.55"/>
      <image href="${art.href}" x="${x}" y="${y}" width="${art.width}" height="${art.height}" preserveAspectRatio="xMidYMax meet"/>
    </g>`
  };
}

export function dragonAnchors(pet) {
  const meta = manifest[pet.growth.id] || manifest.adult;
  return {
    width: Math.round(meta.width * ART_SCALE),
    height: Math.round(meta.height * ART_SCALE)
  };
}
