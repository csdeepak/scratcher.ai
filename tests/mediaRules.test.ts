// Times in video links, the kinds of file a checkpoint can keep, and resource types (src/shared/media.ts).

import { describe, expect, it } from 'vitest';
import { parseTimestamp } from '../src/shared/media';

describe('parseTimestamp', () => {
  it('reads seconds, clock times and h/m/s times', () => {
    expect(parseTimestamp('0')).toBe(0);
    expect(parseTimestamp('90.7')).toBe(90);
    expect(parseTimestamp(' 1:05 ')).toBe(65);
    expect(parseTimestamp('1:2')).toBe(62);
    expect(parseTimestamp('90:00')).toBe(5400);
    expect(parseTimestamp('1h30m')).toBe(5400);
    expect(parseTimestamp('45S')).toBe(45);
  });

  it('accepts whole seconds as numbers, and nothing negative, endless or odd', () => {
    expect(parseTimestamp(12.9)).toBe(12);
    expect(parseTimestamp(-1)).toBeNull();
    expect(parseTimestamp(Infinity)).toBeNull();
    expect(parseTimestamp(undefined)).toBeNull();
    expect(parseTimestamp('1:2:3:4')).toBeNull();
    expect(parseTimestamp('h')).toBeNull();
  });
});

describe('parseTimestamp with impossible clock times', () => {
  it('refuses minutes or seconds past 59 after the first part', () => {
    expect(parseTimestamp('12:75')).toBeNull();
    expect(parseTimestamp('1:60:00')).toBeNull();
    expect(parseTimestamp('1:59:59')).toBe(7199);
    expect(parseTimestamp('120:59')).toBe(7259);
  });
});
