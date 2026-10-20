// Helpers behind the change engine and agent proposals (src/shared/ops.ts).

import { describe, expect, it } from 'vitest';
import { appendText } from '../src/shared/ops';

describe('appendText', () => {
  it('adds below existing text with one blank line between', () => {
    expect(appendText('Mine', 'Agent note')).toBe('Mine\n\nAgent note');
    expect(appendText('Mine\n\n\n', '\n\nAgent note\n')).toBe('Mine\n\nAgent note');
    expect(appendText('', 'First')).toBe('First');
    expect(appendText(undefined, '  First')).toBe('  First');
  });
});

describe('appendText with nothing to add', () => {
  it('leaves the text as it was instead of adding blank lines', () => {
    expect(appendText('Mine', '')).toBe('Mine');
    expect(appendText('Mine\n', '  \n ')).toBe('Mine');
    expect(appendText(undefined, '')).toBe('');
  });
});
