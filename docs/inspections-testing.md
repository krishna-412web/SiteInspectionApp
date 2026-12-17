# Inspection workflow testing — executed results available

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
