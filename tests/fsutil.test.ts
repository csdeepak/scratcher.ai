// File helpers the workspace relies on (src/server/fsutil.ts).

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import path from 'node:path';
import { mkdtempSync, promises as fs, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { eachLimit, exists, listDirs, listFiles, moveDir, moveFile, readText, removeFile, stamp, toPosix, today, writeBinaryAtomic, writeFileAtomic } from '../src/server/fsutil';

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

describe('atomic writes', () => {
  it('creates folders, replaces the file and leaves no temporary files', async () => {
    const target = path.join(dir, 'deep', 'er', 'cp.md');
    await writeFileAtomic(target, 'one');
    await writeFileAtomic(target, 'two ✓');
    expect(await fs.readFile(target, 'utf8')).toBe('two ✓');
    expect(await fs.readdir(path.dirname(target))).toEqual(['cp.md']);
  });

  it('writes binary data the same way', async () => {
    const target = path.join(dir, 'img', 'a.png');
    await writeBinaryAtomic(target, new Uint8Array([137, 80, 78, 71]));
    expect([...(await fs.readFile(target))]).toEqual([137, 80, 78, 71]);
    expect(await fs.readdir(path.dirname(target))).toEqual(['a.png']);
  });
});

describe('moving and removing', () => {
  it('moves files and folders into folders that do not exist yet', async () => {
    await fs.writeFile(path.join(dir, 'a.md'), 'a');
    await moveFile(path.join(dir, 'a.md'), path.join(dir, 'x', 'y', 'a.md'));
    expect(await readText(path.join(dir, 'x', 'y', 'a.md'))).toBe('a');
    expect(await exists(path.join(dir, 'a.md'))).toBe(false);
    await moveDir(path.join(dir, 'x'), path.join(dir, 'moved', 'x'));
    expect(await readText(path.join(dir, 'moved', 'x', 'y', 'a.md'))).toBe('a');
    expect(await exists(path.join(dir, 'x'))).toBe(false);
  });

  it('removes a file, and does not mind one that is already gone', async () => {
    await fs.writeFile(path.join(dir, 'a.md'), 'a');
    await removeFile(path.join(dir, 'a.md'));
    await removeFile(path.join(dir, 'a.md'));
    expect(await exists(path.join(dir, 'a.md'))).toBe(false);
  });
});

describe('eachLimit', () => {
  it('runs every item, starting them in order, never more than the limit at once', async () => {
    const started: number[] = [];
    let running = 0;
    let most = 0;
    await eachLimit([1, 2, 3, 4, 5, 6, 7], 3, async (n) => {
      started.push(n);
      running++;
      most = Math.max(most, running);
      await new Promise((r) => setTimeout(r, 5 + (n % 3) * 3));
      running--;
    });
    expect(started).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(most).toBe(3);
  });

  it('does nothing for an empty list', async () => {
    let calls = 0;
    await eachLimit([], 4, async () => {
      calls++;
    });
    expect(calls).toBe(0);
  });
});

describe('eachLimit with a limit below one', () => {
  it('still runs every item, one at a time', async () => {
    const seen: string[] = [];
    await eachLimit(['a', 'b'], 0, async (s) => {
      seen.push(s);
    });
    await eachLimit(['c'], -2, async (s) => {
      seen.push(s);
    });
    expect(seen).toEqual(['a', 'b', 'c']);
  });
});
