// When a deletion made outside the app needs your review (src/shared/guard.ts).

import { describe, expect, it } from 'vitest';
import { deletionNeedsReview } from '../src/shared/guard';
import { makeCheckpoint } from './fixtures';

describe('deletionNeedsReview', () => {
  it("lets an agent delete its own draft, but not your work or a whole branch", () => {
    const cps = {
      draft: makeCheckpoint({ id: 'draft', sections: { content: 'Agent text' } }),
      mine: makeCheckpoint({ id: 'mine', sections: { notes: 'My notes' } }),
      parent: makeCheckpoint({ id: 'parent' }),
      child: makeCheckpoint({ id: 'child', parent: 'parent' }),
    };
    expect(deletionNeedsReview(cps, 'draft')).toBe(false);
    expect(deletionNeedsReview(cps, 'mine')).toBe(true);
    expect(deletionNeedsReview(cps, 'parent')).toBe(true);
    expect(deletionNeedsReview(cps, 'child')).toBe(false);
    expect(deletionNeedsReview(cps, 'missing')).toBe(false);
  });
});
