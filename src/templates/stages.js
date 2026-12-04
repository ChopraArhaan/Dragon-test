import fs from 'node:fs';
import path from 'node:path';

const ART_DIR = path.resolve('assets/dragon');
const ART_SCALE = 0.56;
const manifest = JSON.parse(fs.readFileSync(path.join(ART_DIR, 'manifest.json'), 'utf8'));
const stagePoints = JSON.parse(fs.readFileSync(path.join(ART_DIR, 'stages.json'), 'utf8'));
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

function ambientEmbers(sceneWidth, groundY) {
  const embers = [
    [95, groundY - 22, 1.8, '#FFB703', '5.2s', '-0.4s'],
    [155, groundY - 48, 1.5, '#FF6D00', '6.1s', '-2.1s'],
    [220, groundY - 16, 2.0, '#FFD166', '4.8s', '-1.3s'],
    [285, groundY - 64, 1.4, '#FF8800', '5.7s', '-3.5s'],
    [350, groundY - 28, 1.9, '#FFB703', '6.4s', '-0.9s'],
    [418, groundY - 52, 1.6, '#FF5400', '5.0s', '-2.8s'],
    [475, groundY - 18, 1.7, '#FFD166', '5.9s', '-4.1s'],
    [525, groundY - 40, 1.4, '#FF8800', '4.6s', '-1.7s']
  ].filter(([x]) => x < sceneWidth - 20);

  return `<g class="ambient-embers">${embers
    .map(
      ([x, y, r, fill, dur, delay]) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" class="ember" style="animation-duration:${dur};animation-delay:${delay}"/>`
    )
    .join('')}</g>`;
}

export function renderDragon(ctx) {
  const stage = ctx.pet.growth.id;
  const art = loadStageArt(stage);
  const x = Math.round(ctx.scene.dragonX - art.width / 2);
  const y = Math.round(ctx.scene.groundY - art.height);
  const shadowRx = Math.max(48, Math.round(art.width * 0.34));
  const points = stagePoints[stage] || {};

  let eyeGlow = '';
  if (points.eye) {
    const ex = Math.round(x + points.eye.x * art.width);
    const ey = Math.round(y + points.eye.y * art.height);
    const r = Math.min(11, Math.max(6, Math.round(art.height * 0.032)));
    eyeGlow = `<circle cx="${ex}" cy="${ey}" r="${r}" fill="url(#eyePulseGrad)" class="eye-glow"/>`;
  }

  let smoke = '';
  if (points.snout) {
    const sx = Math.round(x + points.snout.x * art.width);
    const sy = Math.round(y + points.snout.y * art.height);
    smoke = `<g transform="translate(${sx} ${sy})" class="snout-smoke">
      <path d="M 0 0 C 4 -7, -3 -14, 4 -22 C 8 -27, 3 -33, -1 -36" fill="none" stroke="#D8C4C8" stroke-width="1.8" stroke-linecap="round" opacity="0.42"/>
    </g>`;
  }

  const origin = `${ctx.scene.dragonX}px ${ctx.scene.groundY}px`;
  return {
    transform: { x: ctx.scene.dragonX, y: ctx.scene.groundY, scale: ART_SCALE },
    markup: `<g class="dragon-stage dragon-${stage}">
      ${ambientEmbers(ctx.scene.width, ctx.scene.groundY)}
      <ellipse cx="${ctx.scene.dragonX}" cy="${ctx.scene.groundY + 4}" rx="${shadowRx}" ry="10" fill="#050203" opacity="0.55"/>
      <g class="dragon-breath" style="transform-origin:${origin}">
        <image href="${art.href}" x="${x}" y="${y}" width="${art.width}" height="${art.height}" preserveAspectRatio="xMidYMax meet"/>
        ${eyeGlow}
        ${smoke}
      </g>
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
