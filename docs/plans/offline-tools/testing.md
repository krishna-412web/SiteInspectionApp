# Verification and rebuild handoff

Latest execution supersedes preparation-only entries: see [current review/results](../../offline-tools-review-results.md). Full final-source Jest, type/lint and artifact checks are recorded there. Phone is currently disconnected, so new native cases are BLOCKED; earlier interrupted native cases remain incomplete. No native pass is claimed. User now authorizes co-authored commit/push/PR after review.

## Current shared-history/resumable-timer correction

The latest clarification changes the follow-up model below: one common saved array plus a separate common current array, both owner-filtered. Previous owner-key/transient-reset assertions and pass counts refer to older source. Updated shared storage tests, new persistence middleware tests and UI killed-app/paused/error recovery scenarios are prepared. Current static checks and12 guide-browser groups passed; final evidence is appended below. Jest/native/phone execution remains NOT RUN pending readiness; no new native dependency was added by this correction.

## Latest follow-up status

Named stopwatch sessions and shared row upload tags extend the source after the initial checks below. Earlier runtime hash/10 browser groups describe the initial implementation, not automatic evidence for this correction. New tests are prepared for title-to-save validation, start/stop/pause gaps, reset/success modal guards, stable ID upsert, owner isolation/reopen, corruption/write failure and row tags. Current follow-up static checks and11 browser-guide groups passed; detailed evidence is appended below. Jest/phone/build execution remains NOT RUN pending rebuild/readiness.

Revision: uncommitted feature/offline-tools based on95fdb2a. Prepared tests do not equal executed passes. Historical153/15-suite and10-phone results belong to the merged Profile feature.

## Current evidence

- Exact new packages installed; registry peer compatibility and installed redux-persist6 flush/pause/rehydration source inspected. Existing locked package versions did not change.
- Static TypeScript, changed-source zero-warning ESLint, formatting/whitespace and10 browser-guide groups passed; details below.
- Jest: NOT RUN by design in this preparation request. No live DummyJSON POST, Android build, emulator or physical-phone action was performed. New NetInfo native module requires the developer’s manual rebuild before phone continuation.

## Prepared automated coverage

Existing domain/store-facing scenarios retain validation, partial drafts, same-ID updates, mode restrictions, owner isolation, full-array preservation, corrupt JSON, invalid identities, missing answers and native write failures through the real async store service. Context tests reflect rehydration and await durable saves. ChecklistForm adds pending-save/unmount photo ownership, alongside existing modes/validation/dialog/permission/multi-photo/deletion coverage.

New store/adapter scenarios: equal bootstrap preserves bytes; all-owner rehydrate; timer not persisted; corruption preserved/Retry; flush failure rollback; external valid writes/corruption rejected; guarded metadata; edits requeue without altering creation/first-submission history. Queue scenarios: unknown/offline/inactive; valid current-owner complete submissions only; serial deferred requests; failure does not loop; Retry; stale success/failure; canceled background/foreground job; logout/same-account identity guard; local metadata persistence failure. API scenarios: summary shape/no private paths, signal forwarding, invalid acknowledgment. More/dashboard: centralized route cards, focus refresh, groups, retry disabled rules, error-only reload, preview routing. Stopwatch: reducer arithmetic/duplicate actions/formatting plus screen lifecycle, focus/blur, background return, reset and unchanged inspection state. Auth tests cover immediate invalidation, recovery identity and unmounted failure.

## After rebuilding, execute in order

1. Windows project shell: npm test -- --runInBand. Then npx tsc --noEmit and npm run lint -- --max-warnings=0. Investigate actual failures; no green assumption from prepared source.
2. Physical Android phone only, preserving the user’s testing preference: clean login/splash, old retained array readable, new More tab, root/details tab visibility, 48dp actions/keyboard and readable layouts.
3. Airplane mode: create partial draft; completely empty draft blocked; complete Submit saves Waiting and survives force-close/reopen. Edit submitted requires all answers and requeues same ID, no duplicate. Photos persist.
4. Online while app active: wait for confirmed reachability, successful matching summary → Uploaded; photos remain local; original createdAt/updatedAt/submittedAt unchanged by upload. Verify serial queue and waiting/uploaded counts/rows.
5. Failure: server/no signal/invalid acknowledgment/write failure retain local data; no retry storm; reconnect/foreground/manual Retry works. Background stops active queue; foreground rechecks network before work. Process-closed app is not expected to upload.
6. Delay network response, edit record, then release old response; neither stale success nor stale failure overwrites or blocks newer work. Log out mid-request; old session cannot complete. Failed logout recovery and same-account re-login create fresh work identity.
7. Two valid users: make Emily records, log out, Michael sees only his records; dashboard follows same filter. Log back as Emily and verify all drafts/submitted/photos/upload metadata remain. A test fixture may give owners the same inspection ID; edits/uploads still match both fields.
8. Stopwatch Start/Pause/Resume/Reset, leave tab/return, background/return, logout/new login; no inspection write or API call caused by timer. Timer restarts fresh after process restart. Note device wall-clock changes can affect elapsed time.
9. Corrupt a test installation’s inspection value intentionally (not user data), verify friendly read error/Retry, no overwrite; restore valid fixture and retry. Confirm save-failure editor/photo behavior.

