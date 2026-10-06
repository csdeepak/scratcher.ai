// File helpers the workspace relies on (src/server/fsutil.ts).

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import path from 'node:path';
import { mkdtempSync, promises as fs, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { exists, listDirs, listFiles, readText, stamp, toPosix, today } from '../src/server/fsutil';

describe('names and dates', () => {
  it('writes paths with forward slashes on every system', () => {
    expect(toPosix(['roadmaps', 'Learning', 'ml'].join(path.sep))).toBe('roadmaps/Learning/ml');
  });

  it('gives today as a date and a stamp that is safe in file names', () => {
    expect(today()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(stamp()).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z$/);
  });
});

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'waymark-fsutil-'));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('reading and listing', () => {
  it('reads text, or null when the file is missing', async () => {
    await fs.writeFile(path.join(dir, 'a.md'), 'hello');
    expect(await readText(path.join(dir, 'a.md'))).toBe('hello');
    expect(await readText(path.join(dir, 'missing.md'))).toBeNull();
    expect(await exists(path.join(dir, 'a.md'))).toBe(true);
    expect(await exists(path.join(dir, 'missing.md'))).toBe(false);
  });

  it('lists files and visible folders, and nothing for a missing folder', async () => {
    await fs.writeFile(path.join(dir, 'a.md'), '');
    await fs.writeFile(path.join(dir, 'b.txt'), '');
    await fs.mkdir(path.join(dir, 'sub'));
    await fs.mkdir(path.join(dir, '.hidden'));
    expect(await listFiles(dir, (n) => n.endsWith('.md'))).toEqual(['a.md']);
    expect(await listDirs(dir)).toEqual(['sub']);
    expect(await listFiles(path.join(dir, 'nope'), () => true)).toEqual([]);
    expect(await listDirs(path.join(dir, 'nope'))).toEqual([]);
  });
});
