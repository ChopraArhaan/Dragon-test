export function vectorDefs(palette) {
  const bodyLight = palette.bodyLight || palette.shellLight;
  const body = palette.body || palette.shell;
  const bodyShade = palette.bodyShade || palette.shellShade;
  const belly = palette.belly || palette.spot;
  const bellyShade = palette.bellyShade || palette.spotDark;
  const horn = palette.horn || palette.crack;
  return `
    <linearGradient id="scaleGrad" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="${bodyLight}"/>
      <stop offset="48%" stop-color="${body}"/>
      <stop offset="100%" stop-color="${bodyShade}"/>
    </linearGradient>
    <linearGradient id="neckDarkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${body}"/>
      <stop offset="100%" stop-color="#3B060B"/>
    </linearGradient>
    <linearGradient id="bellyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${belly}"/>
      <stop offset="100%" stop-color="${bellyShade}"/>
    </linearGradient>
    <linearGradient id="hornGrad" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#120406"/>
      <stop offset="55%" stop-color="${horn}"/>
      <stop offset="100%" stop-color="#F5B841"/>
    </linearGradient>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF0A8"/>
      <stop offset="50%" stop-color="#F5B841"/>
      <stop offset="100%" stop-color="#9E6214"/>
    </linearGradient>
    <radialGradient id="eyeGlowGrad" cx="48%" cy="48%" r="54%">
      <stop offset="0%" stop-color="#FFFBE0"/>
      <stop offset="35%" stop-color="#FFCA3A"/>
      <stop offset="72%" stop-color="#FF6D00"/>
      <stop offset="100%" stop-color="#9B0B00"/>
    </radialGradient>
    <radialGradient id="fireGrad" cx="25%" cy="50%" r="75%">
      <stop offset="0%" stop-color="#FFF9CC"/>
      <stop offset="38%" stop-color="#FFD166"/>
      <stop offset="72%" stop-color="#FF6D00"/>
      <stop offset="100%" stop-color="#B80C09" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="volcanicGlow" cx="50%" cy="58%" r="55%">
      <stop offset="0%" stop-color="#8F1D14" stop-opacity="0.55"/>
      <stop offset="55%" stop-color="#3D0B10" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#0B0609" stop-opacity="0"/>
    </radialGradient>
    <filter id="eyeGlow" x="-45%" y="-45%" width="190%" height="190%">
      <feGaussianBlur stdDeviation="3" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="fireGlow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="4" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="softGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="2.5" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  `;
}

export function moodExpression(moodId, accessories = {}) {
  const bared = moodId === 'onFire' || moodId === 'hungry' || moodId === 'hyper' || accessories.roar;
  const jawDrop = moodId === 'onFire' ? 16 : moodId === 'hungry' || accessories.roar ? 13 : moodId === 'hyper' ? 9 : 0;
  const browDrop =
    moodId === 'onFire' ? 3 :
    moodId === 'hungry' ? 2.5 :
    moodId === 'hyper' ? 1.5 :
    moodId === 'peckish' ? 2 : 0;
  const eyeIntensity =
    moodId === 'onFire' ? 1.0 :
    moodId === 'hyper' || moodId === 'hungry' ? 0.96 :
    moodId === 'sleepy' || moodId === 'asleep' ? 0.35 : 0.9;
  return { bared, jawDrop, browDrop, eyeIntensity };
}

