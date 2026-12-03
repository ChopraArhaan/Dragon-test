import { REWARD_COLORS } from './palette.js';
import { drawDragonHead } from './dragon-head.js';
import { drawFace, drawMoodEffects } from './moods.js';
import { drawAccessories, drawCompanion } from './accessories.js';

const STAGE_SPECS = {
  hatchling: { scale: 0.74, hornScale: 0.62, wingScale: 0.64, glow: 0.25, scar: false, gold: false },
  young: { scale: 0.88, hornScale: 0.85, wingScale: 0.86, glow: 0.45, scar: false, gold: false },
  adult: { scale: 1.0, hornScale: 1.08, wingScale: 1.0, glow: 0.75, scar: true, gold: true },
  elder: { scale: 1.1, hornScale: 1.3, wingScale: 1.14, glow: 1.0, scar: true, gold: true }
};

function makeDragonGeo(spec) {
  const s = spec.scale;
  return {
    type: 'dragon',
    bodyTop: -38,
    rows: [8, 12, 15, 18, 20, 22, 23, 24, 24, 24, 23, 22, 21, 19, 17, 15, 13, 11, 8],
    head: { x: 6, y: -76, w: 32, h: 24 },
    eye: { x: 25, y: -73, w: 12, h: 8 },
    snout: { x: 38, y: -64, w: 16, h: 9 },
    neck: { x: 10, y: -52, w: 17, h: 16 },
    paw: { x: 28, y: -12 },
    tail: { x: -20, y: -16, scale: s },
    wing: { x: -6, y: -36, scale: spec.wingScale },
    frontWing: { x: 8, y: -36, scale: spec.wingScale * 0.65 },
    headTop: -82,
    headCenterX: 22,
    top: -92 * spec.hornScale,
    horn: spec.hornScale,
    legs: { y: -9, left: -18, right: 8, w: 10 },
    belly: { x: 4, y: -32, w: 16, h: 22 },
    mouth: { x: 44, y: -54 },
    nostril: { x: 54, y: -64 },
    scale: s
  };
}

export const GEOMETRY = {
  egg: {
    bodyTop: -40,
    top: -44,
    headTop: -38,
    headCenterX: 0,
    eye: { x: -6, y: -25, w: 12, h: 6 },
    snout: { x: 8, y: -26, w: 7, h: 5 },
    neck: { x: -9, y: -21, w: 18, h: 9 },
    paw: { x: 14, y: -6 },
    mouth: { x: 8, y: -22 },
    nostril: { x: 12, y: -24 },
    tail: { x: -14, y: -8, scale: 0.4 },
    wing: { x: -12, y: -20, scale: 0.34 },
    frontWing: { x: 12, y: -20, scale: 0.26 },
    legs: { y: -3, left: -8, right: 4, w: 6 },
    belly: { x: -11, y: -32, w: 22, h: 26 },
    scale: 1
  },
  hatchling: makeDragonGeo(STAGE_SPECS.hatchling),
  young: makeDragonGeo(STAGE_SPECS.young),
  adult: makeDragonGeo(STAGE_SPECS.adult),
  elder: makeDragonGeo(STAGE_SPECS.elder)
};

