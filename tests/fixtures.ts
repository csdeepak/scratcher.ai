// Shared test data: a checkpoint with every field at its default, and roadmap metadata.

import type { Checkpoint, RoadmapMeta } from '../src/shared/model';

export const testMeta = (o: Partial<RoadmapMeta> = {}): RoadmapMeta => ({
  id: 'rm-test0001',
  title: 'T',
  profile: 'learning',
  description: '',
  agentAccess: 'review',
  created: '2026-01-01',
  rev: 0,
  overview: '',
  ...o,
});

/** A checkpoint called after its id, with every other field at its default. */
export const makeCheckpoint = (o: Partial<Checkpoint> & { id: string }): Checkpoint => ({
  title: o.id,
  parent: null,
  order: 1,
  summary: '',
  status: 'not-started',
  understanding: 'not-yet',
  approved: false,
  optional: false,
  archived: false,
  agentAccess: null,
  prerequisites: [],
  completion: '',
  resources: [],
  sections: {},
  rev: 0,
  ...o,
});
