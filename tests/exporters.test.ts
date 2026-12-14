// Helpers behind the Markdown, HTML and OPML exports (src/shared/exporters.ts).

import { describe, expect, it } from 'vitest';
import { shiftHeadings } from '../src/shared/exporters';

describe('shiftHeadings', () => {
  it('moves the shallowest heading to the level asked for', () => {
    expect(shiftHeadings('# A\n## B\ntext', 3)).toBe('### A\n#### B\ntext');
    expect(shiftHeadings('## A\n### B', 4)).toBe('#### A\n##### B');
  });

  it('never goes past level 6 or moves headings up', () => {
    expect(shiftHeadings('# a\n###### b', 2)).toBe('## a\n###### b');
    expect(shiftHeadings('### a', 1)).toBe('### a');
  });

  it('leaves code blocks and text without headings alone', () => {
    expect(shiftHeadings('## A\n```\n# comment\n```\n~~~\n# also\n~~~', 3)).toBe('### A\n```\n# comment\n```\n~~~\n# also\n~~~');
    expect(shiftHeadings('#hashtag and text', 3)).toBe('#hashtag and text');
  });
});
