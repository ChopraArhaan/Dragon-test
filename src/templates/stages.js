import fs from 'node:fs';
import path from 'node:path';

const ART_DIR = path.resolve('assets/dragon');
const manifest = JSON.parse(fs.readFileSync(path.join(ART_DIR, 'manifest.json'), 'utf8'));
const stagePoints = JSON.parse(fs.readFileSync(path.join(ART_DIR, 'stages.json'), 'utf8'));
const cache = new Map();

function stageScale(stageId) {
  const raw = Number(stagePoints[stageId]?.scale) || 0.56;
  return Math.min(1, Math.max(0.1, raw));
}

function loadStageArt(stageId) {
  if (cache.has(stageId)) return cache.get(stageId);
  const meta = manifest[stageId] || manifest.adult;
  const scale = stageScale(stageId);
  const buf = fs.readFileSync(path.join(ART_DIR, meta.file));
  const entry = {
    href: `data:image/webp;base64,${buf.toString('base64')}`,
    width: Math.round(meta.width * scale),
    height: Math.round(meta.height * scale),
    scale
  };
  cache.set(stageId, entry);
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

function eyelidOverlay(ex, ey, rx, ry, points, mode) {
  const lidColor = points.lidColor || '#791b1f';
  const lidShade = points.lidShade || '#4b1113';
  const gradDef = `<defs><linearGradient id="lidGrad" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="${lidColor}"/><stop offset="100%" stop-color="${lidShade}"/></linearGradient></defs>`;

  if (mode === 'half') {
    const upperPath = `M ${ex - rx} ${ey} A ${rx} ${ry} 0 0 1 ${ex + rx} ${ey} Q ${ex} ${ey + 1.5} ${ex - rx} ${ey} Z`;
    const outerPath = `M ${ex - rx - 1.2} ${ey} A ${rx + 1.2} ${ry + 1.2} 0 0 1 ${ex + rx + 1.2} ${ey} Q ${ex} ${ey + 2} ${ex - rx - 1.2} ${ey} Z`;
    return `<g class="eyelid eyelid-half">
      ${gradDef}
      <path d="${outerPath}" fill="url(#lidGrad)" opacity="0.45"/>
      <path d="${upperPath}" fill="url(#lidGrad)" opacity="0.96"/>
      <path d="M ${ex - rx * 0.65} ${ey - ry * 0.55} Q ${ex} ${ey - ry * 0.9} ${ex + rx * 0.65} ${ey - ry * 0.55}" fill="none" stroke="#C94A4A" stroke-width="0.9" opacity="0.45" stroke-linecap="round"/>
      <path d="M ${ex - rx} ${ey} Q ${ex} ${ey + 1.5} ${ex + rx} ${ey}" fill="none" stroke="#360509" stroke-width="1.5" stroke-linecap="round"/>
    </g>`;
  }

  return `<g class="eyelid eyelid-closed">
    ${gradDef}
    <ellipse cx="${ex}" cy="${ey}" rx="${rx + 1.8}" ry="${ry + 1.8}" fill="url(#lidGrad)" opacity="0.45"/>
    <ellipse cx="${ex}" cy="${ey}" rx="${rx}" ry="${ry}" fill="url(#lidGrad)" opacity="0.97"/>
    <path d="M ${ex - rx * 0.65} ${ey - ry * 0.45} Q ${ex} ${ey - ry * 0.85} ${ex + rx * 0.65} ${ey - ry * 0.45}" fill="none" stroke="#C94A4A" stroke-width="0.9" opacity="0.45" stroke-linecap="round"/>
    <path d="M ${ex - rx + 1} ${ey + Math.round(ry * 0.15)} Q ${ex} ${ey + Math.round(ry * 0.68)} ${ex + rx - 1} ${ey + Math.round(ry * 0.15)}" fill="none" stroke="#360509" stroke-width="1.6" stroke-linecap="round"/>
  </g>`;
}

function mouthPuff(mx, my) {
  return `<g transform="translate(${mx} ${my})" class="mouth-puff">
    <path d="M 0 0 C 8 -6, 18 -6, 26 -1 C 18 4, 9 5, 0 2 Z" fill="url(#mouthPuffGrad)"/>
    <path d="M 2 0 C 7 -3, 13 -3, 17 0 C 13 2, 7 2, 2 1 Z" fill="#FFF7CC" opacity="0.85"/>
  </g>`;
}

export function renderDragon(ctx) {
  const stage = ctx.pet.growth.id;
  const moodId = ctx.pet.mood.id;
  const isEgg = stage === 'egg';
  const art = loadStageArt(stage);
  const x = Math.round(ctx.scene.dragonX - art.width / 2);
  const y = Math.round(ctx.scene.groundY - art.height);
  const shadowRx = Math.max(48, Math.round(art.width * 0.34));
  const points = stagePoints[stage] || {};

  let imageFilter = '';
  if (moodId === 'sleepy') imageFilter = 'brightness(0.84)';
  else if (moodId === 'asleep') imageFilter = 'brightness(0.75) saturate(0.65)';
  else if (moodId === 'sulking') imageFilter = 'brightness(0.75) saturate(0.5)';

  let eyeOverlay = '';
  if (!isEgg && points.eye) {
    const ex = Math.round(x + points.eye.x * art.width);
    const ey = Math.round(y + points.eye.y * art.height);
    const rx = Math.max(6, Math.round((points.eyeSize?.rx || 0.025) * art.width));
    const ry = Math.max(4, Math.round((points.eyeSize?.ry || 0.02) * art.height));
    const r = Math.min(11, Math.max(6, Math.round(art.height * 0.032)));

    if (moodId === 'sleepy' || moodId === 'asleep') {
      eyeOverlay = eyelidOverlay(ex, ey, rx, ry, points, 'closed');
    } else if (moodId === 'peckish') {
      eyeOverlay = `<circle cx="${ex}" cy="${ey + Math.round(ry * 0.35)}" r="${Math.max(5, Math.round(r * 0.75))}" fill="url(#eyePulseGrad)" class="eye-glow eye-glow-dim"/>${eyelidOverlay(ex, ey, rx, ry, points, 'half')}`;
    } else if (moodId === 'sulking') {
      eyeOverlay = `<circle cx="${ex}" cy="${ey}" r="${r}" fill="url(#eyePulseGrad)" class="eye-glow eye-glow-dim"/>`;
    } else {
      eyeOverlay = `<circle cx="${ex}" cy="${ey}" r="${r}" fill="url(#eyePulseGrad)" class="eye-glow"/>`;
    }
  }

  let smoke = '';
  if (!isEgg && points.snout && (moodId === 'happy' || moodId === 'sleepy')) {
    const sx = Math.round(x + points.snout.x * art.width);
    const sy = Math.round(y + points.snout.y * art.height);
    smoke = `<g transform="translate(${sx} ${sy})" class="snout-smoke">
      <path d="M 0 0 C 4 -7, -3 -14, 4 -22 C 8 -27, 3 -33, -1 -36" fill="none" stroke="#D8C4C8" stroke-width="1.8" stroke-linecap="round" opacity="0.42"/>
    </g>`;
  }

  let puff = '';
  if (!isEgg && points.mouth && moodId === 'happy') {
    const mx = Math.round(x + points.mouth.x * art.width);
    const my = Math.round(y + points.mouth.y * art.height);
    puff = mouthPuff(mx, my);
  }

  let zzz = '';
  if (moodId === 'sleepy' || moodId === 'asleep') {
    const zx = !isEgg && points.eye ? Math.round(x + points.eye.x * art.width + 10) : Math.round(x + art.width * 0.65);
    const zy = !isEgg && points.eye ? Math.round(y + points.eye.y * art.height - 16) : Math.round(y + art.height * 0.25);
    zzz = zzzMarks(zx, zy, moodId === 'asleep');
  }

  const dust = moodId === 'asleep' ? dustSpecks(ctx.scene.width, ctx.scene.groundY) : '';
  const breathClass = moodId === 'sleepy' || moodId === 'asleep' ? 'dragon-breath dragon-breath-slow' : 'dragon-breath';
  const droopAttr = moodId === 'sulking' ? ' transform="translate(0 6)"' : '';
  const origin = `${ctx.scene.dragonX}px ${ctx.scene.groundY}px`;
  const imgStyle = imageFilter ? ` style="filter:${imageFilter}"` : '';

  return {
    transform: { x: ctx.scene.dragonX, y: ctx.scene.groundY, scale: art.scale },
    markup: `<g class="dragon-stage dragon-${stage} mood-${moodId}">
      ${ambientEmbers(ctx.scene.width, ctx.scene.groundY, moodId)}
      ${dust}
      <ellipse cx="${ctx.scene.dragonX}" cy="${ctx.scene.groundY + 4}" rx="${shadowRx}" ry="10" fill="#050203" opacity="0.55"/>
      <g${droopAttr}>
        <g class="${breathClass}" style="transform-origin:${origin}">
          <image href="${art.href}" x="${x}" y="${y}" width="${art.width}" height="${art.height}" preserveAspectRatio="xMidYMax meet"${imgStyle}/>
          ${eyeOverlay}
          ${puff}
          ${smoke}
        </g>
      </g>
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
