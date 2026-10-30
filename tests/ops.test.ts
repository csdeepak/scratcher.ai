// Helpers behind the change engine and agent proposals (src/shared/ops.ts).

import { describe, expect, it } from 'vitest';
import { makeCheckpoint, testMeta } from './fixtures';
import { appendText, normaliseSections, parseChangeset, requiresTransitively, settableToFields, type Settable } from '../src/shared/ops';

describe('appendText', () => {
  it('adds below existing text with one blank line between', () => {
    expect(appendText('Mine', 'Agent note')).toBe('Mine\n\nAgent note');
    expect(appendText('Mine\n\n\n', '\n\nAgent note\n')).toBe('Mine\n\nAgent note');
    expect(appendText('', 'First')).toBe('First');
    expect(appendText(undefined, '  First')).toBe('  First');
  });
});

describe('appendText with nothing to add', () => {
  it('leaves the text as it was instead of adding blank lines', () => {
    expect(appendText('Mine', '')).toBe('Mine');
    expect(appendText('Mine\n', '  \n ')).toBe('Mine');
    expect(appendText(undefined, '')).toBe('');
  });
});

describe('normaliseSections', () => {
  it('accepts keys, labels and common headings, and reports the rest', () => {
    const r = normaliseSections({ content: 'Body', 'Key takeaways': 'Remember', 'Learning objectives': 'Goals', mood: 'good', notes: null });
    expect(r.sections).toEqual({ content: 'Body', takeaways: 'Remember', objectives: 'Goals', notes: '' });
    expect(r.unknown).toEqual(['mood']);
  });

  it('demotes headings inside the text so it stays in its section', () => {
    expect(normaliseSections({ notes: 'a\n# Evidence\nb' }).sections.notes).toBe('a\n## Evidence\nb');
    expect(normaliseSections(undefined)).toEqual({ sections: {}, unknown: [] });
  });
});

describe('settableToFields', () => {
  it('cleans each value the way the file reader would', () => {
    const set = {
      title: '  Vectors ',
      status: 'done',
      prerequisites: ['cp-2', 'bad id'],
      resources: [{ name: 'Video', link: 'https://v.example' }],
      sections: { 'My notes': 'n' },
    } as unknown as Settable;
    expect(Object.fromEntries(settableToFields(set, testMeta({ profile: 'general' })))).toEqual({
      title: 'Vectors',
      status: 'complete',
      prerequisites: ['cp-2'],
      resources: [{ title: 'Video', url: 'https://v.example' }],
      'sections.notes': 'n',
    });
  });
});

describe('requiresTransitively', () => {
  const cps = {
    a: makeCheckpoint({ id: 'a', prerequisites: ['b'] }),
    b: makeCheckpoint({ id: 'b', prerequisites: ['c', 'missing'] }),
    c: makeCheckpoint({ id: 'c', prerequisites: ['a'] }),
    d: makeCheckpoint({ id: 'd' }),
  };

  it('follows prerequisites through other checkpoints, even around a loop', () => {
    expect(requiresTransitively(cps, 'a', 'c')).toBe(true);
    expect(requiresTransitively(cps, 'c', 'b')).toBe(true);
    expect(requiresTransitively(cps, 'a', 'a')).toBe(true);
    expect(requiresTransitively(cps, 'a', 'd')).toBe(false);
    expect(requiresTransitively(cps, 'd', 'a')).toBe(false);
  });
});

describe('parseChangeset', () => {
  it('fills in a title and author, and sets aside changes it cannot read', () => {
    const r = parseChangeset({ changes: [{ op: 'nonsense' }, { op: 'delete', id: 'cp-1' }] });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value).toMatchObject({ schema: 'waymark-changeset/1', title: 'Proposed changes', author: 'agent', summary: '' });
    expect(r.value.changes).toEqual([{ op: 'delete', id: 'cp-1' }]);
    expect(r.value.invalid.map((i) => i.index)).toEqual([0]);
  });
});

describe('parseChangeset errors', () => {
  const err = (v: unknown) => {
    const r = parseChangeset(v);
    return r.ok ? '' : r.error;
  };

  it('explains a changeset it cannot use at all', () => {
    expect(err({ changes: [] })).toContain('at least one change');
    expect(err({ title: 'x' })).toMatch(/^changes: /);
    expect(err('text')).not.toBe('');
  });
});

describe('parseChangeset text fields', () => {
  it('trims the title, summary and author', () => {
    const r = parseChangeset({ title: '  Add maths ', summary: ' Two new checkpoints ', author: ' claude ', changes: [{ op: 'delete', id: 'cp-1' }] });
    expect(r.ok && [r.value.title, r.value.summary, r.value.author]).toEqual(['Add maths', 'Two new checkpoints', 'claude']);
  });
});
