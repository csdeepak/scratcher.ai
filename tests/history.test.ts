// The change history: one JSON line per change, quick edits folded together (src/server/history.ts).

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { mkdtempSync, promises as fs, rmSync } from 'node:fs';
import { History, type HistoryEntry } from '../src/server/history';

let dir: string;
let h: History;
beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'waymark-history-'));
  h = new History(dir);
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const entry = (o: Partial<Omit<HistoryEntry, 'id' | 't'>> = {}): Omit<HistoryEntry, 'id' | 't'> => ({
  roadmapId: 'rm-1',
  cp: 'cp-1',
  title: 'Vectors',
  source: 'app',
  kind: 'update',
  before: 'a',
  after: 'b',
  ...o,
});

describe('History', () => {
  it('appends one line per change and reads them back in order', async () => {
    h.record(entry({ kind: 'create', before: null, after: 'a' }));
    h.record(entry({ before: 'a', after: 'b' }));
    h.record(entry({ cp: 'cp-2', kind: 'delete', before: 'x', after: null }));
    const all = await h.read('rm-1');
    expect(all.map((e) => e.kind)).toEqual(['create', 'update', 'delete']);
    expect(all[0]!.id).toMatch(/^hx-/);
    expect(Date.parse(all[0]!.t)).not.toBeNaN();
    expect(await h.read('rm-other')).toEqual([]);
  });
});

describe('History coalescing', () => {
  it('folds quick edits to one checkpoint into one entry', async () => {
    h.record(entry({ before: 'a', after: 'ab' }), { coalesce: true });
    h.record(entry({ before: 'ab', after: 'abc', title: 'Vectors 2' }), { coalesce: true });
    const all = await h.read('rm-1');
    expect(all).toHaveLength(1);
    expect(all[0]).toMatchObject({ before: 'a', after: 'abc', title: 'Vectors 2' });
  });

  it('drops edits that end where they started, and keeps sources apart', async () => {
    h.record(entry({ before: 'a', after: 'b' }), { coalesce: true });
    h.record(entry({ before: 'b', after: 'a' }), { coalesce: true });
    expect(await h.read('rm-1')).toEqual([]);
    h.record(entry({ before: 'a', after: 'b' }), { coalesce: true });
    h.record(entry({ source: 'external', before: 'b', after: 'c' }), { coalesce: true });
    expect((await h.read('rm-1')).map((e) => e.source)).toEqual(['app', 'external']);
  });
});

describe('History reading', () => {
  it('skips a damaged line instead of failing', async () => {
    h.record(entry());
    await h.flushAll();
    await fs.appendFile(path.join(dir, 'rm-1.jsonl'), '{"broken\n');
    h.record(entry({ before: 'b', after: 'c' }));
    expect((await h.read('rm-1')).map((e) => e.after)).toEqual(['b', 'c']);
  });

  it('lists a checkpoint newest first and finds an entry by id', async () => {
    for (const after of ['1', '2', '3']) h.record(entry({ after }));
    h.record(entry({ cp: 'cp-2' }));
    const list = await h.forCheckpoint('rm-1', 'cp-1', 2);
    expect(list.map((e) => e.after)).toEqual(['3', '2']);
    expect(await h.get('rm-1', list[0]!.id)).toEqual(list[0]);
    expect(await h.get('rm-1', 'hx-missing')).toBeNull();
  });
});
