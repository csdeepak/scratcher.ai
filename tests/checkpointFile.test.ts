// Reading and writing checkpoint and roadmap files (src/shared/checkpointFile.ts).

import { describe, expect, it } from 'vitest';
import { PROFILES } from '../src/shared/profiles';
import { makeCheckpoint, testMeta } from './fixtures';
import { coerceResources, escapeSectionText, parseCheckpoint, parseRoadmapFile, parseSections, serializeCheckpoint, serializeRoadmapFile, splitFrontMatter } from '../src/shared/checkpointFile';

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

const parse = (fm: string) => {
  const r = parseCheckpoint(`---\n${fm}\n---\n`, PROFILES.learning, 'From file name');
  if (!r.ok) throw new Error(r.error);
  return r.value;
};

describe('parseCheckpoint: loosely written values', () => {
  it('reads yes/no words and numbers written as text', () => {
    const { checkpoint: cp, missingOrder } = parse('id: cp-1\ntitle: A\napproved: "yes"\noptional: "off"\narchived: 1\norder: "2.5"\nrev: "4.9"');
    expect([cp.approved, cp.optional, cp.archived, cp.order, cp.rev]).toEqual([true, false, true, 2.5, 4]);
    expect(missingOrder).toBe(false);
    expect(parse('id: cp-1\ntitle: A').missingOrder).toBe(true);
  });

  it('uses the file name for a missing title, and the description for a missing summary', () => {
    const r = parseCheckpoint('---\nid: cp-1\ndescription: Short\nparent: "null"\n---\n', PROFILES.general, 'From file name');
    expect(r.ok && r.value.checkpoint).toMatchObject({ title: 'From file name', summary: 'Short', parent: null });
    expect(r.ok && r.warnings).toEqual(['Missing title; using the file name.']);
  });
});

describe('parseCheckpoint: understanding and access', () => {
  it('maps the ways people write understanding', () => {
    const u = (v: string) => parse(`id: cp-1\ntitle: A\nunderstanding: ${v}`).checkpoint.understanding;
    expect([u('Explain'), u('can apply'), u('not yet'), u('can-explain-and-apply'), u('maybe')]).toEqual(['can-explain', 'can-apply', 'not-yet', 'can-apply', null]);
  });

  it('keeps only known agent access values', () => {
    expect(parse('id: cp-1\ntitle: A\nagentAccess: LOCKED').checkpoint.agentAccess).toBe('locked');
    expect(parse('id: cp-1\ntitle: A\nagentAccess: sometimes').checkpoint.agentAccess).toBeNull();
  });
});

describe('parseCheckpoint: prerequisites and ids', () => {
  it('reads prerequisites from a list or a comma list, without repeats or bad ids', () => {
    expect(parse('id: cp-1\ntitle: A\nprerequisites: [cp-2, cp-2, "bad id", cp-3]').checkpoint.prerequisites).toEqual(['cp-2', 'cp-3']);
    expect(parse('id: cp-1\ntitle: A\nrequires: "cp-2, cp-4"').checkpoint.prerequisites).toEqual(['cp-2', 'cp-4']);
  });

  it('refuses an invalid id but allows a missing one', () => {
    expect(parseCheckpoint('---\nid: "../escape"\ntitle: A\n---\n', PROFILES.general).ok).toBe(false);
    expect(parse('title: A').missingId).toBe(true);
  });
});

describe('roadmap.md round trip', () => {
  it('writes and reads back the same roadmap', () => {
    const meta = testMeta({ title: 'Machine learning: a plan', color: 'teal', overview: 'Goal: ship a model.\n\n- step one', extra: { owner: 'me' }, updated: '2026-02-01T00:00:00.000Z', rev: 7 });
    const text = serializeRoadmapFile(meta);
    expect(text.startsWith('---\nschema: waymark/1\n')).toBe(true);
    const back = parseRoadmapFile(text, 'x');
    expect(back.ok && back.value).toEqual(meta);
  });
});

describe('roadmap.md without an overview', () => {
  it('ends after the header and reads back an empty overview', () => {
    const text = serializeRoadmapFile(testMeta({ overview: '   ' }));
    expect(text.endsWith('---\n')).toBe(true);
    const back = parseRoadmapFile(text, 'x');
    expect(back.ok && back.value.overview).toBe('');
  });
});

describe('serializeCheckpoint', () => {
  it('writes only what a general roadmap uses, with every heading of its profile', () => {
    const text = serializeCheckpoint(makeCheckpoint({ id: 'cp-1', understanding: null }), PROFILES.general);
    expect(text).not.toContain('understanding');
    expect(text).not.toContain('optional');
    expect(text.split('\n').filter((l) => l.startsWith('# '))).toEqual(['# Content', '# My notes', '# Key takeaways', '# Open questions']);
  });

  it('keeps a section the profile does not show, so nothing is lost', () => {
    const text = serializeCheckpoint(makeCheckpoint({ id: 'cp-1', understanding: null, sections: { evidence: 'Repo link' } }), PROFILES.general);
    expect(text).toContain('# Evidence\n\nRepo link');
  });
});
