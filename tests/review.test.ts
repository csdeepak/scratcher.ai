// The review queue: outside edits to look over and held changes to decide on (src/server/review.ts).

import { describe, expect, it } from 'vitest';
import { ReviewStore } from '../src/server/review';

type NewItem = Parameters<ReviewStore['add']>[0];
const item = (o: Partial<NewItem> = {}): NewItem => ({
  roadmapId: 'rm-1',
  checkpointId: 'cp-1',
  title: 'Vectors',
  kind: 'changed',
  changes: [{ field: 'title', before: 'A', after: 'B' }],
  ...o,
});

describe('ReviewStore', () => {
  it('collapses repeated edits to a checkpoint into one item', () => {
    const r = new ReviewStore('unused.json');
    r.add(item());
    r.add(item({ title: 'Vectors!', changes: [{ field: 'title', before: 'B', after: 'C' }, { field: 'summary', before: '', after: 'New' }] }));
    expect(r.items).toHaveLength(1);
    expect(r.items[0]!.id).toMatch(/^rv-/);
    expect(r.items[0]!.title).toBe('Vectors!');
    expect(r.items[0]!.changes).toEqual([
      { field: 'title', before: 'A', after: 'C' },
      { field: 'summary', before: '', after: 'New' },
    ]);
  });

  it('forgets an edit that was undone', () => {
    const r = new ReviewStore('unused.json');
    r.add(item());
    r.add(item({ changes: [{ field: 'title', before: 'B', after: 'A' }] }));
    expect(r.items).toEqual([]);
  });
});
