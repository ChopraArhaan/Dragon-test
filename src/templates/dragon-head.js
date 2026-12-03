export function vectorDefs(palette) {
  const bodyLight = palette.bodyLight || palette.shellLight;
  const body = palette.body || palette.shell;
  const bodyShade = palette.bodyShade || palette.shellShade;
  const belly = palette.belly || palette.spot;
  const bellyShade = palette.bellyShade || palette.spotDark;
  const wing = palette.wing || palette.shellShade;
  const horn = palette.horn || palette.crack;
  return `
    <linearGradient id="scaleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bodyLight}"/>
      <stop offset="52%" stop-color="${body}"/>
      <stop offset="100%" stop-color="${bodyShade}"/>
    </linearGradient>
    <linearGradient id="bellyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${belly}"/>
      <stop offset="100%" stop-color="${bellyShade}"/>
    </linearGradient>
    <linearGradient id="wingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bodyShade}"/>
      <stop offset="55%" stop-color="${wing}"/>
      <stop offset="100%" stop-color="${palette.outline}"/>
    </linearGradient>
    <linearGradient id="hornGrad" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${palette.outline}"/>
      <stop offset="65%" stop-color="${horn}"/>
      <stop offset="100%" stop-color="#F5B841"/>
    </linearGradient>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF0A8"/>
      <stop offset="50%" stop-color="#F5B841"/>
      <stop offset="100%" stop-color="#9E6214"/>
    </linearGradient>
    <radialGradient id="eyeGlowGrad" cx="48%" cy="48%" r="55%">
      <stop offset="0%" stop-color="#FFF7B2"/>
      <stop offset="45%" stop-color="#FFB703"/>
      <stop offset="85%" stop-color="#FF5400"/>
      <stop offset="100%" stop-color="#7A0B00"/>
    </radialGradient>
    <radialGradient id="fireGrad" cx="30%" cy="50%" r="70%">
      <stop offset="0%" stop-color="#FFF9CC"/>
      <stop offset="35%" stop-color="#FFD166"/>
      <stop offset="70%" stop-color="#FF6D00"/>
      <stop offset="100%" stop-color="#B80C09" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="auraGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FF7B00" stop-opacity="0.45"/>
      <stop offset="60%" stop-color="#D62828" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#D62828" stop-opacity="0"/>
    </radialGradient>
    <filter id="eyeGlow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="2.4" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="fireGlow" x="-35%" y="-35%" width="170%" height="170%">
      <feGaussianBlur stdDeviation="4.5" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="softGlow" x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="2.5" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  `;
}

