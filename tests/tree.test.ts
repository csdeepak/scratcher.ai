// The checkpoint tree: children, cycles, ancestors and inherited agent access (src/shared/tree.ts).

import { describe, expect, it } from 'vitest';
import { ancestors, childrenIndex, createsCycle, descendants, effectiveAccess, type CheckpointMap } from '../src/shared/tree';
import { makeCheckpoint, testMeta } from './fixtures';

// a ─┬─ c ── d
//     └─ b
// e (its parent "zz" does not exist)
const tree = (): CheckpointMap => ({
  a: makeCheckpoint({ id: 'a' }),
  b: makeCheckpoint({ id: 'b', parent: 'a', order: 2 }),
  c: makeCheckpoint({ id: 'c', parent: 'a', order: 1 }),
  d: makeCheckpoint({ id: 'd', parent: 'c' }),
  e: makeCheckpoint({ id: 'e', parent: 'zz' }),
});
const ids = (list: { id: string }[]) => list.map((c) => c.id);

describe('childrenIndex and createsCycle', () => {
  it('orders children and moves orphans to the top level', () => {
    const idx = childrenIndex(tree());
    expect(ids(idx.get('')!)).toEqual(['a', 'e']);
    expect(ids(idx.get('a')!)).toEqual(['c', 'b']);
    expect(idx.get('b')).toBeUndefined();
  });

  it('refuses a parent that is the checkpoint itself or below it', () => {
    const cps = tree();
    expect(createsCycle(cps, 'a', 'a')).toBe(true);
    expect(createsCycle(cps, 'a', 'd')).toBe(true);
    expect(createsCycle(cps, 'b', 'c')).toBe(false);
    expect(createsCycle(cps, 'd', null)).toBe(false);
  });

  it('shows checkpoints that point at each other at the top level instead of losing them', () => {
    const cps = { x: makeCheckpoint({ id: 'x', parent: 'y' }), y: makeCheckpoint({ id: 'y', parent: 'x' }) };
    expect(ids(childrenIndex(cps).get('')!)).toEqual(['x', 'y']);
  });
});

describe('ancestors and descendants', () => {
  it('walks up from the top and down depth first', () => {
    const cps = tree();
    expect(ids(ancestors(cps, 'd'))).toEqual(['a', 'c']);
    expect(ancestors(cps, 'a')).toEqual([]);
    expect(ids(descendants(cps, 'a'))).toEqual(['c', 'd', 'b']);
    expect(descendants(cps, 'b')).toEqual([]);
  });

  it('stops at a loop instead of running forever', () => {
    const cps = { x: makeCheckpoint({ id: 'x', parent: 'y' }), y: makeCheckpoint({ id: 'y', parent: 'x' }) };
    expect(ids(ancestors(cps, 'x'))).toEqual(['y']);
  });
});

describe('effectiveAccess', () => {
  it('uses the nearest setting up the tree, else the roadmap default', () => {
    const cps = tree();
    const meta = testMeta({ agentAccess: 'review' });
    expect(effectiveAccess(cps, meta, 'd')).toBe('review');
    cps.a!.agentAccess = 'locked';
    expect(effectiveAccess(cps, meta, 'd')).toBe('locked');
    cps.c!.agentAccess = 'direct';
    expect(effectiveAccess(cps, meta, 'd')).toBe('direct');
    expect(effectiveAccess(cps, meta, 'b')).toBe('locked');
    expect(effectiveAccess(cps, meta, 'e')).toBe('review');
    expect(effectiveAccess(cps, meta, null)).toBe('review');
  });
});
