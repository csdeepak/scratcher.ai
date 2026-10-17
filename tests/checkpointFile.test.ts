// Reading and writing checkpoint and roadmap files (src/shared/checkpointFile.ts).

import { describe, expect, it } from 'vitest';
import { splitFrontMatter } from '../src/shared/checkpointFile';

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
