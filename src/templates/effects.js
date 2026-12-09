import { UI } from './palette.js';
import { rect, pixelRoundRect, text, pixelCircle } from './primitives.js';

function drumstick(x, y) {
  return `<g transform="translate(${x} ${y})">
    <path d="M 1 0 C 3 -4, 9 -4, 11 -1 L 14 -1 C 15.5 -2.5, 17 -1, 15.5 0.5 C 17 2, 15.5 3.5, 14 2 L 11 2 C 9 5, 3 5, 1 1 Z" fill="#FFF0D2" stroke="#3D1D0D" stroke-width="0.8" stroke-linejoin="round"/>
    <path d="M -5 0 C -5 -5, 3 -6, 6 -2 C 7 0, 7 1, 6 3 C 3 6, -5 5, -5 0 Z" fill="#C9733E" stroke="#3D1D0D" stroke-width="1"/>
    <path d="M -3 -1.5 C -1 -3.5, 2 -3.5, 4 -1.5" fill="none" stroke="#F0A875" stroke-width="1.2" stroke-linecap="round"/>
  </g>`;
}

export function hungerBar({ x, y, width, value }) {
  const pct = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  const h = 8;
  const r = 4;
  const fillW = Math.round((pct / 100) * width);
  const [gradStart, gradEnd, labelColor] =
    pct >= 60
      ? ['#6EE7B7', '#22C55E', '#63D39A']
      : pct >= 30
        ? ['#FDE68A', '#F59E0B', '#F2C14E']
        : ['#FCA5A5', '#EF4444', '#F07167'];

  const fillMarkup =
    fillW > 0
      ? `<clipPath id="hungerFillClip"><rect x="${x}" y="${y}" width="${fillW}" height="${h}" rx="${r}"/></clipPath>
        <rect x="${x}" y="${y}" width="${fillW}" height="${h}" rx="${r}" fill="url(#hungerFillGrad)"/>
        <g clip-path="url(#hungerFillClip)"><rect x="${x - 40}" y="${y}" width="40" height="${h}" fill="url(#hungerShimmerGrad)" class="hunger-shimmer"/></g>`
      : '';

  return `<g class="hunger-bar">
    <defs>
      <linearGradient id="hungerTrackGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#08101C"/>
        <stop offset="100%" stop-color="#132238"/>
      </linearGradient>
      <linearGradient id="hungerFillGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${gradStart}"/>
        <stop offset="100%" stop-color="${gradEnd}"/>
      </linearGradient>
      <linearGradient id="hungerShimmerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
        <stop offset="50%" stop-color="#FFFFFF" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
      </linearGradient>
    </defs>
    ${drumstick(x - 20, y + 4)}
    ${text(x + 1, y - 7, 'HUNGER', {
      size: 10,
      fill: UI.creamSoft,
      weight: 700,
      letter: 1.4
    })}
    ${text(x + width, y - 7, `${pct}% FED`, {
      size: 10,
      fill: labelColor,
      weight: 700,
      anchor: 'end',
      letter: 0.8
    })}
    <rect x="${x}" y="${y}" width="${width}" height="${h}" rx="${r}" fill="url(#hungerTrackGrad)" stroke="#293E5C" stroke-width="1"/>
    <path d="M ${x + r} ${y + 1} H ${x + width - r}" stroke="#04080F" stroke-width="1" opacity="0.65" stroke-linecap="round"/>
    ${fillMarkup}
  </g>`;
}

export function confetti() {
  const colors = ['#F2C14E', '#F07167', '#79E0C0', '#8FD7E8', '#B68CF2', '#FFF3D2'];
  const pieces = [
    [58, 96, 5, 8, -1.1], [106, 72, 4, 6, -2.3], [168, 108, 6, 4, -0.8], [224, 62, 4, 7, -1.9],
    [286, 104, 5, 5, -2.7], [344, 78, 4, 8, -1.5], [402, 112, 6, 5, -0.4], [468, 68, 4, 7, -2.1],
    [524, 98, 5, 6, -1.2], [588, 76, 4, 8, -2.5], [74, 144, 4, 6, -2.8], [202, 152, 5, 4, -1.7],
    [322, 146, 4, 7, -0.6], [454, 150, 5, 5, -2.2], [562, 140, 4, 6, -1.4]
  ];
  return `<g class="confetti-field">${pieces
    .map(([x, y, w, h, delay], index) =>
      rect(x, y, w, h, colors[index % colors.length], `class="confetti" style="animation-delay:${delay}s"`)
    )
    .join('')}</g>`;
}

export function heartBurst(cx, cy) {
  return `<g class="heart-burst">${[
    [0, 0, 1.1, '#EF5D7A'],
    [-20, -12, 0.8, '#FF8FA3'],
    [20, -16, 0.7, '#FFB3C7']
  ]
    .map(([x, y, s, color], index) =>
      `<g transform="translate(${cx + x} ${cy + y})"><g class="heart-float" style="animation-delay:${-index * 0.7}s">${rect(-4 * s, -3 * s, 3 * s, 3 * s, color)}${rect(1 * s, -3 * s, 3 * s, 3 * s, color)}${rect(-4 * s, 0, 8 * s, 3 * s, color)}${rect(-2 * s, 3 * s, 4 * s, 2 * s, color)}</g></g>`
    )
    .join('')}</g>`;
}
