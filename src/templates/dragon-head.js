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
    <linearGradient id="hornGrad" x1="15%" y1="100%" x2="85%" y2="0%">
      <stop offset="0%" stop-color="#140507"/>
      <stop offset="52%" stop-color="#3B1016"/>
      <stop offset="80%" stop-color="#8A3B1E"/>
      <stop offset="100%" stop-color="#F5B841"/>
    </linearGradient>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF0A8"/>
      <stop offset="50%" stop-color="#F5B841"/>
      <stop offset="100%" stop-color="#9E6214"/>
    </linearGradient>
    <radialGradient id="eyeGlowGrad" cx="48%" cy="48%" r="54%">
      <stop offset="0%" stop-color="#FFFFEE"/>
      <stop offset="32%" stop-color="#FFD447"/>
      <stop offset="68%" stop-color="#FF6D00"/>
      <stop offset="100%" stop-color="#9B0B00"/>
    </radialGradient>
    <radialGradient id="fireGrad" cx="25%" cy="50%" r="75%">
      <stop offset="0%" stop-color="#FFF9CC"/>
      <stop offset="38%" stop-color="#FFD166"/>
      <stop offset="72%" stop-color="#FF6D00"/>
      <stop offset="100%" stop-color="#B80C09" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="volcanicGlow" cx="50%" cy="54%" r="55%">
      <stop offset="0%" stop-color="#8F1D14" stop-opacity="0.55"/>
      <stop offset="55%" stop-color="#3D0B10" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#0B0609" stop-opacity="0"/>
    </radialGradient>
    <filter id="eyeGlow" x="-55%" y="-55%" width="210%" height="210%">
      <feGaussianBlur stdDeviation="3.6" result="blur"/>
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
  const jawDrop = moodId === 'onFire' ? 18 : moodId === 'hungry' || accessories.roar ? 13 : moodId === 'hyper' ? 9 : 0;
  const browAngle =
    moodId === 'onFire' ? 14 :
    moodId === 'hungry' ? 8 :
    moodId === 'hyper' ? 5 :
    moodId === 'peckish' ? 2 :
    moodId === 'happy' ? -7 : 0;
  const browDrop =
    moodId === 'onFire' ? 4 :
    moodId === 'hungry' ? 2.5 :
    moodId === 'peckish' ? 2 :
    moodId === 'happy' ? -2.5 : 0;
  const eyeIntensity =
    moodId === 'onFire' ? 1.0 :
    moodId === 'hyper' || moodId === 'hungry' ? 0.96 :
    moodId === 'peckish' ? 0.58 :
    moodId === 'happy' ? 0.78 :
    moodId === 'sleepy' || moodId === 'asleep' ? 0.35 : 0.85;
  const headTilt = moodId === 'peckish' ? 'translate(0 4) rotate(3)' : '';
  return { bared, jawDrop, browAngle, browDrop, eyeIntensity, headTilt };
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
  const heavyLid = moodId === 'peckish';
  const jaw = expr.jawDrop;

  // Neck & maroon underside (three-quarter portrait bust)
  const neck = `
    <g class="dragon-neck">
      <path d="M -54 74 C -50 40, -40 12, -24 -8 L 12 4 C 2 26, -2 50, -6 74 Z"
        fill="url(#neckDarkGrad)" stroke="${palette.outline}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M -16 14 C -2 30, 5 52, 3 74 L -18 74 C -16 52, -14 32, -24 18 Z"
        fill="url(#bellyGrad)" stroke="${palette.outline}" stroke-width="1.6"/>
      <path d="M -20 28 Q -8 31 2 28 M -18 43 Q -6 46 3 43 M -17 58 Q -5 61 3 58"
        fill="none" stroke="${palette.outline}" stroke-width="1.3" opacity="0.7"/>
      <path d="M -43 22 L -56 17 L -45 33 Z M -48 42 L -60 39 L -49 53 Z M -51 61 L -61 59 L -52 70 Z"
        fill="${palette.spike}" stroke="${palette.outline}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M -36 22 C -28 26, -24 34, -28 42 M -38 42 C -30 46, -26 54, -30 62"
        fill="none" stroke="${palette.bodyShade}" stroke-width="1.5" opacity="0.72" stroke-linecap="round"/>
    </g>
  `;

  // Back horn (thick tapered, staying well inside panel)
  const backHorn = `
    <g transform="translate(-16 -24) scale(${hornScale})">
      <path d="M 4 6 C -14 -14, -32 -30, -52 -36 C -38 -20, -24 -4, -10 14 Z"
        fill="#190609" stroke="${palette.outline}" stroke-width="1.8" stroke-linejoin="round"/>
    </g>
  `;

  // Main horn: thick, tapered, backward-curving, darker base + gold tip, inside panel
  const mainHorn = `
    <g transform="translate(-8 -22) scale(${hornScale})">
      <path d="M 4 8 C -8 -20, -28 -40, -58 -46 C -42 -26, -28 -8, -14 14 Z"
        fill="url(#hornGrad)" stroke="${palette.outline}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M -10 0 C -22 -18, -36 -32, -52 -42"
        fill="none" stroke="#F5B841" stroke-width="1.6" opacity="0.7" stroke-linecap="round"/>
      <path d="M -13 4 L -6 -6 M -21 -8 L -14 -18 M -30 -20 L -24 -29 M -40 -31 L -36 -38"
        fill="none" stroke="${palette.outline}" stroke-width="1.4" opacity="0.6" stroke-linecap="round"/>
    </g>
  `;

  // 3 clean tapered jaw spikes
  const jawSpikes = `
    <path d="M -18 5 L -46 11 L -20 14 Z"
      fill="${palette.bodyShade}" stroke="${palette.outline}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M -18 16 L -43 26 L -15 23 Z"
      fill="${palette.bodyShade}" stroke="${palette.outline}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M -14 25 L -33 38 L -10 31 Z"
      fill="${palette.bodyShade}" stroke="${palette.outline}" stroke-width="1.4" stroke-linejoin="round"/>
  `;

  // Dark mouth interior + fire glow + gum line when hungry/on fire/hyper
  const mouthCavity = expr.bared ? `
    <path d="M 2 6 Q 28 8 54 2 L 50 ${10 + jaw} Q 24 ${16 + jaw} -4 ${12 + jaw} Z"
      fill="#160205"/>
    <path d="M 6 8 Q 26 9 44 6 L 41 ${8 + jaw * 0.72} Q 22 ${12 + jaw * 0.72} 4 ${9 + jaw * 0.72} Z"
      fill="url(#fireGrad)" opacity="0.92" filter="url(#fireGlow)"/>
    <path d="M 10 8 Q 30 9 52 3" fill="none" stroke="#6E121C" stroke-width="2.4" stroke-linecap="round"/>
  ` : '';

  // Lower jaw with darker underside shading + curved varied lower teeth
  const lowerJaw = `
    <g transform="translate(0 ${jaw})">
      <path d="M -14 10 C 6 12, 30 11, 50 6 C 55 5, 57 9, 52 14 C 36 23, 12 26, -12 21 Z"
        fill="url(#bellyGrad)" stroke="${palette.outline}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M -8 18 C 12 23, 34 21, 50 13" fill="none" stroke="#1E0408" stroke-width="2.2" opacity="0.7" stroke-linecap="round"/>
      ${expr.bared ? `
        <path d="M 11 11 Q 28 11 47 7" fill="none" stroke="#6E121C" stroke-width="2" stroke-linecap="round"/>
        <path d="M 15 10 Q 17 4 19 1 Q 21 5 22 10 Z" fill="#FFF7E0" stroke="${palette.outline}" stroke-width="0.95"/>
        <path d="M 29 9 Q 31 5 33 3 Q 34 6 35 9 Z" fill="#FFF7E0" stroke="${palette.outline}" stroke-width="0.9"/>
        <path d="M 43 7 Q 46 1 48 -2 Q 49 3 49 7 Z" fill="#FFF7E0" stroke="${palette.outline}" stroke-width="1"/>
      ` : ''}
    </g>
  `;

  // Upper skull & snout with light rim, cheek bulge, scale lines, nostril bulge
  const skull = `
    <path d="M -28 14 C -32 -6, -24 -28, -2 -32 C 16 -35, 36 -22, 56 -11 C 63 -7, 65 0, 58 6 C 42 11, 18 12, 0 10 C -10 10, -20 18, -28 14 Z"
      fill="url(#scaleGrad)" stroke="${palette.outline}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M 2 -30 C 18 -31, 36 -20, 55 -10"
      fill="none" stroke="#FF8C7A" stroke-width="2" opacity="0.75" stroke-linecap="round"/>
    <path d="M -17 1 C -11 2, -7 6, -10 10"
      fill="none" stroke="${palette.bodyShade}" stroke-width="1.6" opacity="0.55" stroke-linecap="round"/>
    <path d="M -14 -8 C -9 -6, -6 -3, -8 1 M -20 -1 C -16 1, -14 5, -16 8"
      fill="none" stroke="${palette.bodyShade}" stroke-width="1.2" opacity="0.65" stroke-linecap="round"/>
    <path d="M 43 -9 C 47 -13, 55 -12, 57 -6"
      fill="none" stroke="${palette.bodyLight}" stroke-width="1.5" opacity="0.65" stroke-linecap="round"/>
    <path d="M 47 -5 C 50 -8, 55 -7, 55 -3 C 52 -1, 48 -2, 47 -5 Z"
      fill="#0E0204" stroke="${palette.outline}" stroke-width="0.8"/>
  `;

  // Upper fangs: fewer, varied sizes, slightly curved
  const upperTeeth = expr.bared ? `
    <path d="M 18 9 Q 19 16 21 20 Q 24 15 25 9 Z" fill="#FFF8E6" stroke="${palette.outline}" stroke-width="1"/>
    <path d="M 32 8 Q 33 13 35 15 Q 37 12 37 8 Z" fill="#FFF8E6" stroke="${palette.outline}" stroke-width="0.9"/>
    <path d="M 46 6 Q 48 14 50 18 Q 53 13 53 5 Z" fill="#FFF8E6" stroke="${palette.outline}" stroke-width="1"/>
  ` : moodId === 'happy' ? `
    <path d="M 44 6 Q 46 11 47 13 Q 49 10 49 6 Z" fill="#FFF8E6" stroke="${palette.outline}" stroke-width="0.9"/>
  ` : '';

  // Enlarged (~40% larger) glowing eye with vertical slit pupil & optional heavy lid
  const eye = sleeping ? `
    <g transform="translate(14 -12)">
      <path d="M -14 1 Q 2 9 16 0" fill="none" stroke="${palette.outline}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M -11 2 Q 2 8 14 1" fill="none" stroke="#FF7B00" stroke-width="1.3" opacity="0.5" stroke-linecap="round"/>
    </g>
  ` : `
    <g transform="translate(14 -12)">
      <path d="M -19 0 C -11 -13, 11 -13, 19 -1 C 12 12, -10 13, -19 0 Z"
        fill="#0E0203" stroke="${palette.outline}" stroke-width="2.2"/>
      <path d="M -16 0 C -9 -10.5, 9 -10.5, 16 -1 C 10 9.5, -8 10, -16 0 Z"
        fill="url(#eyeGlowGrad)" filter="url(#eyeGlow)" opacity="${expr.eyeIntensity}"/>
      <path d="M 1.2 -9.2 C 4.2 -3.5, 4.2 3.5, 1.2 9.2 C -1.8 3.5, -1.8 -3.5, 1.2 -9.2 Z"
        fill="#080102"/>
      <circle cx="-4.5" cy="-3.8" r="2.2" fill="#FFFDF0" opacity="0.95"/>
      ${heavyLid ? `<path d="M -17 -2 Q 0 1 17 -2 L 16 -10 Q 0 -12 -16 -9 Z" fill="${palette.bodyShade}" stroke="${palette.outline}" stroke-width="1.5"/>` : ''}
    </g>
  `;

  // Steep brow ridge with subtle brow bump
  const brow = `
    <g transform="translate(14 -24) rotate(${expr.browAngle}) translate(0 ${expr.browDrop})">
      <path d="M -22 -3 C -12 -9, 2 -7, 10 -2 C 15 0, 21 2, 24 5 C 16 7, 2 4, -18 2 C -23 1, -25 -2, -22 -3 Z"
        fill="${palette.bodyShade}" stroke="${palette.outline}" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M -19 -2 C -8 -6, 4 -4, 20 4"
        fill="none" stroke="#F5B841" stroke-width="1.2" opacity="0.6" stroke-linecap="round"/>
    </g>
  `;

  // Battle scar placed ABOVE/BEHIND the brow ridge so it never crosses the eye or gets hidden by the horn
  const scarMarkup = scar ? `
    <path d="M -2 -33 L 10 -24 M 1 -30 L -2 -27 M 5 -27 L 2 -24"
      fill="none" stroke="#2D0307" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M -1 -33 L 11 -24"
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
      <circle cx="-46" cy="-36" r="1.6" fill="#FFD166"/>
    </g>
  `;

  return `<g class="dragon-head-vec" transform="${expr.headTilt}">${neck}${backHorn}${mouthCavity}${lowerJaw}${skull}${jawSpikes}${upperTeeth}${eye}${brow}${scarMarkup}${mainHorn}${smokeAndEmbers}</g>`;
}
