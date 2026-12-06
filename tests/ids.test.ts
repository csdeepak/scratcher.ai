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

describe('hashText', () => {
  it('is the 32-bit FNV-1a hash plus the length', () => {
    expect(hashText('')).toBe('811c9dc5:0');
    expect(hashText('a')).toBe('e40c292c:1');
    expect(hashText('x'.repeat(40)).endsWith(':14')).toBe(true);
  });

  it('is stable and changes with any edit', () => {
    const note = 'Gradient descent: step against the slope.';
    expect(hashText(note)).toBe(hashText(note));
    expect(hashText(note)).not.toBe(hashText(note.replace('slope', 'Slope')));
    expect(hashText('ab')).not.toBe(hashText('ba'));
  });
});