function drawWing(ctx, layer) {
  const { palette, pet } = ctx;
  const spec = STAGE_SPECS[pet.growth.id] || STAGE_SPECS.adult;
  const mood = pet.mood.id;
  const droop = pet.accessories.droopyWings || mood === 'sulking';
  const isFront = layer === 'front';
  const s = spec.wingScale * (isFront ? 0.68 : 1.0);
  const ox = isFront ? 8 : -6;
  const oy = -36;
  const cls = droop
    ? 'wing-flap wing-droop'
    : mood === 'hyper' || mood === 'onFire'
      ? `wing-flap wing-flap-fast${isFront ? ' wing-front' : ''}`
      : mood === 'sleepy' || mood === 'asleep'
        ? `wing-flap wing-slow${isFront ? ' wing-front' : ''}`
        : `wing-flap${isFront ? ' wing-front' : ''}`;

  const membrane = `
    M 0 0
    C -10 -22, -24 -40, -48 -48
    C -44 -34, -46 -22, -56 -14
    C -42 -12, -36 -4, -42 6
    C -28 2, -20 6, -18 14
    C -10 8, -4 6, 0 0 Z
  `;
  const flameTrim = pet.accessories.flameWings
    ? `<path d="M -48 -48 C -42 -36, -45 -22, -56 -14" fill="none" stroke="${REWARD_COLORS.flameWing}" stroke-width="2.6" filter="url(#fireGlow)" stroke-linecap="round"/>`
    : '';

  return `
    <g transform="translate(${ox} ${oy}) scale(${s})" class="${cls}" opacity="${isFront ? '0.92' : '0.88'}">
      <path d="${membrane}" fill="url(#wingGrad)" stroke="${palette.outline}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M 0 0 C -14 -16, -28 -30, -48 -48" fill="none" stroke="${palette.wingBone}" stroke-width="2" stroke-linecap="round"/>
      <path d="M -16 -18 C -26 -18, -38 -17, -54 -14" fill="none" stroke="${palette.wingBone}" stroke-width="1.2" opacity="0.7" stroke-linecap="round"/>
      <path d="M -12 -11 C -22 -8, -30 -2, -40 5" fill="none" stroke="${palette.wingBone}" stroke-width="1.1" opacity="0.6" stroke-linecap="round"/>
      <path d="M -48 -48 L -53 -54 L -45 -50 Z" fill="#FFF0C9" stroke="${palette.outline}" stroke-width="0.9"/>
      ${flameTrim}
    </g>
  `;
}

function drawTail(ctx) {
  const { palette, pet } = ctx;
  const mood = pet.mood.id;
  const cls =
    mood === 'sulking' || mood === 'asleep'
      ? 'tail-wag tail-droop'
      : mood === 'hyper' || mood === 'onFire'
        ? 'tail-wag tail-wag-fast'
        : mood === 'sleepy'
          ? 'tail-wag tail-wag-slow'
          : 'tail-wag';

  return `
    <g transform="translate(-18 -14)" class="${cls}">
      <path d="M 2 -4 C -14 0, -28 8, -42 2 C -50 -2, -56 -10, -60 -16 C -52 -12, -44 -6, -34 -4 C -22 -2, -10 -10, 4 -12 Z"
        fill="url(#scaleGrad)" stroke="${palette.outline}" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M -60 -16 L -70 -20 L -64 -10 L -56 -12 Z"
        fill="${palette.spike}" stroke="${palette.outline}" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M -22 -2 L -25 -9 L -18 -5 Z M -36 -3 L -40 -10 L -32 -5 Z"
        fill="${palette.spike}" stroke="${palette.outline}" stroke-width="0.9"/>
    </g>
  `;
}

function drawBody(ctx) {
  const { palette, pet } = ctx;
  const spec = STAGE_SPECS[pet.growth.id] || STAGE_SPECS.adult;

  const torso = `
    <path d="M -22 -8 C -26 -24, -18 -40, 0 -42 C 10 -43, 16 -52, 18 -60 L 28 -54 C 24 -40, 26 -24, 22 -8 C 16 2, -14 2, -22 -8 Z"
      fill="url(#scaleGrad)" stroke="${palette.outline}" stroke-width="1.8" stroke-linejoin="round"/>
  `;

  const belly = `
    <path d="M 4 -34 C 14 -32, 21 -22, 19 -10 C 17 -2, 6 0, 2 -6 C 1 -16, 2 -26, 4 -34 Z"
      fill="url(#bellyGrad)" stroke="${palette.outline}" stroke-width="1.2"/>
    <path d="M 4 -26 Q 12 -25 18 -22 M 3 -19 Q 12 -18 19 -15 M 3 -12 Q 11 -11 17 -9"
      fill="none" stroke="${palette.outline}" stroke-width="1" opacity="0.65"/>
  `;

  const spines = `
    <path d="M -8 -41 L -12 -49 L -2 -42 Z M -17 -32 L -24 -38 L -14 -27 Z M -22 -20 L -29 -24 L -20 -15 Z"
      fill="${spec.gold ? 'url(#goldGrad)' : palette.spike}" stroke="${palette.outline}" stroke-width="1"/>
  `;

  const legs = `
    <g class="dragon-legs">
      <path d="M -16 -12 C -22 -6, -22 0, -14 2 L -4 2 C -4 -4, -6 -10, -10 -12 Z"
        fill="${palette.bodyShade}" stroke="${palette.outline}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M -16 2 L -19 5 L -14 3 Z M -11 2 L -13 5 L -9 3 Z M -6 2 L -7 5 L -4 3 Z"
        fill="#FFF0C9" stroke="${palette.outline}" stroke-width="0.7"/>
      <path d="M 6 -12 C 4 -5, 6 0, 14 2 L 24 2 C 24 -4, 20 -10, 14 -12 Z"
        fill="url(#scaleGrad)" stroke="${palette.outline}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M 14 2 L 12 5 L 16 3 Z M 19 2 L 18 5 L 21 3 Z M 23 2 L 23 5 L 25 3 Z"
        fill="#FFF0C9" stroke="${palette.outline}" stroke-width="0.7"/>
    </g>
  `;

  const goldShoulder = spec.gold ? `
    <path d="M 6 -38 C 14 -40, 20 -34, 18 -26 C 12 -28, 8 -32, 6 -38 Z"
      fill="url(#goldGrad)" stroke="${palette.outline}" stroke-width="1" opacity="0.85"/>
  ` : '';

  return `${torso}${belly}${spines}${goldShoulder}${legs}`;
}

