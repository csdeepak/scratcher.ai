// Reading, comparing and classifying checkpoint fields (src/shared/fields.ts).

import { describe, expect, it } from 'vitest';
import { diffCheckpoints, fieldEquals, fieldLabel, getField, hasHumanContent, isHumanField, isPureAppend, isStructuralField, setField } from '../src/shared/fields';
import { makeCheckpoint } from './fixtures';

describe('getField and setField', () => {
  it('reads sections as text, empty when missing', () => {
    const cp = makeCheckpoint({ id: 'a', title: 'Vectors', sections: { content: 'Arrows' } });
    expect(getField(cp, 'title')).toBe('Vectors');
    expect(getField(cp, 'sections.content')).toBe('Arrows');
    expect(getField(cp, 'sections.notes')).toBe('');
  });

  it('removes a section set to blank text, and never changes the original', () => {
    const cp = makeCheckpoint({ id: 'a', sections: { notes: 'mine' } });
    const next = setField(cp, 'sections.notes', '   ');
    expect(next.sections).toEqual({});
    expect(cp.sections.notes).toBe('mine');
    expect(setField(cp, 'sections.notes', 42).sections).toEqual({});
  });

  it('copies values, so later edits to them do not leak into the checkpoint', () => {
    const resources = [{ title: 'Docs', url: 'https://example.com' }];
    const next = setField(makeCheckpoint({ id: 'a' }), 'resources', resources);
    resources[0]!.title = 'Changed';
    expect(next.resources[0]!.title).toBe('Docs');
  });
});

describe('fieldEquals and diffCheckpoints', () => {
  it('treats empty, missing and null as the same, and ignores line endings and outer spaces', () => {
    expect(fieldEquals(undefined, '')).toBe(true);
    expect(fieldEquals(null, '')).toBe(true);
    expect(fieldEquals('a\r\nb  ', 'a\nb')).toBe(true);
    expect(fieldEquals('a', 'b')).toBe(false);
    expect(fieldEquals(0, '')).toBe(false);
  });

  it('compares lists and objects by value', () => {
    expect(fieldEquals(['x', 'y'], ['x', 'y'])).toBe(true);
    expect(fieldEquals(['x', 'y'], ['y', 'x'])).toBe(false);
    expect(fieldEquals([], null)).toBe(false);
  });

  it('lists only the fields that changed, with copies of both values', () => {
    const a = makeCheckpoint({ id: 'a', prerequisites: ['b'] });
    const b = { ...a, title: 'Renamed', sections: { notes: 'new' } };
    const changes = diffCheckpoints(a, b);
    expect(changes.map((c) => c.field)).toEqual(['title', 'sections.notes']);
    expect(changes[1]).toEqual({ field: 'sections.notes', before: '', after: 'new' });
    expect(diffCheckpoints({ ...a, summary: 'Short' }, { ...a, summary: 'Short\r\n' })).toEqual([]);
  });
});

describe('who owns a field', () => {
  it('knows the fields only you may change', () => {
    expect(isHumanField('status')).toBe(true);
    expect(isHumanField('approved')).toBe(true);
    expect(isHumanField('sections.notes')).toBe(true);
    expect(isHumanField('sections.ownWords')).toBe(true);
    expect(isHumanField('title')).toBe(false);
    expect(isHumanField('sections.content')).toBe(false);
    expect(isStructuralField('parent')).toBe(true);
    expect(isStructuralField('order')).toBe(false);
  });

  it('accepts text added below yours as an append, and nothing else', () => {
    expect(isPureAppend('Line one', 'Line one\nLine two')).toBe(true);
    expect(isPureAppend(undefined, 'First note')).toBe(true);
    expect(isPureAppend('a\r\nb', 'a\nb\nc')).toBe(true);
    expect(isPureAppend('Notes\n\n', 'Notes\nmore')).toBe(true);
    expect(isPureAppend('Line one', 'Line one')).toBe(false);
    expect(isPureAppend('Line one', 'Line 1\nLine two')).toBe(false);
    expect(isPureAppend('Line one', '')).toBe(false);
  });
});

describe('labels and human content', () => {
  it('names fields the way the app shows them', () => {
    expect(fieldLabel('completion')).toBe('Completion criterion');
    expect(fieldLabel('parent')).toBe('Position (parent)');
    expect(fieldLabel('sections.ownWords')).toBe('In my own words');
    expect(fieldLabel('sections.known')).toBe('What I already know');
  });

  it('notices anything you wrote or decided, and nothing an agent wrote', () => {
    expect(hasHumanContent(makeCheckpoint({ id: 'a' }))).toBe(false);
    expect(hasHumanContent(makeCheckpoint({ id: 'a', sections: { content: 'Drafted', notes: '  ' } }))).toBe(false);
    expect(hasHumanContent(makeCheckpoint({ id: 'a', sections: { notes: 'Mine' } }))).toBe(true);
    expect(hasHumanContent(makeCheckpoint({ id: 'a', status: 'learning' }))).toBe(true);
    expect(hasHumanContent(makeCheckpoint({ id: 'a', understanding: 'can-explain' }))).toBe(true);
    expect(hasHumanContent(makeCheckpoint({ id: 'a', approved: true }))).toBe(true);
  });
});
