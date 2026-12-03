import fs from 'node:fs/promises';
import path from 'node:path';
import { STAGE_PALETTES } from '../src/templates/palette.js';
import { vectorDefs, drawDragonHead } from '../src/templates/dragon-head.js';
import { validateSvg } from '../src/svg-check.js';

const palette = STAGE_PALETTES.adult;
const moods = [
  { id: 'onFire', label: 'ON FIRE (Furious)' },
  { id: 'hungry', label: 'HUNGRY (Bared Teeth)' },
  { id: 'happy', label: 'HAPPY (Fierce)' },
  { id: 'peckish', label: 'PECKISH (Glare)' }
];

const panels = moods
  .map((m, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cx = 220 + col * 420;
    const cy = 145 + row * 220;
    return `
      <g>
        <rect x="${cx - 190}" y="${cy - 120}" width="380" height="200" rx="14" fill="#12080C" stroke="#361318" stroke-width="1.2"/>
        <ellipse cx="${cx}" cy="${cy - 10}" rx="140" ry="85" fill="url(#volcanicGlow)"/>
        <g transform="translate(${cx} ${cy - 20}) scale(1.42)">
          ${drawDragonHead({ palette, moodId: m.id, hornScale: 1.05, scar: true })}
        </g>
        <text x="${cx}" y="${cy + 68}" text-anchor="middle" fill="#F5B841" font-family="ui-monospace, monospace" font-size="13" font-weight="700">${m.label}</text>
      </g>
    `;
  })
  .join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="860" height="500" viewBox="0 0 860 500" role="img" aria-label="Smooth vector dragon head portrait test">
  <defs>
    ${vectorDefs(palette)}
    <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#14080D"/>
      <stop offset="100%" stop-color="#070406"/>
    </linearGradient>
  </defs>
  <rect width="860" height="500" rx="18" fill="url(#bgGrad)"/>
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
