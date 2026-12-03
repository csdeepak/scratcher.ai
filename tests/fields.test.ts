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
