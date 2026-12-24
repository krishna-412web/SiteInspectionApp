# Inspection workflow testing — reviewer improvements prepared

Execution continuation:153/153 Jest tests in15 suites, TypeScript, zero-warning ESLint, formatting/whitespace and10 physical-phone groups passed. Nine learning-guide browser groups passed separately. See [profile-review-results.md](profile-review-results.md). Earlier NOT RUN statements below describe preparation. User now authorizes commit with Codex co-author, push and PR against main; no merge.

## Current Profile/Login task —PASS

| Suite | Current coverage prepared | Status |
| --- | --- | --- |
| Profile.test.tsx (new) | Real shared modal, actual Context identity/version/provider, avatar URL/missing/error/change/initials, safe edges/48dp, first tap asks, Cancel/Android Back/stale callbacks, confirmation once, pending/error/retry/unmount | PASS |
| Login.test.tsx | Username placeholder/no practice footer; preserve staged invalid-credential password clearing; network/session errors retain existing behavior | PASS |
| App.test.tsx | Existing auth-tree test now acknowledges logout; first-user UI-created draft/photo, Cancel keeps token/profile, confirm removes only session, second-user Home/list empty, original owner returns with same record/photo paths; no clearAll/unlink | PASS |
| AuthContext.test.tsx | Existing secure/session retention plus profile-remove failure after token clear, no false Context signout, retry and unchanged complete inspection JSON | PASS |

Executed with the recorded Windows Node toolchain and physical phone; see profile-review-results.md for exact steps, native limits and cleanup. No native dependency/config change is introduced by this task. No uninstall or storage reset is needed.

1. Compare normal Profile with mockup06: real identity, circular image or initials on missing/offline failure, APP/version/provider, red outline action, visible tabs, 48dp and large-font/long email layout.
2. Open Log out; Cancel and Android Back both retain session and records. Confirm once: spinner/disabled repeats, then Login; restart stays logged out. Native failure/partial cleanup paths remain controlled-fixture coverage unless a safe authorized harness is available.
3. Login as emilys, create a draft with photo, logout; login as michaelw and inspect Home/list. If Michael already owns records, expect only Michael’s records rather than forcing an empty fixture. Re-login Emily and verify the exact draft/photo. Preserve pre-existing data/settings; do not clear a user collection merely to make the task’s empty-list example true.
4. Login displays Username placeholder with no DummyJSON/sample credentials footer. Wrong credentials clear the password per the user’s staged behavior; network/session-save errors retain recovery, masking and loading behavior.

The learning-guide browser simulations use fictional data only and are not Android/MMKV/Keychain test evidence. Earlier executed results below belong to their recorded revisions.

## Current reviewer improvements —create/sync-only, NOT RUN

User requested completed dev/source review, prepared tests and artifact updates. Do not reuse the previous115/14 pass for this revision. No Jest, TypeScript, ESLint, native build, emulator/ADB/phone or live API execution was requested/performed. Formatting and source/whitespace review are separate.

| Suite | Prepared observable checks | Result |
| --- | --- | --- |
| Inspection.test.ts | Same three fields for Submit/edit; whitespace/empty draft refusal; site/No/Yes/photo-only draft allowance; persistence guard no writes; mode/status/history/other-owner retention; older incomplete record repair | NOT RUN |
| ChecklistForm.test.tsx | Inline Submit/edit errors and real clearing; draft banner; invalid saves do not clean files or navigate; custom confirmation/OK/Android Back/cancel; save-before-ack; no duplicate writes/navigation; late Back cannot replace success; saved-photo/discard/copy and cleanup warning retained; settings failure | NOT RUN |
| NotificationModal.test.tsx (new) | No hidden native window, actual custom title/actions,48dp targets, scrollable3-action layout, Android Back dismissal, warning acknowledgement | NOT RUN |
| InspectionList.test.tsx | Existing grouped/focus/refresh paths and zero outer bottom padding with safe edges/float clearance | NOT RUN |
| InspectionNavigation.test.tsx | Actual navigator partial draft and validated edit flows wait for success OK before completing route change; prior focus/refocus/isolation retained | NOT RUN |

