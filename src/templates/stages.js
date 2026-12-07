import fs from 'node:fs';
import path from 'node:path';

const ART_DIR = path.resolve('assets/dragon');
const manifest = JSON.parse(fs.readFileSync(path.join(ART_DIR, 'manifest.json'), 'utf8'));
const stagePoints = JSON.parse(fs.readFileSync(path.join(ART_DIR, 'stages.json'), 'utf8'));
const cache = new Map();

const FLAME_SCALE = { hatchling: 0.72, young: 0.88, adult: 1.0, elder: 1.05 };

function stageScale(stageId) {
  const raw = Number(stagePoints[stageId]?.scale) || 0.56;
  return Math.min(1, Math.max(0.1, raw));
}

function loadStageArt(stageId, useClosed = false) {
  const meta = manifest[stageId] || manifest.adult;
  const file = useClosed && meta.closedFile ? meta.closedFile : meta.file;
  const key = `${stageId}:${file}`;
  if (cache.has(key)) return cache.get(key);
  const scale = stageScale(stageId);
  const buf = fs.readFileSync(path.join(ART_DIR, file));
  const entry = {
    href: `data:image/webp;base64,${buf.toString('base64')}`,
    width: Math.round(meta.width * scale),
    height: Math.round(meta.height * scale),
    scale
  };
  cache.set(key, entry);
  return entry;
}

