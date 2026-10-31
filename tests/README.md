# Tests

Run them with `npm test` ([Vitest](https://vitest.dev)); `npm run typecheck` checks these files too.
Tests that touch the disk work in a fresh temporary folder and never in a real workspace.

| File | What it covers |
|---|---|
| `fixtures.ts` | Shared test data: `makeCheckpoint()` and `testMeta()` |
| `engine.test.ts` | Checkpoint files, the change engine, progress, guard rules, bundles |
| `workspace.test.ts`, `library.test.ts`, `folders.test.ts` | A workspace on disk: outside edits, review, trash, folders, exports |
| `attachments.test.ts`, `media.test.ts`, `map.test.ts` | Attachments, video links, sticky notes, backups |
| `checkpointFile.test.ts` | Front matter, sections, loosely written values, roadmap.md |
| `fields.test.ts`, `guard.test.ts`, `tree.test.ts` | Field ownership and diffs, deletions held for review, the checkpoint tree |
| `ops.test.ts` | Session-note appends, section names, `set` values, prerequisites, proposals |
| `profiles.test.ts`, `ids.test.ts`, `slug.test.ts`, `model.test.ts` | Statuses, headings, colours, ids, file names, sticky-note cleanup |
| `outline.test.ts`, `exporters.test.ts`, `preserveFormatting.test.ts` | Outline import, export helpers, keeping your Markdown as typed |
| `mediaRules.test.ts` | Video times, attachment kinds and size limits, resource types |
| `fsutil.test.ts`, `history.test.ts`, `review.test.ts`, `agentsDoc.test.ts` | File helpers, change history, the review queue, agent instruction files |

Add a test with every bug fix, written so that it fails without the fix.
