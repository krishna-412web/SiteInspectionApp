# Stopwatch title and saved-time search follow-up

Branch: `feature/offline-tools`. Scope: the existing stopwatch handler, screen, picker/style and their three test suites, plus the parent-owned ChecklistForm integration suite. No native, dependency, inspection-form callback, storage-key or migration changes.

## Verified existing structure at baseline7e121b7

`src/handler/Stopwatch/index.ts` validates the full common saved array, filters owner reads, upserts by owner and ID and persists current runs separately. Title duplicates are currently accepted. `src/modules/Stopwatch/index.tsx` checks blank titles before pausing, then saves and shows the existing notification. Its failed history writes retain the captured stopped run for retry. The dedicated `src/components/StopwatchPicker` has measured header/footer bounds, one FlashList and owner/ID keys. ChecklistForm already re-reads selections by ID; preserve that contract.

## Implementation order

1. Add one reusable pure title validator to the existing handler: blank titles receive the existing message; `title.trim().toLowerCase()` collisions apply only to the same owner and a different ID. Exclude the updated record itself. Keep read validation unchanged so legacy duplicates remain readable. Enforce the validator against the latest full collection in save before writing. Keep corruption and write exceptions distinct from validation messages.
2. Use that validator in the screen against a fresh owner read before pause or any accepted-current mutation. Store the title-specific error as text; recheck shown errors when editing so whitespace/case changes that still collide retain the error. Preserve current state/title/history on rejected duplicate saves. Preserve the established durable-stop/write-failure recovery contract.
3. Add title-only trimmed case-insensitive substring search with a themed input and Clear button. Show separate no-history, no-matches and read-error states. Reset search on close/reopen and owner-signature changes; content refreshes with the same owner signature, stable rerenders and ordinary typing retain it. Transitioning to empty/error sessions removes that signature and resets the query. Do not autofocus. Keep ID callbacks and stable keys.
4. Show local `Started at` from the first start and `Ended at` from the latest stop, alongside title and duration. Reserve four text lines in each scaled row, retain up to three filtered rows at normal size and existing measured small-screen bounds. Bound the modal above the keyboard using keyboard frame events without double-subtracting Android window resize; keep header scrollable and Cancel outside the list.
5. Extend the three existing suites for handler collision boundaries/no-write/read compatibility/latest collection, UI rejection before stopping and error correction, timestamps/search/clear/ID selection/reset/error and bounded font/short-screen/keyboard layout. Run only these suites serially; parent handles independent/full verification.
6. Self-review focused diffs for scope, existing callers, ownership, corruption preservation, callback contracts, formatting and existing file endings. Report exact changed files and executed evidence to the parent; do not edit shared memory/reviewer/results docs or publish Git changes.

## Risks and verification limits

Keyboard and text clipping tests exercise component structure and calculated bounds under mocks; physical Android keyboard/font verification remains a separate check. Search uses supplied owner-filtered sessions rather than changing ownership/storage behavior. No migration or retroactive duplicate rejection. No database/API/config/permission changes. Existing saved-history write failures keep stopped progress for retry; this follow-up does not introduce a multi-key transaction.

## Completed verification —31 December2026

Subagent planned, implemented, self-reviewed and extended the three stopwatch/picker suites;108/108 focused cases passed. Parent independently reviewed the source/caller contracts, updated ChecklistForm row-press label expectations and added one real search/owner/copy/reopen integration case. Total20 new cases; no cases removed. Full regression passed366/366 tests in26 suites with --runInBand --detectOpenHandles, zero failed/pending tests. Full TypeScript --noEmit, full-project zero-warning ESLint, eight changed source/test files checked with Prettier and Git whitespace passed. Original source/test endings retained. Runtime/test hashes remained stable through verification;79 other tracked source/test/config files are logically unchanged from baseline.

The initial Linux Node full Jest attempt was interrupted before results after slow mounted-drive startup; the identical full command passed under installed Windows Node24.12.0. No test/config/dependency changes were made to switch runtimes. Separate focused and full logs are retained outside Git at /home/bisdev/.codex/test-runs/react-native/SiteInspectionApp/20261231-134159-stopwatch-title-search.

Native follow-up remains NOT RUN: verify duplicate Save keeps a running timer running; corrected title saves; per-user reuse/isolation; four-row scrolling with start/end labels; case/space title search and Clear; filtered selection copies the correct time; keyboard/large-font/short-screen Cancel and Back; close/reopen clears search; legacy duplicates stay readable. No build, device action, commit, push or PR was performed for this follow-up.
