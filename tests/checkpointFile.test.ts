// Reading and writing checkpoint and roadmap files (src/shared/checkpointFile.ts).

import { describe, expect, it } from 'vitest';
import { coerceResources, escapeSectionText, parseRoadmapFile, parseSections, splitFrontMatter } from '../src/shared/checkpointFile';

describe('splitFrontMatter', () => {
  it('separates the YAML from the body', () => {
    const r = splitFrontMatter('---\nid: cp-1\ntitle: Vectors\n---\n# Content\n\nArrows\n');
    expect(r).toEqual({ ok: true, data: { id: 'cp-1', title: 'Vectors' }, body: '# Content\n\nArrows\n' });
  });

  it('explains what is wrong with a broken header', () => {
    const err = (raw: string) => {
      const r = splitFrontMatter(raw);
      return r.ok ? '' : r.error;
    };
    expect(err('title: x\n')).toMatch(/must start with a "---"/);
    expect(err('---\ntitle: x\n')).toMatch(/no closing/);
    expect(err('---\n- a\n- b\n---\n')).toMatch(/key: value/);
    expect(err('---\ntitle: [x\n---\n')).toMatch(/not valid YAML/);
  });
});

describe('splitFrontMatter with files from other editors', () => {
  it('accepts a byte-order mark, Windows line endings, a "..." end line and an empty header', () => {
    expect(splitFrontMatter('\uFEFF---\r\ntitle: A\r\n---\r\nBody\r\n')).toEqual({ ok: true, data: { title: 'A' }, body: 'Body\n' });
    expect(splitFrontMatter('---\ntitle: A\n...\nBody')).toEqual({ ok: true, data: { title: 'A' }, body: 'Body' });
    expect(splitFrontMatter('---\n---\n')).toEqual({ ok: true, data: {}, body: '' });
  });
});

describe('coerceResources', () => {
  it('accepts plain links and the field names agents tend to use', () => {
    expect(coerceResources(['https://a.example', '  '])).toEqual([{ title: 'https://a.example', url: 'https://a.example' }]);
    expect(coerceResources([{ name: 'Guide', link: 'https://g.example', type: 'Docs', timestamp: '1:00', description: 'Start here' }])).toEqual([
      { title: 'Guide', url: 'https://g.example', kind: 'docs', start: '1:00', note: 'Start here' },
    ]);
  });

  it('drops empty entries and unknown kinds', () => {
    expect(coerceResources([null, 5, {}, { title: 'Book', kind: 'podcast' }])).toEqual([{ title: 'Book', url: '' }]);
    expect(coerceResources('https://a.example')).toEqual([]);
  });
});

describe('parseSections', () => {
  it('joins a heading used twice and ignores headings inside code', () => {
    const s = parseSections('# My notes\none\n# Content\n~~~\n# My notes\n~~~\n# My notes\ntwo');
    expect(s.notes).toBe('one\n\ntwo');
    expect(s.content).toBe('~~~\n# My notes\n~~~');
  });

  it('keeps unknown headings as text in the section above', () => {
    expect(parseSections('# Content\nIntro\n# Random\nMore')).toEqual({ content: 'Intro\n# Random\nMore' });
    expect(parseSections('# Notes #\nclosed heading')).toEqual({ notes: 'closed heading' });
  });
});

describe('escapeSectionText', () => {
  it('demotes lines that would start another section, but not code or other headings', () => {
    expect(escapeSectionText('Intro\n# Key takeaways\n# Chapter 1')).toBe('Intro\n## Key takeaways\n# Chapter 1');
    expect(escapeSectionText('```\n# My notes\n```')).toBe('```\n# My notes\n```');
    expect(escapeSectionText('\n\n  text  \n\n')).toBe('  text  ');
    expect(escapeSectionText('')).toBe('');
  });
});

describe('parseRoadmapFile', () => {
  it('fills in defaults and warns about an unknown profile', () => {
    const r = parseRoadmapFile('---\nid: rm-1\nprofile: Cooking\ncolor: Blue\nagentAccess: anything\nrev: -3\nowner: me\n---\n\nThe goal.\n', 'Folder name');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value).toMatchObject({ id: 'rm-1', title: 'Folder name', profile: 'general', color: 'blue', agentAccess: 'review', rev: 0, overview: 'The goal.', extra: { owner: 'me' } });
    expect(r.warnings).toEqual(['Unknown profile "cooking"; using general.']);
  });

  it('needs a valid id', () => {
    expect(parseRoadmapFile('---\ntitle: No id\n---\n', 'x').ok).toBe(false);
    expect(parseRoadmapFile('---\nid: "bad id"\n---\n', 'x').ok).toBe(false);
  });
});
