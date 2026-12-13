// Importing outlines from Markdown and OPML (src/shared/outlineImport.ts).

import { describe, expect, it } from 'vitest';
import { fromOutline, outlineFromMarkdown } from '../src/shared/outlineImport';

describe('outlineFromMarkdown', () => {
  it('uses top-level lists when there are no headings', () => {
    const o = outlineFromMarkdown('Plan for the term.\n\n- One\n- Two\n  - Two a\n');
    expect(o.title).toBeUndefined();
    expect(o.overview).toBe('Plan for the term.');
    expect(o.items.map((i) => i.title)).toEqual(['One', 'Two']);
    expect(o.items[1]!.children.map((i) => i.title)).toEqual(['Two a']);
  });

  it('only takes the title from a single top heading', () => {
    const o = outlineFromMarkdown('# Week 1\n\n# Week 2\r\n');
    expect(o.title).toBeUndefined();
    expect(o.items.map((i) => i.title)).toEqual(['Week 1', 'Week 2']);
  });

  it('keeps a list as content when the heading also has text', () => {
    const o = outlineFromMarkdown('## Setup\n\nInstall these:\n\n- git\n- node\n');
    expect(o.items[0]!.content).toBe('Install these:\n\n- git\n- node');
    expect(o.items[0]!.children).toEqual([]);
  });

  it('shortens very long titles', () => {
    const o = outlineFromMarkdown('## ' + 'word '.repeat(60));
    expect(o.items[0]!.title.length).toBe(138);
    expect(o.items[0]!.title.endsWith('…')).toBe(true);
  });
});

describe('fromOutline', () => {
  const items = [
    { title: 'Maths', content: 'Why it matters', children: [{ title: 'Vectors', done: true, children: [] }, { title: '', children: [] }] },
    { title: 'Coding', children: [] },
  ];

  it('builds a bundle of checkpoints linked to their parents, in order', () => {
    const b = fromOutline({ title: '  AI plan ', profile: 'learning', items });
    expect(b.format).toBe('waymark-bundle');
    expect(b.roadmap.title).toBe('AI plan');
    const [maths, vectors, untitled, coding] = b.checkpoints;
    expect(maths!.parent).toBeNull();
    expect(maths!.sections).toEqual({ content: 'Why it matters' });
    expect(vectors!.parent).toBe(maths!.id);
    expect(vectors!.status).toBe('complete');
    expect(untitled!.title).toBe('Untitled');
    expect(untitled!.order).toBe(2);
    expect(coding!.order).toBe(2);
    expect(new Set(b.checkpoints.map((c) => c.id)).size).toBe(4);
    expect(maths!.understanding).toBe('not-yet');
  });

  it('names an untitled roadmap and leaves understanding out of general roadmaps', () => {
    const b = fromOutline({ title: ' ', profile: 'general', items });
    expect(b.roadmap.title).toBe('Imported roadmap');
    expect(b.roadmap.overview).toBe('');
    expect(b.checkpoints.every((c) => c.understanding === null)).toBe(true);
  });
});
