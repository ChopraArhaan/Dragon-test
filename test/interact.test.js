import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { sanitizeName, parseIssueAction, applyInteraction } from '../src/interact.js';
import { derivePet } from '../src/pet.js';
import { renderCard } from '../src/templates/card.js';
import { validateSvg } from '../src/svg-check.js';

test('sanitizeName allows [A-Za-z0-9 _-] and caps at 20 chars', () => {
  assert.equal(sanitizeName('  Smaug_the-1st!! <script>  '), 'Smaug_the-1st script');
  assert.equal(sanitizeName('A Very Long Dragon Name Here').length, 20);
  assert.equal(sanitizeName('!!!@@@###'), '');
});

test('parseIssueAction allowlists feed, pet, and name', () => {
  assert.deepEqual(parseIssueAction('[dragon:feed] Feed the dragon'), { action: 'feed' });
  assert.deepEqual(parseIssueAction('[dragon:pet] Pet the dragon'), { action: 'pet' });
  assert.deepEqual(parseIssueAction('[dragon:name] Name the dragon', 'Name: Ember-01!'), {
    action: 'name',
    name: 'Ember-01'
  });
  assert.equal(parseIssueAction('Delete the repo'), null);
});

test('applyInteraction restricts to owner unless PET_ALLOW_VISITORS=true', () => {
  const now = new Date('2026-12-02T12:00:00Z');
  const blocked = applyInteraction({
    actor: 'visitor',
    owner: 'ChopraArhaan',
    allowVisitors: false,
    title: '[dragon:feed]',
    state: null,
    now
  });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.reason, 'unauthorized');

  const allowed = applyInteraction({
    actor: 'visitor',
    owner: 'ChopraArhaan',
    allowVisitors: true,
    title: '[dragon:feed]',
    state: null,
    now
  });
  assert.equal(allowed.ok, true);
  assert.equal(allowed.state.interactions.fedAt, now.toISOString());
});

test('applyInteraction rate-limits to one interaction per user per hour', () => {
  const t0 = new Date('2026-12-02T12:00:00Z');
  const first = applyInteraction({
    actor: 'ChopraArhaan',
    owner: 'ChopraArhaan',
    title: '[dragon:pet]',
    state: null,
    now: t0
  });
  assert.equal(first.ok, true);

  const t1 = new Date('2026-12-02T12:30:00Z');
  const second = applyInteraction({
    actor: 'ChopraArhaan',
    owner: 'ChopraArhaan',
    title: '[dragon:feed]',
    state: first.state,
    now: t1
  });
  assert.equal(second.ok, false);
  assert.equal(second.reason, 'rate_limited');

  const t2 = new Date('2026-12-02T13:01:00Z');
  const third = applyInteraction({
    actor: 'ChopraArhaan',
    owner: 'ChopraArhaan',
    title: '[dragon:feed]',
    state: first.state,
    now: t2
  });
  assert.equal(third.ok, true);
});

test('hostile inputs: XML/HTML injection, very long names, unicode tricks, unknown actions', async () => {
  // XML/HTML injection stripped by sanitizeName
  const injected = sanitizeName('</text><script>alert(1)</script>');
  assert.ok(!/[<>\/()]/.test(injected));
  assert.ok(injected.length <= 20);

  // Very long name capped at 20 chars
  assert.equal(sanitizeName('Dragon'.repeat(20)).length, 20);

  // Unicode tricks (zero-width space, RTL override, emoji, accents) stripped
  assert.equal(sanitizeName('Dr\u200Bagon\u202E 🔥 élan'), 'Dragon lan');

  // Unknown actions rejected
  assert.equal(parseIssueAction('[dragon:exec] rm -rf /'), null);
  const badAction = applyInteraction({
    actor: 'ChopraArhaan',
    owner: 'ChopraArhaan',
    title: '[dragon:unknown]',
    state: null
  });
  assert.equal(badAction.ok, false);
  assert.equal(badAction.reason, 'invalid_action');

  // Even if petName in state were tampered with raw XML, renderCard escapes it safely
  const fixture = JSON.parse(await fs.readFile('test/fixtures/github-data.json', 'utf8'));
  const now = new Date('2026-12-02T12:00:00Z');
  const pet = derivePet(fixture, { schemaVersion: 1, petName: '</text><script>' }, now);
  const svg = renderCard({ data: fixture, pet, now, timeZone: 'UTC' });
  const check = validateSvg(svg, { maxBytes: 250 * 1024 });
  assert.ok(check.ok, check.errors.join('; '));
  assert.ok(!svg.includes('<script>'));
  assert.ok(svg.includes('&lt;/TEXT&gt;&lt;SCRIPT&gt;') || svg.includes('&lt;/text&gt;&lt;script&gt;'));
});
