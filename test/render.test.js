import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { STAGES, MOODS, derivePet } from '../src/pet.js';
import { renderCard } from '../src/templates/card.js';
import { hasFireScene } from '../src/templates/stages.js';
import { STAGE_PALETTES, SCENES, UI } from '../src/templates/palette.js';
import { validateSvg } from '../src/svg-check.js';

const fixturePath = path.resolve('test/fixtures/github-data.json');
const baseFixture = JSON.parse(await fs.readFile(fixturePath, 'utf8'));
const now = new Date('2026-11-18T12:55:00.000Z');
const timeZone = 'Asia/Kolkata';

const MOOD_OVERRIDES = {
  asleep: { daysSinceLastCommit: 20, commitsToday: 0 },
  sulking: { daysSinceLastCommit: 8, commitsToday: 0 },
  hungry: { daysSinceLastCommit: 4, commitsToday: 0 },
  peckish: { daysSinceLastCommit: 1, commitsToday: 0 },
  onFire: { daysSinceLastCommit: 0, commitsToday: 12 },
  hyper: { daysSinceLastCommit: 0, commitsToday: 6 },
  happy: { daysSinceLastCommit: 0, commitsToday: 2 },
  sleepy: { daysSinceLastCommit: 0, commitsToday: 0 }
};

test('every palette entry is a defined hex color', () => {
  for (const [key, val] of Object.entries(UI)) {
    assert.match(val, /^#[0-9A-Fa-f]{6}$/, `UI.${key} should be hex`);
  }
  for (const stage of STAGES) {
    const pal = STAGE_PALETTES[stage.id];
    assert.ok(pal, `Missing STAGE_PALETTES.${stage.id}`);
    for (const [k, v] of Object.entries(pal)) {
      assert.match(v, /^#[0-9A-Fa-f]{6}$/, `STAGE_PALETTES.${stage.id}.${k} should be hex`);
    }
  }
  for (const [sceneId, scene] of Object.entries(SCENES)) {
    for (const [k, v] of Object.entries(scene)) {
      assert.match(v, /^#[0-9A-Fa-f]{6}$/, `SCENES.${sceneId}.${k} should be hex`);
    }
  }
});

test('every stage x mood combination renders valid XML under 250 KB with clean CSS and matching status word', () => {
  for (const stage of STAGES) {
    for (const moodId of Object.keys(MOODS)) {
      const data = {
        ...baseFixture,
        totalCommits: stage.min + 5,
        ...MOOD_OVERRIDES[moodId],
        generatedAt: now.toISOString()
      };
      const pet = derivePet(data, null, now);
      assert.equal(pet.growth.id, stage.id);
      assert.equal(pet.mood.id, moodId);

      const svg = renderCard({ data, pet, now, timeZone });
      const bytes = Buffer.byteLength(svg, 'utf8');
      assert.ok(bytes < 250 * 1024, `${stage.id} x ${moodId} exceeds 250 KB (${bytes} bytes)`);

      const check = validateSvg(svg, { maxBytes: 250 * 1024 });
      assert.ok(check.ok, `${stage.id} x ${moodId} failed: ${check.errors.join('; ')}`);

      const svgNoData = svg.replace(/data:image\/[^"']+/g, 'data:image/stripped');
      assert.ok(!svgNoData.includes('undefined'), `${stage.id} x ${moodId} contains "undefined"`);
      assert.ok(!svgNoData.includes('NaN'), `${stage.id} x ${moodId} contains "NaN"`);

      const styleMatch = /<style>([\s\S]*?)<\/style>/.exec(svg);
      assert.ok(styleMatch, `${stage.id} x ${moodId} missing <style>`);
      assert.ok(!/(?:undefined|NaN|null|\{\{|\}\})/.test(styleMatch[1]), `${stage.id} x ${moodId} has unfilled CSS`);

      const word = pet.mood.short.toUpperCase();
      assert.ok(svg.includes(`MOOD ${word}`), `${stage.id} x ${moodId} missing sidebar MOOD ${word}`);
      assert.ok(svg.includes(`${word} ${pet.hunger}%`), `${stage.id} x ${moodId} missing hunger ${word} ${pet.hunger}%`);
      assert.ok(!svg.includes('mouth-flame') && !svg.includes('mouth-puff'), `${stage.id} x ${moodId} still contains vector flame classes`);
    }
  }
});

test('onFire falls back to normal dragon with brightness(1.1), fast eye pulse, and embers when fire scene is missing', () => {
  const data = {
    ...baseFixture,
    totalCommits: 900,
    ...MOOD_OVERRIDES.onFire,
    generatedAt: now.toISOString()
  };
  const pet = derivePet(data, null, now);
  const svg = renderCard({ data, pet, now, timeZone });
  if (!hasFireScene('adult')) {
    assert.ok(!svg.includes('mood-onFire fire-scene'), 'missing fire scene should not render fire-scene class');
    assert.ok(svg.includes('brightness(1.1)'), 'fallback onFire should use brightness(1.1)');
    assert.ok(svg.includes('eye-glow-fast'), 'fallback onFire should use eye-glow-fast');
    assert.ok(svg.includes('ambient-embers'), 'fallback onFire should include rising embers');
  }
});

test('singular commit grammar when 1 commit away from next stage', () => {
  const data = { ...baseFixture, totalCommits: 199, generatedAt: now.toISOString() };
  const pet = derivePet(data, null, now);
  const svg = renderCard({ data, pet, now, timeZone });
  assert.ok(svg.includes('1 COMMIT TO YOUNG DRAGON'));
  assert.ok(!svg.includes('1 COMMITS TO YOUNG DRAGON'));
});

test('every stage x mood combination renders valid XML without undefined', () => {
  for (const stage of STAGES) {
    for (const moodId of Object.keys(MOODS)) {
      const data = {
        ...baseFixture,
        totalCommits: stage.min + 5,
        ...MOOD_OVERRIDES[moodId],
        generatedAt: now.toISOString()
      };
      const pet = derivePet(data, null, now);
      assert.equal(pet.growth.id, stage.id);
      assert.equal(pet.mood.id, moodId);

      const svg = renderCard({ data, pet, now, timeZone });
      const check = validateSvg(svg);
      assert.ok(check.ok, `${stage.id} x ${moodId} failed: ${check.errors.join('; ')}`);
      const svgNoData = svg.replace(/data:image\/[^"']+/g, 'data:image/stripped');
      assert.ok(!svgNoData.includes('undefined'), `${stage.id} x ${moodId} contains "undefined"`);
      assert.ok(!svgNoData.includes('NaN'), `${stage.id} x ${moodId} contains "NaN"`);
    }
  }
});
