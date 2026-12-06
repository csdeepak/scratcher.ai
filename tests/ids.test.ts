// Ids and change-detection hashes (src/shared/ids.ts). File names are in slug.test.ts.

import { describe, expect, it } from 'vitest';
import { hashText, isValidId, newId } from '../src/shared/ids';

describe('ids', () => {
  it('makes short random ids with the right prefix', () => {
    const ids = Array.from({ length: 200 }, () => newId('cp'));
    for (const id of ids) expect(id).toMatch(/^cp-[0-9a-z]{8}$/);
    expect(new Set(ids).size).toBe(ids.length);
    expect(newId('rm')).toMatch(/^rm-/);
    expect(isValidId(newId('tr'))).toBe(true);
  });

  it('accepts any id an agent might write, within limits', () => {
    expect(isValidId('ab')).toBe(true);
    expect(isValidId('Week_1-intro')).toBe(true);
    expect(isValidId('a' + 'b'.repeat(63))).toBe(true);
    expect(isValidId('a')).toBe(false);
    expect(isValidId('-ab')).toBe(false);
    expect(isValidId('a b')).toBe(false);
    expect(isValidId('../x')).toBe(false);
    expect(isValidId('a' + 'b'.repeat(64))).toBe(false);
    expect(isValidId(42)).toBe(false);
  });
});
