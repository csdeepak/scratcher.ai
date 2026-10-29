// The instruction files written into a workspace for AI agents (src/server/agentsDoc.ts).

import { describe, expect, it } from 'vitest';
import { AGENTS_MD, AGENTS_VERSION_MARK, CLAUDE_MD, GEMINI_MD } from '../src/server/agentsDoc';

describe('agent instruction files', () => {
  it('marks AGENTS.md with its version on the first line, so old copies can be upgraded', () => {
    expect(AGENTS_MD.split('\n')[0]).toBe(AGENTS_VERSION_MARK);
    expect(AGENTS_VERSION_MARK).toMatch(/^<!-- waymark:agents v\d+ -->$/);
  });

  it('points Claude and Gemini at AGENTS.md with their own import syntax', () => {
    expect(CLAUDE_MD).toContain('\n@AGENTS.md\n');
    expect(GEMINI_MD).toContain('\n@./AGENTS.md\n');
  });
});
