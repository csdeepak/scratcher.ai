// Profiles: statuses, section headings and roadmap colours (src/shared/profiles.ts, model.ts).

import { describe, expect, it } from 'vitest';
import { PROFILES, normaliseStatus } from '../src/shared/profiles';

describe('normaliseStatus', () => {
  const { general, learning } = PROFILES;

  it('keeps known statuses and maps the words people use for them', () => {
    expect(normaliseStatus('Complete', learning)).toBe('complete');
    expect(normaliseStatus('done', learning)).toBe('complete');
    expect(normaliseStatus('  TODO ', general)).toBe('not-started');
    expect(normaliseStatus('Needs review', general)).toBe('needs-review');
    expect(normaliseStatus('practicing', learning)).toBe('practising');
  });

  it('translates between the two profiles', () => {
    expect(normaliseStatus('wip', learning)).toBe('learning');
    expect(normaliseStatus('in-progress', learning)).toBe('learning');
    expect(normaliseStatus('learning', general)).toBe('in-progress');
    expect(normaliseStatus('practicing', general)).toBe('in-progress');
  });

  it('starts blank or odd values as not started, and keeps unknown words as written', () => {
    expect(normaliseStatus('', learning)).toBe('not-started');
    expect(normaliseStatus(42, learning)).toBe('not-started');
    expect(normaliseStatus('Blocked', general)).toBe('blocked');
  });
});

describe('normaliseStatus with underscores and spaces', () => {
  it('accepts snake_case and spaced versions of every status', () => {
    expect(normaliseStatus('not_started', PROFILES.general)).toBe('not-started');
    expect(normaliseStatus('needs_review', PROFILES.learning)).toBe('needs-review');
    expect(normaliseStatus('in_progress', PROFILES.general)).toBe('in-progress');
    expect(normaliseStatus('in_progress', PROFILES.learning)).toBe('learning');
    expect(normaliseStatus('Not Started', PROFILES.learning)).toBe('not-started');
  });
});