## Publication

No commit/push/PR requested for this task. After actual test continuation, record commands/results/revision and physical-phone limits; do not reuse historical counts as proof.

## Executed preparation checks —24 December2026

All checks below completed on the final runtime source. Changed/new runtime-file aggregate SHA256 (sorted path, NUL, raw bytes, NUL): `19a5d242507af398a9924b31978980627391f046ee8df0f5e7d340d7ef49d2b5`. There are23 changed/new runtime TypeScript files and24 runtime/package lessons in the guide. This identifies uncommitted source, not a released build.

- TypeScript: `node.exe node_modules/typescript/bin/tsc --noEmit` — passed, zero diagnostics, including prepared test source.
- ESLint: all36 changed/new JS/TS/TSX files checked with `--max-warnings=0` — passed. Final two provider files checked again after removing a circular import — passed. No eslint suppression was introduced.
- Prettier: all36 changed/new JS/TS/TSX files checked with CRLF — passed. A formatting race during the provider cleanup was corrected before the final check. Existing source endings retained; no extra blank EOF lines.
- `git -c core.safecrlf=false diff --check` — passed; new-file endings checked separately. No existing locked package version changed.
- Guide JavaScript syntax check — passed. HTML has49 unique IDs, no duplicate IDs and no broken relative document links. Actual-source/diff snapshots regenerated after final formatting.
- Playwright CLI using installed Chromium1260 against a temporary localhost-only guide server —10/10 browser groups passed on the final artifact: save stepper/navigation; complete/partial/empty validation; offline same-ID save; stale revision/next work; failed request/explicit retry; session/user isolation/full-array selector; timer controls/background jump;24 searchable file lessons/diffs; viva scoring/reset; all six chapters at375px width; no runtime JS errors. The first syntax/mobile-width findings were fixed, then all groups reran successfully. This is browser-guide simulation evidence only, not React Native/MMKV/HTTP verification.
- Independent inherited-parent-model subagent review: four concrete timing/file-safety findings fixed and re-reviewed with no remaining concrete defect found in the inspected paths. Main review also removed a new Provider/UploadSync import cycle without adding a helper file.
- Verified NetInfo’s installed Android manifest supplies ACCESS_NETWORK_STATE/ACCESS_WIFI_STATE and the app already declares INTERNET. Native manifest merging/build/device behavior remains untested.

Jest remains NOT RUN. Six new test suites plus extensions to existing API/Auth/ChecklistForm/domain/Context suites are prepared. No live upload, Android build or physical-phone test was run. Rebuild the Android app to include NetInfo, then follow the ordered execution checklist above.

## Executed preparation checks for the latest correction

This supersedes the initial source hash/check counts only for the follow-up scope. Eight changed/new runtime files have aggregate SHA256 `4e1a9b4fcbd6b1a004d27adb22e58abe59cf58b095c95aef64fc30c78db092cc` (sorted path, NUL, raw bytes, NUL). The user’s prior staged tree was verified unchanged; corrections are left unstaged. No commit/push/PR.

- Full-project TypeScript `--noEmit`: passed, zero diagnostics, including the new/updated tests.
- All13 follow-up JS/TS/TSX source/test files: ESLint with `--max-warnings=0` passed; Prettier CRLF check passed. The initial test variable-shadow warning was corrected. No lint suppression was added.
- Final `git diff --check` passed after stripping diff-context trailing whitespace from the generated HTML. All13 source/test files retain CRLF and a single EOF newline.
- Guide JS syntax and local document-link/ID checks passed (60 unique IDs, no duplicates or broken relative links). The source explorer now has28 runtime/package lessons, including saved session types/storage and row tags.
- Independent review found and resolved stale Reset callbacks consuming a newer success notification and title-only Reset being disabled. Captured-dialog identity and hasCurrent guards fix them; both have prepared regression tests. Re-review found no concrete remaining issue in the inspected scope.
- Browser simulation:11 groups passed for save flow, offline validation/queue/session guard, mandatory stopwatch title, first-start/stop/ID preservation, pause gaps, running-save capture, owner history restore, save acknowledgment, Reset/Cancel,28 searchable actual-code lessons, viva and375px layout with no runtime JS errors. These verify the guide only; they do not verify React Native UI or actual MMKV on a phone.

