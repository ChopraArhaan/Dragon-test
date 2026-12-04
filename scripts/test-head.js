import fs from 'node:fs/promises';
import path from 'node:path';
import { STAGE_PALETTES } from '../src/templates/palette.js';
import { vectorDefs, drawDragonHead } from '../src/templates/dragon-head.js';
import { validateSvg } from '../src/svg-check.js';

const palette = STAGE_PALETTES.adult;
const moods = [
  { id: 'onFire', label: 'ON FIRE (Furious · Wide Eye · Steep Brow)' },
  { id: 'hungry', label: 'HUNGRY (Bared Curved Teeth · Fire Glow)' },
  { id: 'happy', label: 'HAPPY (Relaxed Brow · Calm Glow)' },
  { id: 'peckish', label: 'PECKISH (Heavy Lid · Dimmer · Lower Head)' }
];

const panels = moods
  .map((m, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const px = 30 + col * 430;
    const py = 24 + row * 255;
    const pw = 400;
    const ph = 210;
    const cx = px + pw * 0.44;
    const cy = py + ph * 0.56;
    return `
      <g>
        <clipPath id="panelClip${i}"><rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="14"/></clipPath>
        <rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="14" fill="#12080C" stroke="#361318" stroke-width="1.4"/>
        <g clip-path="url(#panelClip${i})">
          <ellipse cx="${cx}" cy="${cy - 8}" rx="150" ry="88" fill="url(#volcanicGlow)"/>
          <g transform="translate(${cx} ${cy}) scale(1.48)">
            ${drawDragonHead({ palette, moodId: m.id, hornScale: 1.0, scar: true })}
          </g>
        </g>
        <text x="${px + pw / 2}" y="${py + ph + 20}" text-anchor="middle" fill="#F5B841" font-family="ui-monospace, monospace" font-size="12" font-weight="700">${m.label}</text>
      </g>
    `;
  })
  .join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="890" height="545" viewBox="0 0 890 545" role="img" aria-label="Smooth vector dragon head portrait test">
  <defs>
    ${vectorDefs(palette)}
    <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#14080D"/>
      <stop offset="100%" stop-color="#070406"/>
    </linearGradient>
  </defs>
  <rect width="890" height="545" rx="18" fill="url(#bgGrad)"/>
  ${panels}
</svg>\n`;

await fs.mkdir('previews', { recursive: true });
const outPath = path.resolve('previews/head-test.svg');
await fs.writeFile(outPath, svg, 'utf8');
const check = validateSvg(svg, { maxBytes: 200 * 1024 });
console.log(`Wrote ${outPath} (${check.bytes} bytes), valid=${check.ok}`);
if (!check.ok) {
  console.error(check.errors);
  process.exit(1);
}
