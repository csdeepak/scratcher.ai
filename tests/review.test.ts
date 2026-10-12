// The review queue: outside edits to look over and held changes to decide on (src/server/review.ts).

import { describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { ReviewStore, reviewFile } from '../src/server/review';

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

describe('ReviewStore: created and deleted', () => {
  it('drops a checkpoint that was created and deleted before you looked', () => {
    const r = new ReviewStore('unused.json');
    r.add(item({ kind: 'created', changes: [] }));
    r.add(item({ changes: [{ field: 'summary', before: '', after: 'x' }] }));
    expect(r.items).toHaveLength(1);
    r.add(item({ kind: 'deleted', changes: [] }));
    expect(r.items).toEqual([]);
  });

  it('keeps deletions of checkpoints you had already seen, per roadmap', () => {
    const r = new ReviewStore('unused.json');
    r.add(item({ kind: 'deleted', changes: [] }));
    r.add(item({ checkpointId: 'cp-2', kind: 'deleted', changes: [] }));
    expect(r.forRoadmap('rm-1').map((i) => i.kind)).toEqual(['deleted', 'deleted']);
    expect(r.forRoadmap('rm-2')).toEqual([]);
    r.removeForRoadmap('rm-1');
    expect(r.items).toEqual([]);
  });
});

describe('ReviewStore: held changes and the file', () => {
  it('keeps the latest before and after of a held change', () => {
    const r = new ReviewStore('unused.json');
    r.add(item({ kind: 'held', changes: [{ field: 'status', before: 'learning', after: 'complete', reason: 'yours' }] }));
    r.add(item({ kind: 'held', stale: true, changes: [{ field: 'status', before: 'practising', after: 'complete' }] }));
    expect(r.items).toHaveLength(1);
    expect(r.items[0]!.changes).toEqual([{ field: 'status', before: 'practising', after: 'complete', reason: 'yours' }]);
    expect(r.items[0]!.stale).toBe(true);
  });

  it('saves and loads, and starts empty from a missing or damaged file', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'waymark-review-'));
    try {
      const file = reviewFile(dir);
      expect(file).toBe(path.join(dir, '.waymark', 'review.json'));
      const r = new ReviewStore(file);
      await r.load();
      expect(r.items).toEqual([]);
      r.add(item());
      await r.save();
      const again = new ReviewStore(file);
      await again.load();
      expect(again.items).toEqual(r.items);
      writeFileSync(file, '{ not json');
      await again.load();
      expect(again.items).toEqual([]);
      writeFileSync(file, '{"items": 5}');
      await again.load();
      expect(again.items).toEqual([]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
