// Importing outlines from Markdown and OPML (src/shared/outlineImport.ts).

import { describe, expect, it } from 'vitest';
import { outlineFromMarkdown } from '../src/shared/outlineImport';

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