function drawBreath(ctx) {
  const { pet } = ctx;
  const mood = pet.mood.id;
  if (mood === 'asleep' || mood === 'sleepy' || mood === 'peckish') return '';
  if (mood === 'sulking') {
    return `<circle cx="52" cy="-54" r="3" fill="#FF6D00" filter="url(#fireGlow)" class="flame flame-ember"/>`;
  }
  const big = mood === 'onFire' || pet.accessories.roar;
  const scale = big ? 1.45 : mood === 'hyper' ? 1.15 : 0.85;
  const cls = big ? 'flame flame-huge' : 'flame';

  return `
    <g transform="translate(52 -56) scale(${scale})" class="${cls}" filter="url(#fireGlow)">
      <path d="M 0 0 C 12 -10, 28 -12, 42 -4 C 32 0, 38 6, 48 8 C 32 14, 16 12, 0 6 Z" fill="url(#fireGrad)"/>
      <path d="M 2 1 C 10 -4, 20 -4, 28 1 C 20 5, 10 5, 2 3 Z" fill="#FFF7CC" opacity="0.9"/>
      <circle cx="38" cy="-10" r="1.8" fill="#FFD166"/>
      <circle cx="46" cy="2" r="1.5" fill="#FF8800"/>
    </g>
  `;
}

function drawAura(ctx) {
  const { pet } = ctx;
  const spec = STAGE_SPECS[pet.growth.id] || STAGE_SPECS.adult;
  const intense = pet.accessories.goldenAura || pet.mood.id === 'onFire' || spec.glow >= 0.75;
  if (!intense && spec.glow < 0.4) return '';

  return `
    <g class="aura">
      <ellipse cx="4" cy="-42" rx="54" ry="48" fill="url(#auraGrad)" opacity="${spec.glow}"/>
      <circle cx="-38" cy="-62" r="2" fill="#FFB703" filter="url(#fireGlow)"/>
      <circle cx="46" cy="-78" r="1.8" fill="#FF6D00" filter="url(#fireGlow)"/>
      <circle cx="54" cy="-34" r="1.5" fill="#FFD166" filter="url(#fireGlow)"/>
    </g>
  `;
}

