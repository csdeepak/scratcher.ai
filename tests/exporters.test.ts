// Helpers behind the Markdown, HTML and OPML exports (src/shared/exporters.ts).

import { describe, expect, it } from 'vitest';
import { attachmentRel, shiftHeadings } from '../src/shared/exporters';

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

describe('attachmentRel', () => {
  it('turns links to attachments into paths inside the roadmap', () => {
    expect(attachmentRel('attachments/cp-1/diagram.png')).toBe('attachments/cp-1/diagram.png');
    expect(attachmentRel('../attachments/cp-1/my%20notes.pdf?page=2#top')).toBe('attachments/cp-1/my notes.pdf');
    expect(attachmentRel('https://example.com/attachments/a.png')).toBeNull();
    expect(attachmentRel('images/a.png')).toBeNull();
  });

  it('keeps a name with a stray % instead of failing', () => {
    expect(attachmentRel('attachments/cp-1/100%.png')).toBe('attachments/cp-1/100%.png');
    expect(attachmentRel('attachments/cp-1/50%off%20sale.png')).toBe('attachments/cp-1/50%off%20sale.png');
  });
});
