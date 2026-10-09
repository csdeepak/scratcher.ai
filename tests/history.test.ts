// The change history: one JSON line per change, quick edits folded together (src/server/history.ts).

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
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
