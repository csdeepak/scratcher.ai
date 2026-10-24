// Sticky notes on the map: what is kept from a file or an import (src/shared/model.ts).

import { describe, expect, it } from 'vitest';
import { MAX_MAP_NOTES, cleanMapNotes } from '../src/shared/model';

describe('cleanMapNotes', () => {
  it('gives repeated or bad ids new ones and keeps sizes in range', () => {
    const notes = cleanMapNotes([{ id: 'n', w: 5, h: 5000 }, { id: 'n' }, { id: '../x', dx: 2.6, dy: 'far' }]);
    expect(notes.map((n) => n.id)).toEqual(['n', 'n-2', 'note-3']);
    expect(notes[0]).toMatchObject({ w: 120, h: 1200, color: 'yellow', text: '', anchor: null });
    expect(notes[2]).toMatchObject({ dx: 3, dy: 0, w: 208, h: 120 });
  });

  it('keeps at most the allowed number and ignores what is not a note', () => {
    expect(cleanMapNotes('x')).toEqual([]);
    expect(cleanMapNotes([null, 3, 'note'])).toEqual([]);
    expect(cleanMapNotes(Array.from({ length: MAX_MAP_NOTES + 5 }, () => ({})))).toHaveLength(MAX_MAP_NOTES);
  });
});
