import { SCENES } from './palette.js';

export function scenePalette() {
  return SCENES.night;
}

export function renderBackdrop({ scene, width, height, groundY }) {
  const cx = scene.dragonX;
  const cy = Math.round(groundY - 120);
  return `<g class="volcanic-backdrop">
    <defs>
      <linearGradient id="volcanicSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#14070B"/>
        <stop offset="65%" stop-color="#220A10"/>
        <stop offset="100%" stop-color="#0C0406"/>
      </linearGradient>
      <radialGradient id="volcanicEmberGlow" cx="50%" cy="55%" r="55%">
        <stop offset="0%" stop-color="#A8201A" stop-opacity="0.48"/>
        <stop offset="55%" stop-color="#4A0E12" stop-opacity="0.26"/>
        <stop offset="100%" stop-color="#0C0406" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="volcanicFloor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1E0C10"/>
        <stop offset="100%" stop-color="#0B0406"/>
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="${width}" height="${height}" fill="url(#volcanicSky)"/>
    <ellipse cx="${cx}" cy="${cy}" rx="260" ry="185" fill="url(#volcanicEmberGlow)"/>
    <rect x="0" y="${groundY}" width="${width}" height="${height - groundY}" fill="url(#volcanicFloor)"/>
    <line x1="0" y1="${groundY}" x2="${width}" y2="${groundY}" stroke="#4E1A1E" stroke-width="1.5" opacity="0.8"/>
  </g>`;
}