App Jest/native/physical-phone tests remain NOT RUN pending rebuild/readiness. Added InspectionRow and StopwatchStorage suites; extended Stopwatch slice/UI and store reset expectations. There is no new native dependency in this correction, but the prior NetInfo rebuild is still needed.

### Additional physical-phone acceptance after rebuilding

1. Submit offline, check Waiting to upload on both Recent and InspectionList while preserving Submitted. Go online and confirm Uploaded after matching acknowledgment. Drafts have no upload tag; larger fonts/narrow phone wrap badges without hiding content.
2. Start without title; Save shows required title without stopping. Add a title; Stop/Resume preserves the first start and ID, updates the last stop and excludes pause gaps.
3. Save while running captures/stops at Save. Confirm ID/title/duration/start/stop persist; acknowledge success and verify a fresh active timer with the saved card retained. Tap saved card to expand dates/ID.
4. Leave/reopen Stopwatch; unsaved run/title still live during the session, saved history reloads. Restart app/log out/in: unsaved timer resets; saved own history remains. Michael cannot see Emily’s history, and the same ID across owner keys remains isolated.
5. Reset requires confirmation, including title-only changes. Cancel preserves work, confirm clears only current work. Repeated/stale dialog actions cannot duplicate history or lock future timing. Simulated read/write failures retain history bytes and title/stopped time; Retry recovers without affecting inspections.


## Executed preparation checks — shared saved/current correction

Source: uncommitted feature/offline-tools based on95fdb2a. Nine runtime files in this correction have aggregate SHA256 `db01d0d5739e17fd6fa30403503a6f95a4715658407377f7a9570568e1a667d2` (sorted path, NUL, raw bytes, NUL). Existing staged tree was preserved. This replaces neither old history nor old test reports; it documents the latest source only.

- Full-project TypeScript --noEmit passed, zero diagnostics, including all updated test callers for explicit owner/store setup.
- All16 changed/new source/helper/test files passed ESLint with --max-warnings=0 and Prettier CRLF formatting. The final focus-related screen/test changes were linted again. Source endings/whitespace passed, no blank EOF additions.
- Guide JS syntax and HTML checks passed:61 unique IDs, no duplicates or broken local links.29 runtime/package file lessons now cover common arrays, progress middleware and owner bootstrap. Actual code/diff snapshots refreshed after final formatting.
- Independent review found saved progress could resume after same-store screen recreation before success acknowledgment. Focus reload now performs the same completed-ID guard used during fresh bootstrap; regression added and fix re-reviewed with no concrete remaining finding in scope.
- Browser guide:12 groups passed, covering initial save/queue labs; named stopwatch data; running and stopped kill/reopen; ID/first-start preservation; current-owner restoration; common saved history filtering; owner-scoped Reset; completed-ID crash guard; code search/diffs; viva;375px layout; no runtime JavaScript errors. This is guide simulation evidence only, not native/MMKV app acceptance.

Prepared app cases now include new StopwatchPersistence tests, expanded shared StopwatchStorage cases, real progress middleware in Stopwatch UI fixtures and updated inspection-store bootstrap expectations. App Jest, Android build and physical-phone checks remain NOT RUN. No new native dependency/API/network task was introduced by this storage correction; prior NetInfo rebuild remains outstanding.

### Physical-phone continuation for this clarification

1. Start/title a run, kill the app while running, wait and reopen: same run ID/title/first start restores, elapsed includes closed time.
2. Stop, kill and reopen later: stopped duration stays fixed; Resume keeps the first start/ID and excludes the stopped gap.
3. Start/title work for Emily, log out, start different work for Michael, switch back: each current snapshot and filtered saved list restores without showing or dropping the other owner. Inspect fixture storage to confirm only stopwatchSessions and currentStopwatch common keys.
4. Save running or stopped, then kill before acknowledging success: saved history remains, completed current ID must not resume. Also recreate only the screen while its store survives; same rule.
5. Reset removes only own current entry and preserves all saved rows/other current owners. Title-only state restores and can be reset.
6. Inject malformed history/current or a failing current write in a test installation. No blank default overwrites bytes. Failed Start/Stop/title/reset does not advance accepted state, errors offer Retry. Failed Stop during Save cannot create a false saved session. History saved plus cleanup failure remains recoverable and completed run does not resume.