function ambientEmbers(sceneWidth, groundY, moodId) {
  if (moodId === 'asleep') return '';
  if (moodId === 'sulking') {
    return `<circle cx="${Math.round(sceneWidth * 0.5 + 42)}" cy="${groundY - 18}" r="2.4" fill="#FF6D00" class="ember-single"/>`;
  }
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

function dustSpecks(sceneWidth, groundY) {
  const specks = [
    [140, groundY - 90, 1.4, '-0.3s'],
    [210, groundY - 140, 1.2, '-1.9s'],
    [390, groundY - 110, 1.5, '-2.8s'],
    [460, groundY - 70, 1.2, '-4.1s']
  ].filter(([x]) => x < sceneWidth - 20);
  return `<g class="dust-specks">${specks
    .map(([x, y, r, delay]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#B8C4D8" class="dust" style="animation-delay:${delay}"/>`)
    .join('')}</g>`;
}

function zzzMarks(x, y, slow = false) {
  const dur = slow ? '4.6s' : '3.4s';
  return `<g class="zzz-group">
    <text x="${x}" y="${y}" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="14" font-weight="700" fill="#BFD2EF" class="zzz" style="animation-duration:${dur};animation-delay:0s">z</text>
    <text x="${x + 12}" y="${y - 12}" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="11" font-weight="700" fill="#9DB4D6" class="zzz" style="animation-duration:${dur};animation-delay:-1.2s">z</text>
    <text x="${x + 22}" y="${y - 22}" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="9" font-weight="700" fill="#7D96B8" class="zzz" style="animation-duration:${dur};animation-delay:-2.4s">z</text>
  </g>`;
}

function sparkles(cx, cy) {
  const pts = [
    [cx - 85, cy - 95, 6, '-0.2s'],
    [cx + 95, cy - 115, 5, '-0.7s'],
    [cx - 110, cy - 30, 4.5, '-1.1s'],
    [cx + 115, cy - 45, 5.5, '-0.4s']
  ];
  return `<g class="hyper-sparkles">${pts
    .map(([x, y, s, delay]) => {
      const d = `M ${x} ${y - s} L ${x + s * 0.28} ${y - s * 0.28} L ${x + s} ${y} L ${x + s * 0.28} ${y + s * 0.28} L ${x} ${y + s} L ${x - s * 0.28} ${y + s * 0.28} L ${x - s} ${y} L ${x - s * 0.28} ${y - s * 0.28} Z`;
      return `<path d="${d}" fill="#FFD166" class="sparkle" style="transform-origin:${x}px ${y}px;animation-delay:${delay}"/>`;
    })
    .join('')}</g>`;
}

function mouthPuff(mx, my) {
  return `<g transform="translate(${mx} ${my})"><g class="mouth-puff">
    <path d="M 0 0 C 8 -6, 18 -6, 26 -1 C 18 4, 9 5, 0 2 Z" fill="url(#mouthPuffGrad)"/>
    <path d="M 2 0 C 7 -3, 13 -3, 17 0 C 13 2, 7 2, 2 1 Z" fill="#FFF7CC" opacity="0.85"/>
  </g></g>`;
}

function mouthFlame(mx, my, stageId, moodId, sceneWidth) {
  const base = FLAME_SCALE[stageId] || 1;
  const maxReach = Math.max(24, sceneWidth - 20 - mx);
  if (moodId === 'onFire') {
    const s = Math.min(base, maxReach / 92);
    return `<g transform="translate(${mx} ${my}) scale(${s.toFixed(2)})"><g class="mouth-flame" style="transform-origin:0 0">
      <path d="M 0 -2 C 18 -18, 46 -22, 84 -10 C 66 -2, 74 6, 90 10 C 60 20, 28 18, 0 6 Z" fill="url(#mouthPuffGrad)"/>
      <path d="M 2 -1 C 16 -10, 38 -11, 60 -2 C 44 6, 20 8, 2 3 Z" fill="#FFB703" opacity="0.92"/>
      <path d="M 4 0 C 12 -5, 24 -5, 36 0 C 24 4, 12 4, 4 2 Z" fill="#FFFBE0" opacity="0.95"/>
    </g></g>`;
  }
  if (moodId === 'hyper') {
    const s = Math.min(base * 0.55, maxReach / 50);
    return `<g transform="translate(${mx} ${my}) scale(${s.toFixed(2)})"><g class="mouth-flame-hyper" style="transform-origin:0 0">
      <path d="M 0 -1 C 12 -11, 28 -11, 46 -2 C 30 9, 14 10, 0 4 Z" fill="url(#mouthPuffGrad)"/>
      <path d="M 2 0 C 9 -4, 18 -4, 26 0 C 18 4, 9 4, 2 2 Z" fill="#FFF7CC" opacity="0.9"/>
    </g></g>`;
  }
  if (moodId === 'hungry') {
    const s = Math.min(base * 0.35, maxReach / 34);
    return `<g transform="translate(${mx} ${my}) scale(${s.toFixed(2)})"><g class="mouth-flame" style="transform-origin:0 0">
      <path d="M 0 0 C 8 -6, 18 -6, 26 -1 C 18 4, 9 5, 0 2 Z" fill="url(#mouthPuffGrad)"/>
    </g></g>`;
  }
  return '';
}

function eggFireEffects(cx, cy, width, height, moodId) {
  if (!['onFire', 'hyper', 'hungry'].includes(moodId)) return '';
  const rx = Math.round(width * 0.65);
  const ry = Math.round(height * 0.62);
  const cracks = `M ${cx - 8} ${cy - 34} L ${cx + 6} ${cy - 14} L ${cx - 10} ${cy + 8} L ${cx + 8} ${cy + 30}`;
  return `<g class="egg-fire">
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#eggFireGlow)" class="egg-crack-pulse" style="transform-origin:${cx}px ${cy}px"/>
    <path d="${cracks}" fill="none" stroke="#FFD166" stroke-width="2.4" stroke-linecap="round" class="egg-crack-pulse" style="transform-origin:${cx}px ${cy}px"/>
  </g>`;
}

export function renderDragon(ctx) {
  const stage = ctx.pet.growth.id;
  const moodId = ctx.pet.mood.id;
  const isEgg = stage === 'egg';
  const useClosed = !isEgg && (moodId === 'sleepy' || moodId === 'asleep');
  const art = loadStageArt(stage, useClosed);
  const x = Math.round(ctx.scene.dragonX - art.width / 2);
  const y = Math.round(ctx.scene.groundY - art.height);
  const shadowRx = Math.max(48, Math.round(art.width * 0.34));
  const points = stagePoints[stage] || {};

  let imageFilter = '';
  if (moodId === 'onFire') imageFilter = 'brightness(1.1)';
  else if (moodId === 'sleepy') imageFilter = 'brightness(0.84)';
  else if (moodId === 'asleep') imageFilter = 'brightness(0.75) saturate(0.65)';
  else if (moodId === 'sulking') imageFilter = 'brightness(0.75) saturate(0.5)';

  let eyeOverlay = '';
  if (!isEgg && points.eye && moodId !== 'sleepy' && moodId !== 'asleep') {
    const ex = Math.round(x + points.eye.x * art.width);
    const ey = Math.round(y + points.eye.y * art.height);
    const r = Math.min(11, Math.max(6, Math.round(art.height * 0.032)));
    const cls =
      moodId === 'onFire'
        ? 'eye-glow-fast'
        : moodId === 'peckish' || moodId === 'sulking'
          ? 'eye-glow eye-glow-dim'
          : 'eye-glow';
    eyeOverlay = `<circle cx="${ex}" cy="${ey}" r="${r}" fill="url(#eyePulseGrad)" class="${cls}"/>`;
  }

  let smoke = '';
  if (!isEgg && points.snout && (moodId === 'happy' || moodId === 'sleepy')) {
    const sx = Math.round(x + points.snout.x * art.width);
    const sy = Math.round(y + points.snout.y * art.height);
    smoke = `<g transform="translate(${sx} ${sy})"><g class="snout-smoke">
      <path d="M 0 0 C 4 -7, -3 -14, 4 -22 C 8 -27, 3 -33, -1 -36" fill="none" stroke="#D8C4C8" stroke-width="1.8" stroke-linecap="round" opacity="0.42"/>
    </g></g>`;
  }

  let mouthFx = '';
  if (!isEgg && points.mouth) {
    const mx = Math.round(x + points.mouth.x * art.width);
    const my = Math.round(y + points.mouth.y * art.height);
    if (moodId === 'happy') mouthFx = mouthPuff(mx, my);
    else if (['onFire', 'hyper', 'hungry'].includes(moodId)) {
      mouthFx = mouthFlame(mx, my, stage, moodId, ctx.scene.width);
    }
  }

  const eggFx = isEgg
    ? eggFireEffects(ctx.scene.dragonX, Math.round(y + art.height * 0.52), art.width, art.height, moodId)
    : '';

  const hyperFx = moodId === 'hyper' ? sparkles(ctx.scene.dragonX, Math.round(y + art.height * 0.5)) : '';
  const rumbleText = moodId === 'hungry'
    ? `<text x="${Math.max(24, Math.round(ctx.scene.dragonX - art.width * 0.46))}" y="${Math.round(ctx.scene.groundY - art.height * 0.44)}" text-anchor="end" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="11" font-weight="700" fill="#F2C14E" letter-spacing="1.2" class="rumble-label">*rumble*</text>`
    : '';

  let zzz = '';
  if (moodId === 'sleepy' || moodId === 'asleep') {
    const zx = !isEgg && points.eye ? Math.round(x + points.eye.x * art.width + 10) : Math.round(x + art.width * 0.65);
    const zy = !isEgg && points.eye ? Math.round(y + points.eye.y * art.height - 16) : Math.round(y + art.height * 0.25);
    zzz = zzzMarks(zx, zy, moodId === 'asleep');
  }

  const dust = moodId === 'asleep' ? dustSpecks(ctx.scene.width, ctx.scene.groundY) : '';
  const breathClass =
    moodId === 'sleepy' || moodId === 'asleep'
      ? 'dragon-breath dragon-breath-slow'
      : moodId === 'hyper'
        ? 'dragon-breath dragon-breath-fast'
        : 'dragon-breath';
  const moodWrapClass = moodId === 'hungry' ? ' class="dragon-rumble"' : '';
  const offsetAttr =
    moodId === 'sulking'
      ? ' transform="translate(0 6)"'
      : moodId === 'peckish'
        ? ' transform="translate(0 3)"'
        : '';
  const origin = `${ctx.scene.dragonX}px ${ctx.scene.groundY}px`;
  const imgStyle = imageFilter ? ` style="filter:${imageFilter}"` : '';

  return {
    transform: { x: ctx.scene.dragonX, y: ctx.scene.groundY, scale: art.scale },
    markup: `<g class="dragon-stage dragon-${stage} mood-${moodId}">
      ${ambientEmbers(ctx.scene.width, ctx.scene.groundY, moodId)}
      ${dust}
      ${hyperFx}
      <ellipse cx="${ctx.scene.dragonX}" cy="${ctx.scene.groundY + 4}" rx="${shadowRx}" ry="10" fill="#050203" opacity="0.55"/>
      <g${moodWrapClass}${offsetAttr}>
        <g class="${breathClass}" style="transform-origin:${origin}">
          ${eggFx}
          <image href="${art.href}" x="${x}" y="${y}" width="${art.width}" height="${art.height}" preserveAspectRatio="xMidYMax meet"${imgStyle}/>
          ${eyeOverlay}
          ${mouthFx}
          ${smoke}
        </g>
      </g>
      ${rumbleText}
      ${zzz}
    </g>`
  };
}

export function dragonAnchors(pet) {
  const meta = manifest[pet.growth.id] || manifest.adult;
  const scale = stageScale(pet.growth.id);
  return {
    width: Math.round(meta.width * scale),
    height: Math.round(meta.height * scale)
  };
}
