import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeName, parseIssueAction, applyInteraction } from '../src/interact.js';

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