After the user authorizes testing: use the known Windows Node runtime for this mounted project to run full Jest, tsc --noEmit, ESLint with zero-warning limit, changed-file formatting and whitespace. Use only the physical Android phone. No new native module is introduced; preserve app data and user-owned Metro.

Phone handoff: check totally blank/whitespace draft blocked; No-only partial draft accepted; Submit and submitted Edit show/fix all3 errors; removing last photo cannot save an edit/delete saved bytes; partial draft Back→Save→OK; confirmation Cancel/Android Back; save success OK/Android Back once; photo busy/discard/cleanup warning; settings return; tab boundary/no16dp strip, last row not covered by floating action; modal3 actions/font1.3/narrow360dp/landscape scroll. Retain existing records/photos and restore settings. Native visual states and gesture timing remain unverified now.


## Previous executed follow-up verification —f0c56c7

115/115 Jest tests in 13 suites, TypeScript, ESLint with zero warnings/errors, formatting and 14 physical-phone check groups passed for the current shared-array/Home/API follow-ups. Full current results, corrections and coverage limits: [inspection-followup-review-results.md](inspection-followup-review-results.md). Earlier NOT RUN statements describe preparation; previous94/25 results describe the parent revision.


## Request-interceptor removal — prepared, NOT RUN

Api.test.ts now checks the shared baseURL/timeout and exact login body; no automatic Authorization/Keychain read for login or public/protected URL requests; explicit caller headers pass through; invalid login bodies and error classification remain covered. All requests use a controlled adapter, so no network request or protected-server authentication claim is made. Native cookie behavior is not covered by this mock. Keep the full post-rebuild test/type/lint/physical-phone handoff below; no test execution was requested in this follow-up.


## Home FlatList / focus follow-up — prepared, NOT RUN

New Home.test.tsx: one FlatList, four newest rows and no mutation, header identity/count labels/actions, row draft/preview routing, stable keys, new/see-all routes, empty prompt and error hiding stale data with Retry. Extended InspectionNavigation.test.tsx uses actual navigators to verify Home and InspectionList blur/refocus: no inspection read on blur, current-user data reread on return after MMKV changes, and read-error recovery after repair. Unit Home rendering uses a focus-hook boundary mock; the navigation suite supplies the real focus/blur lifecycle.

After the user's rebuild/readiness, run the full Jest/type/lint commands below and phone-check both tab returns, form return, header/row scrolling at narrow width/larger font, four recent rows, empty/error and all Home entry points. These checks have not been executed for this follow-up. The later API follow-up removes automatic token injection and updates its request-shape assertions; see the current API section above.


## Current revision handoff — feature/inspection-workflow

The user requested implementation and prepared tests before their manual uninstall/rebuild. The storage format is now one MMKV `inspections` array; old per-user keys are not migrated. The user owns the uninstall/rebuild. No agent build, device action, dependency audit or test execution is requested now.

Prepared changes in six suites:

| Suite | New/updated acceptance coverage | Current result |
| --- | --- | --- |
| Inspection.test.ts | Shared key, owner-filtered reads, full-array append/update/submit, same ID across owners, forged owner/guessed edit refusal, duplicate owner-ID identity, corruption anywhere, invalid owner, missing storage, failed write preservation | NOT RUN |
| InspectionsContext.test.tsx | Current-user copies/refresh, Retry preserves bytes, provider switch, same ID under two owners, no storage read during logout teardown | NOT RUN |
| ChecklistForm.test.tsx | Shared fixtures for existing modes/photo lifecycle; guessed other-owner ID and real edit preserve another owner's record/photo | NOT RUN |
| InspectionNavigation.test.tsx | Home new/save and submitted preview/edit preserve another owner in the shared array | NOT RUN |
| Storage.test.ts | Profile-only cleanup preserves the combined inspection JSON | NOT RUN |
| AuthContext.test.tsx | Incomplete session cleanup/logout keep shared bytes; switching and restoring user session filters by correct owner | NOT RUN |