export function moodExpression(moodId, accessories = {}) {
  const open = moodId === 'onFire' || moodId === 'hungry' || moodId === 'hyper' || accessories.roar;
  const jawDrop = moodId === 'onFire' ? 14 : moodId === 'hungry' || accessories.roar ? 12 : moodId === 'hyper' ? 9 : 0;
  const browAngle =
    moodId === 'onFire' ? 18 :
    moodId === 'hungry' ? 16 :
    moodId === 'hyper' ? 14 :
    moodId === 'peckish' ? 12 :
    moodId === 'sulking' ? 6 :
    moodId === 'sleepy' || moodId === 'asleep' ? 2 : 10;
  const eyeIntensity =
    moodId === 'onFire' ? 1.15 :
    moodId === 'hyper' || moodId === 'hungry' ? 1 :
    moodId === 'asleep' || moodId === 'sleepy' ? 0.35 : 0.85;
  return { open, jawDrop, browAngle, eyeIntensity };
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

  // Back horn (darker, offset behind skull)
  const backHorn = `
    <path d="M -8 -18 C -22 -42, -38 -56, -54 -62 C -40 -48, -28 -32, -18 -10 Z"
      transform="scale(${hornScale})" fill="${palette.outline}" stroke="#2D0B10" stroke-width="1"/>
  `;

  // Main curved horn with ridge & gold tip
  const mainHorn = `
    <g transform="translate(-4 -20) scale(${hornScale})">
      <path d="M 0 0 C -14 -26, -34 -46, -58 -52 C -42 -36, -24 -18, -10 8 Z"
        fill="url(#hornGrad)" stroke="${palette.outline}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M -12 -14 C -24 -28, -38 -40, -52 -47"
        fill="none" stroke="#F5B841" stroke-width="1.2" opacity="0.55" stroke-linecap="round"/>
    </g>
  `;

  // Cheek & jaw spikes
  const cheekSpikes = `
    <path d="M -16 4 C -28 8, -36 14, -44 16 C -34 19, -24 18, -14 13 Z"
      fill="${palette.spike}" stroke="${palette.outline}" stroke-width="1.3"/>
    <path d="M -18 14 C -28 20, -34 26, -38 30 C -28 28, -20 24, -12 18 Z"
      fill="${palette.spike}" stroke="${palette.outline}" stroke-width="1.2"/>
  `;

  // Lower jaw (drops down when snarling/roaring)
  const lowerJaw = `
    <g transform="translate(0 ${jaw})">
      <path d="M -10 10 C 6 12, 24 11, 38 7 C 42 5, 44 8, 40 12 C 28 20, 10 22, -10 18 Z"
        fill="url(#bellyGrad)" stroke="${palette.outline}" stroke-width="1.8" stroke-linejoin="round"/>
      ${expr.open ? `
        <path d="M 10 10 L 14 2 L 18 10 Z" fill="#FFF3D2" stroke="${palette.outline}" stroke-width="0.9"/>
        <path d="M 22 9 L 25 2 L 28 9 Z" fill="#FFF3D2" stroke="${palette.outline}" stroke-width="0.9"/>
        <path d="M 31 8 L 34 0 L 37 7 Z" fill="#FFF3D2" stroke="${palette.outline}" stroke-width="0.9"/>
      ` : ''}
    </g>
  `;

  // Inner mouth glow when open
  const mouthCavity = expr.open ? `
    <path d="M 4 5 Q 24 6 40 2 L 38 ${9 + jaw} Q 20 ${13 + jaw} 0 ${11 + jaw} Z"
      fill="#2B0509"/>
    <path d="M 6 7 Q 22 8 34 5 L 32 ${7 + jaw * 0.7} Q 18 ${10 + jaw * 0.7} 4 ${8 + jaw * 0.7} Z"
      fill="url(#fireGrad)" opacity="0.75"/>
  ` : '';

  // Upper skull & snout
  const skull = `
    <path d="M -22 12 C -26 -4, -18 -22, 0 -24 C 14 -26, 28 -18, 44 -10 C 50 -7, 52 -1, 46 4 C 34 8, 16 9, 0 8 C -8 8, -16 14, -22 12 Z"
      fill="url(#scaleGrad)" stroke="${palette.outline}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M 18 -14 C 28 -11, 36 -8, 43 -5"
      fill="none" stroke="${palette.bodyLight}" stroke-width="1.5" opacity="0.65" stroke-linecap="round"/>
    <path d="M 2 -16 C 10 -18, 18 -16, 24 -12"
      fill="none" stroke="#F5B841" stroke-width="1.2" opacity="0.45" stroke-linecap="round"/>
    <path d="M 38 -5 C 40 -7, 44 -6, 44 -3 C 42 -2, 39 -3, 38 -5 Z"
      fill="${palette.outline}"/>
  `;

  // Upper fangs
  const upperTeeth = expr.open ? `
    <path d="M 16 7 L 19 15 L 22 7 Z" fill="#FFF7E0" stroke="${palette.outline}" stroke-width="0.9"/>
    <path d="M 28 6 L 31 14 L 34 6 Z" fill="#FFF7E0" stroke="${palette.outline}" stroke-width="0.9"/>
    <path d="M 38 4 L 41 12 L 43 4 Z" fill="#FFF7E0" stroke="${palette.outline}" stroke-width="0.9"/>
  ` : moodId === 'happy' || moodId === 'peckish' ? `
    <path d="M 33 6 L 36 11 L 38 6 Z" fill="#FFF7E0" stroke="${palette.outline}" stroke-width="0.8"/>
  ` : '';

  // Furious eye with slit pupil + heavy angled brow ridge
  const eye = sleeping ? `
    <g transform="translate(12 -8)">
      <path d="M -8 2 Q 2 7 12 1" fill="none" stroke="${palette.outline}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M -6 3 Q 2 6 10 2" fill="none" stroke="#FF7B00" stroke-width="1" opacity="0.45" stroke-linecap="round"/>
    </g>
  ` : `
    <g transform="translate(12 -9)">
      <path d="M -10 1 C -5 -7, 7 -7, 13 -1 C 8 6, -4 7, -10 1 Z"
        fill="#140406" stroke="${palette.outline}" stroke-width="1.5"/>
      <path d="M -8 1 C -4 -5, 6 -5, 11 -1 C 6 5, -3 5, -8 1 Z"
        fill="url(#eyeGlowGrad)" filter="url(#eyeGlow)" opacity="${expr.eyeIntensity}"/>
      <path d="M 1.5 -4.2 C 3 -1.5, 3 1.5, 1.5 4.2 C 0 1.5, 0 -1.5, 1.5 -4.2 Z"
        fill="#0A0203"/>
      <circle cx="-1.5" cy="-1.5" r="1.1" fill="#FFF9D6" opacity="0.9"/>
    </g>
  `;

  // Heavy angled brow ridge
  const brow = `
    <g transform="translate(12 -14) rotate(${expr.browAngle})">
      <path d="M -14 -2 C -4 -5, 8 -4, 16 1 C 10 4, -4 3, -14 2 Z"
        fill="${palette.bodyShade}" stroke="${palette.outline}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M -11 -1 C -2 -3, 7 -2, 13 1"
        fill="none" stroke="#F5B841" stroke-width="1" opacity="0.5" stroke-linecap="round"/>
    </g>
  `;

  // Battle scar for adult/elder
  const scarMarkup = scar ? `
    <path d="M 4 -20 L 14 -1 M 7 -15 L 11 -17 M 9 -9 L 13 -11"
      fill="none" stroke="#45080D" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/>
    <path d="M 4.8 -20 L 14.8 -1"
      fill="none" stroke="#FF8A7A" stroke-width="0.7" stroke-linecap="round" opacity="0.5"/>
  ` : '';

  // Nostril smoke wisps
  const smoke = moodId === 'asleep' ? '' : `
    <g class="smoke" transform="translate(44 -6)">
      <path d="M 0 0 C 4 -6, -2 -12, 4 -18 C 8 -22, 4 -28, 0 -30"
        fill="none" stroke="#D8C4C8" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
    </g>
  `;

  return `<g class="dragon-head-vec">${backHorn}${mouthCavity}${lowerJaw}${skull}${cheekSpikes}${upperTeeth}${eye}${brow}${scarMarkup}${mainHorn}${smoke}</g>`;
}
