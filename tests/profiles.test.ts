// Profiles: statuses, section headings and roadmap colours (src/shared/profiles.ts, model.ts).

import { describe, expect, it } from 'vitest';
import { PROFILES, getProfile, normaliseStatus, sectionFromHeading, statusDef } from '../src/shared/profiles';
import { ROADMAP_COLORS, roadmapColor } from '../src/shared/model';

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

describe('profiles, headings and colours', () => {
  it('falls back to the general profile', () => {
    expect(getProfile(undefined).key).toBe('general');
    expect(getProfile('nope').key).toBe('general');
    expect(getProfile('learning').key).toBe('learning');
  });

  it('treats an unknown status as not started, under its own name', () => {
    expect(statusDef(PROFILES.general, 'blocked')).toEqual({ key: 'blocked', label: 'blocked', category: 'todo' });
    expect(statusDef(PROFILES.learning, 'practising').category).toBe('active');
  });

  it('finds sections by label, key or a common heading', () => {
    expect(sectionFromHeading('My Notes')).toBe('notes');
    expect(sectionFromHeading('toLearn')).toBe('toLearn');
    expect(sectionFromHeading('  Own words ')).toBe('ownWords');
    expect(sectionFromHeading('Session log')).toBe('notes');
    expect(sectionFromHeading('Learning objectives')).toBe('objectives');
    expect(sectionFromHeading('Random heading')).toBeNull();
  });

  it('gives each roadmap a stable colour, never grey unless chosen', () => {
    expect(roadmapColor({ id: 'rm-x', color: 'gray' })).toBe('gray');
    for (const id of ['rm-a', 'rm-b', 'rm-k3x9a2mf', 'rm-example1']) {
      const c = roadmapColor({ id });
      expect(ROADMAP_COLORS).toContain(c);
      expect(c).not.toBe('gray');
      expect(roadmapColor({ id })).toBe(c);
    }
  });
});