After the fresh app is rebuilt and the user authorizes continuation: run `npm test -- --runInBand`, `node node_modules/typescript/bin/tsc --noEmit`, and `npm run lint`. Then use only the physical Android phone: Emily creates a draft/submission/photos; logout → Michael creates different work; switch/restart each account; edit/submit one owner's existing record and confirm both lists/photos survive. Recheck cancel/preview/photo cleanup because they consume scoped reads. Corrupt collection/native write failures use controlled automated fixtures, not damage to actual phone data.

Formatting, source review and Git whitespace review are preparation only; no green app-test or static-check claim applies yet. The old 94-test/25-phone-group result below belongs to parent `4aca7a0`, before this storage change. Do not use it as acceptance for the new format.

## Historical workflow verification — 4aca7a0

Final verification:94/94 Jest tests across12 suites, TypeScript, ESLint (zero errors/warnings), Prettier and whitespace checks passed;25 physical-phone check groups passed on Samsung SM-G965U/Android10. The first nested-photo removal tap after editing Site is fixed with keyboardShouldPersistTaps="handled" on the horizontal photo scroller. User-owned settings and all5 original photo files were preserved; temporary external fixtures were removed. Finished signed out. Earlier NOT RUN records describe preparation, not the latest result. See [inspections-review-results.md](inspections-review-results.md). The original preparation and future-case matrix below are retained as history; the executed report is authoritative.

Original preparation mode: create/sync-only. User requested completed development, prepared tests and review, then their manual Android rebuild before further testing. No Jest, TypeScript, ESLint, Gradle/app build, emulator, ADB interaction or live login was run for this feature. Formatting/source review/whitespace checks are separate and do not imply a test pass.

Base: main e836e2a, branch feature/inspection-workflow. Current source fingerprints and requirement map are under docs/plans/inspections. Existing Login test cases are retained; shared setup gained native/list mocks. No timeout changes or warning suppression.

## Prepared suites

| Suite | Observable assertions | Status |
| --- | --- | --- |
| Inspection.test.ts | Submit problems/false safety, incomplete drafts/edits, stable ID/createdAt/first submittedAt, per-user isolation, strict corrupt/duplicate/wrong-owner refusal without overwrite, write failures, grouped ordering | NOT RUN |
| InspectionPhoto.test.ts | All picker assets copied, unique per-user files, partial rollback, missing URIs, original/other-user deletion refusal, already-absent copies, first/subsequent permission request behavior | NOT RUN |
| InspectionsContext.test.tsx | Read failure/retry preserves bytes, working-copy isolation, owner remount, guessed ID refusal and logged-out navigation teardown | NOT RUN |
| InspectionList.test.tsx | One grouped FlashList, focus/pull refresh, draft/preview/new params, empty/read-error states and unanswered/site fallbacks | NOT RUN |
| ChecklistForm.test.tsx | Four modes, Submit-only errors and per-field clearing, empty draft/edit save, preview controls, all-asset append/camera, cancelled picker/removal, discard-safe files, failed save retains changes, shared-file protection, post-save cleanup failure, blocked camera, duplicate saves and late unmount | NOT RUN |
| InspectionNavigation.test.tsx | Home→new→save→list→draft; submitted→preview→edit→save on the same route/record | NOT RUN |
| Existing six Login suites | Session/API/login/root/logout regression with new authenticated inspection owner | NOT RUN for this revision |

Jest mocks do not establish actual FlashList recycling, native permission popups, camera/gallery/Android10 multi-select, keyboard layout, touch targets or app-owned file lifetime.

## Manual rebuild first

