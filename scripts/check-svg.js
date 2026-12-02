import fs from 'node:fs/promises';
import path from 'node:path';
import { validateSvg } from '../src/svg-check.js';

const target = path.resolve(process.argv[2] || 'assets/pet.svg');
const svg = await fs.readFile(target, 'utf8');
const result = validateSvg(svg);

console.log(`${path.relative(process.cwd(), target)}: ${result.bytes} bytes`);
if (!result.ok) {
  for (const err of result.errors) console.error(`ERROR: ${err}`);
  process.exit(1);
}
console.log('SVG validation passed.');
