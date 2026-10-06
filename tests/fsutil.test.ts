// File helpers the workspace relies on (src/server/fsutil.ts).

import { describe, expect, it } from 'vitest';
import path from 'node:path';
import { stamp, toPosix, today } from '../src/server/fsutil';

describe('names and dates', () => {
  it('writes paths with forward slashes on every system', () => {
    expect(toPosix(['roadmaps', 'Learning', 'ml'].join(path.sep))).toBe('roadmaps/Learning/ml');
  });

  it('gives today as a date and a stamp that is safe in file names', () => {
    expect(today()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(stamp()).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z$/);
  });
});
