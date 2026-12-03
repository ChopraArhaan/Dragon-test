import fs from 'node:fs/promises';
import path from 'node:path';
import { STAGE_PALETTES } from '../src/templates/palette.js';
import { vectorDefs, drawDragonHead } from '../src/templates/dragon-head.js';
import { validateSvg } from '../src/svg-check.js';

const palette = STAGE_PALETTES.adult;
const moods = [
  { id: 'onFire', label: 'ON FIRE (Furious)' },
  { id: 'hungry', label: 'HUNGRY (Snarling)' },
  { id: 'happy', label: 'HAPPY (Fierce)' },
  { id: 'sleepy', label: 'SLEEPY (Resting)' }
];

const panels = moods
  .map((m, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 140 + col * 360;
    const y = 135 + row * 170;
    return `
      <g transform="translate(${x} ${y}) scale(1.9)">
        ${drawDragonHead({ palette, moodId: m.id, hornScale: 1.05, scar: true })}
      </g>
      <text x="${x}" y="${y + 78}" text-anchor="middle" fill="#F5B841" font-family="ui-monospace, monospace" font-size="13" font-weight="700">${m.label}</text>
    `;
  })
  .join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420" role="img" aria-label="Smooth vector dragon head test">
  <defs>${vectorDefs(palette)}</defs>
  <rect width="800" height="420" rx="18" fill="#0B0910"/>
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