function drawEgg(ctx) {
  const { palette, pet } = ctx;
  const crack = pet.growth.eggCrack || 0;
  const wobble = crack > 0.7 ? 'egg-wobble egg-wobble-hard' : pet.mood.id === 'asleep' ? 'egg-sleep' : 'egg-wobble';

  const nest = `
    <path d="M -32 -4 C -24 6, 24 6, 32 -4 C 24 -10, -24 -10, -32 -4 Z"
      fill="${palette.nest}" stroke="${palette.outline}" stroke-width="1.6"/>
    <path d="M -26 -2 C -12 3, 12 3, 26 -2" fill="none" stroke="${palette.nestLight}" stroke-width="2" stroke-linecap="round"/>
  `;

  const shell = `
    <path d="M 0 -46 C 18 -46, 24 -24, 22 -8 C 20 2, -20 2, -22 -8 C -24 -24, -18 -46, 0 -46 Z"
      fill="${palette.shell}" stroke="${palette.outline}" stroke-width="1.8"/>
    <path d="M -10 -40 C -14 -28, -14 -14, -8 -4" fill="none" stroke="${palette.shellLight}" stroke-width="2.5" opacity="0.55" stroke-linecap="round"/>
    <path d="M 6 -34 C 12 -30, 14 -22, 8 -18 C 3 -16, 2 -28, 6 -34 Z" fill="${palette.spot}" opacity="0.7"/>
  `;

  const cracks = crack > 0.15 ? `
    <path d="M -2 -36 L 4 -28 L -3 -20 L 5 -12" fill="none" stroke="${palette.crack}" stroke-width="${1.2 + crack}" filter="url(#fireGlow)" stroke-linecap="round"/>
  ` : '';

  return `<g class="${wobble}">${nest}${shell}${cracks}</g>`;
}

function dragonTransform(pet, scene) {
  const spec = STAGE_SPECS[pet.growth.id] || { scale: 1 };
  let x = scene.dragonX;
  let y = scene.groundY;
  let scale = spec.scale;
  let rotate = 0;
  let mirror = false;

  if (pet.mood.id === 'asleep') {
    x = scene.width - 132;
    y = scene.groundY + 5;
    scale *= 0.72;
    rotate = 10;
  } else if (pet.mood.id === 'sleepy') {
    y += 3;
    scale *= 0.96;
    rotate = -4;
  } else if (pet.mood.id === 'sulking') {
    mirror = true;
    scale *= 0.96;
    rotate = -2;
  } else if (pet.mood.id === 'hyper') {
    y -= 18;
  } else if (pet.mood.id === 'onFire') {
    y -= 2;
  }

  const px = 3.15;
  const safeScale = Math.max(0.2, scale);
  const sx = px * safeScale * (mirror ? -1 : 1);
  const sy = px * safeScale;
  return { attr: `translate(${x} ${y}) rotate(${rotate}) scale(${sx} ${sy})`, x, y, scale, mirror };
}

export function renderDragon(ctx) {
  const { pet, palette } = ctx;
  const transform = dragonTransform(pet, ctx.scene);
  const stage = pet.growth.id;
  const spec = STAGE_SPECS[stage] || STAGE_SPECS.adult;
  const parts = ['<ellipse cx="0" cy="3" rx="30" ry="6" fill="#0B121C" opacity=".28"/>'];

  if (stage === 'egg') {
    parts.push(drawAura(ctx), drawEgg(ctx), drawAccessories(ctx, 'egg-body'), drawAccessories(ctx, 'egg-overlay'), drawCompanion(ctx), drawMoodEffects(ctx), drawAccessories(ctx, 'floating'));
  } else {
    const head = `<g transform="translate(22 -64)">${drawDragonHead({
      palette,
      moodId: pet.mood.id,
      accessories: pet.accessories,
      hornScale: spec.hornScale,
      scar: spec.scar
    })}</g>`;
    parts.push(
      drawAura(ctx),
      drawTail(ctx),
      drawWing(ctx, 'back'),
      drawWing(ctx, 'front'),
      drawBody(ctx),
      drawAccessories(ctx, 'body'),
      head,
      pet.accessories.heartEyes ? drawFace(ctx) : '',
      pet.accessories.scarf ? drawAccessories(ctx, 'neck') : '',
      drawAccessories(ctx, 'head'),
      drawBreath(ctx),
      drawAccessories(ctx, 'held'),
      drawCompanion(ctx),
      drawMoodEffects(ctx),
      drawAccessories(ctx, 'floating')
    );
  }

  return {
    transform,
    markup: `<g transform="${transform.attr}" class="dragon-stage dragon-${stage} mood-${pet.mood.id}"><g class="dragon-motion">${parts.join('')}</g></g>`
  };
}

export function dragonAnchors(pet) {
  return GEOMETRY[pet.growth.id] || GEOMETRY.adult;
}
