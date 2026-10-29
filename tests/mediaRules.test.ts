// Times in video links, the kinds of file a checkpoint can keep, and resource types (src/shared/media.ts).

import { describe, expect, it } from 'vitest';
import { MAX_ATTACHMENT_BYTES, MAX_MEDIA_BYTES, attachmentKind, extOf, formatTimestamp, guessResourceKind, isPlayable, maxBytesFor, parseTimestamp } from '../src/shared/media';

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

describe('formatTimestamp', () => {
  it('writes times the way video players show them', () => {
    expect(formatTimestamp(0)).toBe('0:00');
    expect(formatTimestamp(59.9)).toBe('0:59');
    expect(formatTimestamp(3600)).toBe('1:00:00');
    expect(formatTimestamp(36061)).toBe('10:01:01');
  });

  it('round-trips with parseTimestamp', () => {
    for (const s of [0, 5, 65, 750, 3599, 3723, 86399]) expect(parseTimestamp(formatTimestamp(s))).toBe(s);
  });
});

describe('attachment kinds', () => {
  it('goes by the last extension, in any case', () => {
    expect(extOf('Notes.Final.PDF')).toBe('pdf');
    expect(extOf('README')).toBe('');
    expect(attachmentKind('clip.MOV')).toBe('video');
    expect(attachmentKind('song.flac')).toBe('audio');
    expect(attachmentKind('slides.pptx')).toBe('other');
    expect(attachmentKind('setup.exe')).toBeNull();
    expect(attachmentKind('backup.tar.gz')).toBeNull();
  });

  it('allows larger files only for video and audio', () => {
    expect(isPlayable('talk.webm')).toBe(true);
    expect(isPlayable('scan.pdf')).toBe(false);
    expect(maxBytesFor('talk.webm')).toBe(MAX_MEDIA_BYTES);
    expect(maxBytesFor('scan.pdf')).toBe(MAX_ATTACHMENT_BYTES);
    expect(maxBytesFor('unknown.xyz')).toBe(MAX_ATTACHMENT_BYTES);
  });
});

describe('guessResourceKind', () => {
  it('knows common learning sites and file types', () => {
    expect(guessResourceKind('https://www.coursera.org/learn/ml')).toBe('course');
    expect(guessResourceKind('https://www.kaggle.com/learn/python')).toBe('course');
    expect(guessResourceKind('https://docs.python.org/3/')).toBe('docs');
    expect(guessResourceKind('https://pandas.pydata.org/docs/reference/')).toBe('docs');
    expect(guessResourceKind('https://github.com/example/repo')).toBe('tool');
    expect(guessResourceKind('https://arxiv.org/abs/1706.03762')).toBe('article');
    expect(guessResourceKind('https://example.com/paper.PDF')).toBe('article');
    expect(guessResourceKind('https://example.com/talk.mp4')).toBe('video');
  });

  it('gives up on plain pages and on text that is not a link', () => {
    expect(guessResourceKind('https://kaggle.com/competitions/titanic')).toBeNull();
    expect(guessResourceKind('https://example.com/about')).toBeNull();
    expect(guessResourceKind('not a link')).toBeNull();
  });
});