export function drawDragonHead({
  palette,
  moodId = 'happy',
  accessories = {},
  hornScale = 1,
  scar = false
}) {
  const expr = moodExpression(moodId, accessories);
  const sleeping = moodId === 'asleep' || moodId === 'sleepy';
  const jaw = expr.jawDrop;

  // Neck & maroon underside (three-quarter portrait bust)
  const neck = `
    <g class="dragon-neck">
      <path d="M -58 84 C -54 44, -44 12, -26 -8 L 12 4 C 2 28, -2 56, -6 84 Z"
        fill="url(#neckDarkGrad)" stroke="${palette.outline}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M -16 14 C -2 32, 6 58, 4 84 L -18 84 C -16 58, -14 34, -24 18 Z"
        fill="url(#bellyGrad)" stroke="${palette.outline}" stroke-width="1.6"/>
      <path d="M -20 30 Q -8 33 2 30 M -18 46 Q -6 49 4 46 M -17 62 Q -5 65 4 62 M -17 76 Q -5 79 4 76"
        fill="none" stroke="${palette.outline}" stroke-width="1.3" opacity="0.7"/>
      <path d="M -46 22 L -60 16 L -48 34 Z M -52 44 L -66 40 L -53 56 Z M -55 66 L -67 64 L -56 76 Z"
        fill="${palette.spike}" stroke="${palette.outline}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M -38 26 C -30 30, -26 38, -30 46 M -40 48 C -32 52, -28 60, -32 68"
        fill="none" stroke="${palette.bodyShade}" stroke-width="1.5" opacity="0.7" stroke-linecap="round"/>
    </g>
  `;

  // Back horn (swept behind skull)
  const backHorn = `
    <g transform="translate(-14 -26) scale(${hornScale})">
      <path d="M 0 0 C -18 -26, -42 -42, -68 -44 C -48 -30, -32 -14, -14 10 Z"
        fill="#190609" stroke="${palette.outline}" stroke-width="1.6" stroke-linejoin="round"/>
    </g>
  `;

  // Main curved horn (swept back, ridged, gold-tipped)
  const mainHorn = `
    <g transform="translate(-8 -22) scale(${hornScale})">
      <path d="M 0 0 C -16 -30, -44 -52, -74 -56 C -52 -38, -32 -18, -12 10 Z"
        fill="url(#hornGrad)" stroke="${palette.outline}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M -14 -14 C -30 -32, -48 -44, -68 -51"
        fill="none" stroke="#F5B841" stroke-width="1.3" opacity="0.65" stroke-linecap="round"/>
      <path d="M -18 -6 L -12 -18 M -28 -16 L -22 -27 M -39 -26 L -34 -36"
        fill="none" stroke="${palette.outline}" stroke-width="1.2" opacity="0.55" stroke-linecap="round"/>
    </g>
  `;

  // Jaw spikes along cheek & lower jaw
  const jawSpikes = `
    <path d="M -22 6 C -38 8, -50 14, -58 18 C -46 21, -34 20, -20 15 Z"
      fill="${palette.spike}" stroke="${palette.outline}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M -22 17 C -36 22, -46 28, -52 34 C -40 33, -28 29, -16 22 Z"
      fill="${palette.spike}" stroke="${palette.outline}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M -16 26 C -26 33, -32 39, -35 45 C -25 42, -17 37, -10 30 Z"
      fill="${palette.spike}" stroke="${palette.outline}" stroke-width="1.4" stroke-linejoin="round"/>
  `;

  // Inner mouth cavity & fiery throat glow when bared
  const mouthCavity = expr.bared ? `
    <path d="M 2 6 Q 28 8 54 2 L 50 ${10 + jaw} Q 24 ${16 + jaw} -4 ${12 + jaw} Z"
      fill="#1A0306"/>
    <path d="M 6 8 Q 26 9 44 6 L 41 ${8 + jaw * 0.72} Q 22 ${12 + jaw * 0.72} 4 ${9 + jaw * 0.72} Z"
      fill="url(#fireGrad)" opacity="0.85"/>
  ` : '';

  // Lower jaw + lower fangs
  const lowerJaw = `
    <g transform="translate(0 ${jaw})">
      <path d="M -14 10 C 6 12, 30 11, 50 6 C 55 5, 57 9, 52 14 C 36 23, 12 26, -12 21 Z"
        fill="url(#bellyGrad)" stroke="${palette.outline}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M 4 17 Q 24 19 44 13" fill="none" stroke="${palette.outline}" stroke-width="1.1" opacity="0.55"/>
      ${expr.bared ? `
        <path d="M 10 10 L 14 0 L 18 10 Z" fill="#FFF7E0" stroke="${palette.outline}" stroke-width="1"/>
        <path d="M 23 9 L 27 0 L 31 9 Z" fill="#FFF7E0" stroke="${palette.outline}" stroke-width="1"/>
        <path d="M 35 8 L 39 -1 L 43 7 Z" fill="#FFF7E0" stroke="${palette.outline}" stroke-width="1"/>
        <path d="M 45 6 L 48 -3 L 51 6 Z" fill="#FFF7E0" stroke="${palette.outline}" stroke-width="1"/>
      ` : ''}
    </g>
  `;

  // Upper skull & angular snout
  const skull = `
    <path d="M -30 14 C -34 -6, -24 -28, -2 -32 C 16 -35, 36 -22, 56 -11 C 63 -7, 65 0, 58 6 C 42 11, 18 12, 0 10 C -10 10, -20 18, -30 14 Z"
      fill="url(#scaleGrad)" stroke="${palette.outline}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M 24 -16 C 36 -12, 46 -8, 54 -4"
      fill="none" stroke="${palette.bodyLight}" stroke-width="1.8" opacity="0.7" stroke-linecap="round"/>
    <path d="M -6 -22 C 6 -24, 18 -21, 28 -15"
      fill="none" stroke="#F5B841" stroke-width="1.2" opacity="0.45" stroke-linecap="round"/>
    <path d="M -16 -2 C -10 2, -6 6, -12 10"
      fill="none" stroke="${palette.bodyShade}" stroke-width="1.4" opacity="0.75" stroke-linecap="round"/>
    <path d="M 47 -5 C 50 -8, 55 -7, 55 -3 C 52 -1, 48 -2, 47 -5 Z"
      fill="#0E0204" stroke="${palette.outline}" stroke-width="0.8"/>
  `;

  // Upper fangs
  const upperTeeth = expr.bared ? `
    <path d="M 14 9 L 18 19 L 22 9 Z" fill="#FFF8E6" stroke="${palette.outline}" stroke-width="1"/>
    <path d="M 27 8 L 31 18 L 35 8 Z" fill="#FFF8E6" stroke="${palette.outline}" stroke-width="1"/>
    <path d="M 39 7 L 43 16 L 46 6 Z" fill="#FFF8E6" stroke="${palette.outline}" stroke-width="1"/>
    <path d="M 49 5 L 52 15 L 55 4 Z" fill="#FFF8E6" stroke="${palette.outline}" stroke-width="1"/>
  ` : moodId === 'happy' || moodId === 'peckish' ? `
    <path d="M 43 6 L 46 13 L 49 6 Z" fill="#FFF8E6" stroke="${palette.outline}" stroke-width="0.9"/>
  ` : '';

  // Wide furious eye (glowing orange-yellow iris, black vertical slit pupil, dark rim, highlight)
  const eye = sleeping ? `
    <g transform="translate(15 -11)">
      <path d="M -12 1 Q 2 8 14 0" fill="none" stroke="${palette.outline}" stroke-width="3" stroke-linecap="round"/>
      <path d="M -10 2 Q 2 7 12 1" fill="none" stroke="#FF7B00" stroke-width="1.2" opacity="0.5" stroke-linecap="round"/>
    </g>
  ` : `
    <g transform="translate(15 -11)">
      <path d="M -14 0 C -8 -10, 8 -10, 14 -1 C 9 9, -7 10, -14 0 Z"
        fill="#0E0203" stroke="${palette.outline}" stroke-width="2"/>
      <path d="M -11.5 0 C -6.5 -8, 6.5 -8, 11.5 -1 C 7 7, -5.5 7.5, -11.5 0 Z"
        fill="url(#eyeGlowGrad)" filter="url(#eyeGlow)" opacity="${expr.eyeIntensity}"/>
      <path d="M 1 -6.8 C 3.2 -2.5, 3.2 2.5, 1 6.8 C -1.2 2.5, -1.2 -2.5, 1 -6.8 Z"
        fill="#080102"/>
      <circle cx="-3.5" cy="-2.8" r="1.7" fill="#FFFDF0" opacity="0.95"/>
    </g>
  `;

  // Heavy angled brow ridge slanting sharply down toward the nose
  const brow = `
    <g transform="translate(0 ${expr.browDrop})">
      <path d="M -6 -29 C 6 -27, 20 -20, 34 -12 C 29 -9, 14 -13, -4 -21 C -8 -23, -10 -28, -6 -29 Z"
        fill="${palette.bodyShade}" stroke="${palette.outline}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M -4 -26 C 8 -23, 20 -17, 31 -11"
        fill="none" stroke="#F5B841" stroke-width="1.1" opacity="0.55" stroke-linecap="round"/>
    </g>
  `;

  // Battle scar across brow/cheek
  const scarMarkup = scar ? `
    <path d="M 2 -28 L 15 -2 M 6 -21 L 11 -23 M 9 -12 L 14 -14"
      fill="none" stroke="#360408" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M 3 -28 L 16 -2"
      fill="none" stroke="#FF8A7A" stroke-width="0.7" stroke-linecap="round" opacity="0.55"/>
  ` : '';

  // Nostril smoke + drifting embers
  const smokeAndEmbers = moodId === 'asleep' ? '' : `
    <g class="smoke" transform="translate(54 -6)">
      <path d="M 0 0 C 5 -7, -2 -14, 5 -22 C 10 -27, 5 -34, 0 -37"
        fill="none" stroke="#D8C4C8" stroke-width="2.2" stroke-linecap="round" opacity="0.52"/>
      <path d="M 4 -4 C 10 -10, 6 -18, 12 -24"
        fill="none" stroke="#B8A3A8" stroke-width="1.4" stroke-linecap="round" opacity="0.35"/>
    </g>
    <g class="embers" filter="url(#fireGlow)">
      <circle cx="64" cy="-22" r="1.8" fill="#FFB703"/>
      <circle cx="72" cy="-8" r="1.3" fill="#FF6D00"/>
      <circle cx="-48" cy="-42" r="1.6" fill="#FFD166"/>
    </g>
  `;

  return `<g class="dragon-head-vec">${neck}${backHorn}${mouthCavity}${lowerJaw}${skull}${jawSpikes}${upperTeeth}${eye}${brow}${scarMarkup}${mainHorn}${smokeAndEmbers}</g>`;
}
