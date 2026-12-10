import fs from 'node:fs/promises';
import path from 'node:path';
import { readState, writeState } from './state.js';

const RATE_LIMIT_MS = 60 * 60 * 1000;
const ALLOWED_ACTIONS = new Set(['feed', 'pet', 'name']);

export function sanitizeName(raw) {
  return String(raw ?? '')
    .replace(/[^A-Za-z0-9 _-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 20)
    .trim();
}

export function parseIssueAction(title, body = '') {
  const cleanTitle = String(title ?? '').trim();
  const tagMatch = /^\[dragon:(feed|pet|name)\]\s*(.*)$/i.exec(cleanTitle);
  let action = tagMatch ? tagMatch[1].toLowerCase() : null;
  let titleRest = tagMatch ? tagMatch[2].trim() : '';

  if (!action) {
    if (/^feed(?:\s+the\s+dragon)?$/i.test(cleanTitle)) action = 'feed';
    else if (/^pet(?:\s+the\s+dragon)?$/i.test(cleanTitle)) action = 'pet';
    else if (/^name(?:\s+the\s+dragon)?(?:\s*:\s*|\s+)(.+)$/i.test(cleanTitle)) {
      action = 'name';
      titleRest = cleanTitle.replace(/^name(?:\s+the\s+dragon)?(?:\s*:\s*|\s+)/i, '').trim();
    } else if (/^name(?:\s+the\s+dragon)?$/i.test(cleanTitle)) {
      action = 'name';
    }
  }

  if (!action || !ALLOWED_ACTIONS.has(action)) return null;

  if (action !== 'name') return { action };

  const bodyLines = String(body ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('<!--') && !line.startsWith('#'));

  let rawName = '';
  for (const line of bodyLines) {
    const labeled = /^name\s*:\s*(.+)$/i.exec(line);
    if (labeled) {
      rawName = labeled[1];
      break;
    }
  }
  if (!rawName && titleRest && !/^name\s+the\s+dragon$/i.test(titleRest)) {
    rawName = titleRest;
  }
  if (!rawName && bodyLines.length) {
    rawName = bodyLines[0];
  }

  const name = sanitizeName(rawName);
  if (!name) return { action: 'name', name: '' };
  return { action: 'name', name };
}

export function applyInteraction({
  actor,
  owner,
  allowVisitors = false,
  title,
  body = '',
  state = null,
  now = new Date()
}) {
  const cleanActor = String(actor ?? '').trim();
  const cleanOwner = String(owner ?? '').trim();
  if (!cleanActor || (!allowVisitors && cleanActor.toLowerCase() !== cleanOwner.toLowerCase())) {
    return {
      ok: false,
      reason: 'unauthorized',
      message: `Only @${cleanOwner || 'the repository owner'} can interact with this dragon.`
    };
  }

  const parsed = parseIssueAction(title, body);
  if (!parsed) {
    return {
      ok: false,
      reason: 'invalid_action',
      message: 'Unsupported action. Use the Feed, Pet, or Name issue templates.'
    };
  }

  if (parsed.action === 'name' && !parsed.name) {
    return {
      ok: false,
      reason: 'invalid_name',
      message: 'Please provide a valid dragon name using `[A-Za-z0-9 _-]` (max 20 characters).'
    };
  }

  const baseState = state && state.schemaVersion === 1
    ? structuredClone(state)
    : { schemaVersion: 1, generatedAt: now.toISOString(), login: cleanOwner };
  const interactions = baseState.interactions || {};
  const lastByUser = interactions.lastByUser || {};
  const key = cleanActor.toLowerCase();
  const lastTs = lastByUser[key] ? Date.parse(lastByUser[key]) : NaN;

  if (Number.isFinite(lastTs)) {
    const elapsed = now.getTime() - lastTs;
    if (elapsed >= 0 && elapsed < RATE_LIMIT_MS) {
      const retryMinutes = Math.max(1, Math.ceil((RATE_LIMIT_MS - elapsed) / 60000));
      return {
        ok: false,
        reason: 'rate_limited',
        retryMinutes,
        message: `Rate limit: @${cleanActor} can interact once per hour. Try again in ~${retryMinutes} min.`
      };
    }
  }

  const nextInteractions = {
    ...interactions,
    lastByUser: {
      ...lastByUser,
      [key]: now.toISOString()
    }
  };

  let message = '';
  if (parsed.action === 'feed') {
    nextInteractions.fedAt = now.toISOString();
    message = 'The dragon happily munched on your snack (+25 hunger)!';
  } else if (parsed.action === 'pet') {
    nextInteractions.pettedAt = now.toISOString();
    message = 'The dragon purred and got heart eyes!';
  } else if (parsed.action === 'name') {
    baseState.petName = parsed.name;
    message = `The dragon is now named **${parsed.name}**!`;
  }

  baseState.interactions = nextInteractions;
  return {
    ok: true,
    action: parsed.action,
    name: parsed.name || null,
    message,
    state: baseState
  };
}

function argValue(flag) {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && idx + 1 < process.argv.length ? process.argv[idx + 1] : undefined;
}

async function runCli() {
  const isMock = process.argv.includes('--mock-issue');
  const defaultState = isMock ? 'previews/mock/pet-state.json' : 'assets/pet-state.json';
  const statePath = path.resolve(process.env.PET_STATE || defaultState);
  const previous = await readState(statePath);
  const owner = process.env.REPO_OWNER || process.env.GITHUB_REPOSITORY_OWNER || (isMock ? 'octocat' : '');
  const actor = argValue('--actor') ?? process.env.ISSUE_AUTHOR ?? (isMock ? owner : '');
  const title = argValue('--title') ?? process.env.ISSUE_TITLE ?? (isMock ? '[dragon:pet] Pet the dragon' : '');
  const body = argValue('--body') ?? process.env.ISSUE_BODY ?? '';

  const result = applyInteraction({
    actor,
    owner,
    allowVisitors: process.env.PET_ALLOW_VISITORS === 'true',
    title,
    body,
    state: previous,
    now: new Date()
  });

  if (result.ok) {
    await writeState(statePath, result.state);
  }
  console.log(result.message);

  if (process.env.GITHUB_OUTPUT) {
    const lines = [
      `applied=${result.ok ? 'true' : 'false'}`,
      `reply=${result.message.replace(/\r?\n/g, ' ')}`
    ];
    await fs.appendFile(process.env.GITHUB_OUTPUT, `${lines.join('\n')}\n`, 'utf8');
  }
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('interact.js')) {
  if (process.argv.includes('--mock-issue') || process.env.ISSUE_TITLE !== undefined) {
    await runCli();
  }
}
