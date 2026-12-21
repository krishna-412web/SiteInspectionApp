# Shared inspection array — implementation plan

Status: APPROVED for planning, implementation and test creation by the user's latest instruction, following their explicit request for one combined array filtered by userId and edits matched by inspection ID. This is equivalent to the design discussed in the conversation; no further approval is required. Test execution remains deferred until the user uninstalls/rebuilds and asks to continue.

Project: /mnt/e/Android/Projects/SiteInspectionApp, React Native CLI / TypeScript, Android. Branch: feature/inspection-workflow, continuing from commit 4aca7a0. Existing PR4 targets main e836e2a; the shared-storage changes stay on this same workflow branch. No commit, push or new PR is requested by this task.

## Current work and remaining changes

| Requirement | Existing evidence | Remaining action |
| --- | --- | --- |
| Login/profile/token | Common loggedInUser profile and Keychain credential; DummyJSON login already implemented | Preserve unchanged |
| Inspection persistence | handler/Inspection reads/writes inspections.<userId> | One inspections key containing every owner's records; public reads still return only the authenticated owner's records |
| Editing by identity | Same-ID updates within one owner key | Match both userId and id in the full collection; replace that index, keep other owners intact |
| Local form state/photos | Context returns copies; explicit save actions; per-user photo folders and cleanup | Preserve callers and file boundaries; verify their scoped-read assumptions in prepared tests |
| Existing data | User says fresh app and will uninstall/rebuild | No migration, old-key lookup, deletion or dependency/native changes |
| Guidance | Reviewer originally requires per-user MMKV keys | Record the user's explicit override; maintain strict user-visible isolation |

## Minimum write sites and order

1. src/handler/Inspection/index.ts: reuse isInspection for structural checks independent of selected owner. Add one private readSavedInspections parser shared by scoped reads and full-collection saves. Validate positive owner IDs and unique (userId,id) pairs. readInspections(userId) validates the requested owner, reads the full array and filters. persistInspection validates ownership, reads the full fresh array, finds (userId,id), then appends or splices one record and writes the complete array. Keep timestamps, statuses, validation and failure semantics.
2. Existing Inspection, InspectionsContext, ChecklistForm, InspectionNavigation, Storage and AuthContext suites: change fixtures to the shared key; strengthen preservation, same-ID/two-owner, forged-owner, missing target, invalid collection, logout/restart and file-ownership coverage. Keep existing UI assertions; do not weaken tests.
3. docs/reviewer-guidelines.md, docs/memory.md, docs/inspections-implementation.md and docs/inspections-testing.md: current storage decision, review exception and deferred handoff. Preserve previous executed results as historical evidence only.
4. Local docs/inspections-learning-guide.html: current single-array lesson and interactive owner filter / edit example, plus a file/function walkthrough for this change in Git diff order, excluding tests. Clearly label original PR4 material as the earlier revision.
5. Record source review and source fingerprint in research.md. Format touched source/tests only. Do not execute Jest, types/lint, device checks or builds before the rebuild handoff.

No package, lockfile, UI, route, API, permissions, native configuration or dependency audit is needed. No legacy migration is requested. Shared TypeScript handlers also affect iOS builds if used; Android is the requested verification target and no iOS run is claimed.

## Acceptance / test handoff (NOT RUN)

- One shared MMKV inspections key stores both owners; readInspections(userId) returns only that owner's records.
- Add, repeated draft save, draft submit and submitted edit preserve all other owners and sibling inspections. Same inspection ID under two different owners cannot replace the wrong owner's record.
- An incoming wrong-owner record, another owner's guessed edit target, invalid owner, malformed JSON/record and duplicate identity fail without changing stored bytes. Missing shared key means empty. Corruption anywhere in the shared array blocks reads/saves until repaired.
- Save still preserves ID, createdAt and first submittedAt, advances updatedAt and enforces mode/status. Required answers remain Submit-only.
- Context and forms cannot load another owner's inspection; logout/restart/switch retain the whole collection and per-user photos.
- After user rebuild/readiness: npm test -- --runInBand; node node_modules/typescript/bin/tsc --noEmit; npm run lint. Then physical-phone two-user draft→submit→preview→edit, cancel/photo lifecycle and actual restarts. No emulator unless requested.