Dependencies are already installed. In your Windows terminal at E:/Android/Projects/SiteInspectionApp, build with the usual `npm run android` workflow. The new camera permission and native picker/permission/filesystem modules require a rebuild; Fast Refresh alone cannot add them. Preserve app data: no uninstall/data clear is required. If the native build fails, retain the actual error and diagnose it before testing. The npm peer warning is recorded in inspections-implementation.md.

When you authorize continuation after the build, reconcile latest working changes/fingerprints first, then run existing commands without watch mode:

```text
npm test -- --runInBand
node node_modules/typescript/bin/tsc --noEmit
npm run lint
```

Use the existing Prettier convention on touched files and verify working/staged whitespace. If code changes during validation, keep results tied to the tested source and repeat affected checks.

## Native cases after the rebuilt app is ready

| Case | Steps and expected result | Status |
| --- | --- | --- |
| I1 Empty/new | Current user with no records sees empty list; both new CTAs open blank form; tabs disappear; Back with no edits returns normally | NOT RUN |
| I2 Draft continuation | Partially fill site/No/photos; save draft; exact toast; reopen same draft; save again and verify no duplicate, same ID, newer updatedAt and counts/recent refresh | NOT RUN |
| I3 Submit validation | Empty Submit gives banner/three errors; fix one at a time and see only that error clear; No accepted; draft save after invalid Submit bypasses errors | NOT RUN |
| I4 Submit/preview/edit | Submit draft; one submitted record; preview immutable/no photo buttons/remove; scroll photos; Edit changes same screen; save incomplete changes, still Submitted, first submittedAt preserved, preview returns | NOT RUN |
| I5 Photos | First camera popup, take/cancel; gallery multi-select; all selections append and scroll; confirmation Cancel/Remove; verify only app copies affected | NOT RUN |
| I6 Permission/settings | Deny camera first time (normal popup), try again (explanation), Not now/gallery alternative, Open settings and return with permission granted; no request loop | NOT RUN |
| I7 Back/cancel | New/draft unsaved back (header/system/gesture): Save as draft/Discard/Keep editing. Submitted edit discard preserves fields AND original photo files. Preview simply goes back | NOT RUN |
| I8 Persistence/isolation | Process restart with drafts/submissions/photos; logout/back in; switch two reviewer test accounts; only that user's records/photos appear and remain saved | NOT RUN |
| I9 Error/refresh | Controlled corrupt current-user list fixture: friendly error/retry, no crash/overwrite; repair fixture and refresh. Pull refresh and return-after-save update immediately | NOT RUN |
| I10 Layout/native | Real FlashList headings/order/pills/fallbacks; last row not hidden by CTA; no tabs on form; keyboard Site visibility, larger fonts/narrow width, photo/remove/control targets48dp; compare supplied states | NOT RUN |
| I11 Failure handling | Picker/copy/write/delete failures using controlled fixtures/harness; no duplicate writes or lost saved files; late result/unmount safe; committed save not falsely rolled back by cleanup failure | NOT RUN |

Use the connected physical Android phone per the user's prior preference unless they change the target. Restore any settings/test fixtures changed during execution; preserve unrelated records/photos and user-started Metro. Never clear storage or uninstall as generic setup. Mark cases PASS only after observing assertions on the current rebuilt app. Those were the preparation statuses; current executed outcomes and layer limits are in inspections-review-results.md.

## Executed continuation

Final verification:94/94 Jest tests across12 suites, TypeScript, ESLint (zero errors/warnings), Prettier and whitespace checks passed;25 physical-phone check groups passed on Samsung SM-G965U/Android10. The first nested-photo removal tap after editing Site is fixed with keyboardShouldPersistTaps="handled" on the horizontal photo scroller. User-owned settings and all5 original photo files were preserved; temporary external fixtures were removed. Finished signed out. Earlier NOT RUN records describe preparation, not the latest result. Native fault/corrupt-storage cases remain automated-fixture coverage; no existing collection was damaged for testing. Detailed native case table and cleanup evidence are in the executed report.
