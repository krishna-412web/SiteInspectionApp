# Inspection list and checklist workflow

Implemented source on `feature/inspection-workflow`, based on main `e836e2a` (merged Login PR3). Read AGENTS.md, reviewer-guidelines.md, memory.md and day22 setup first. Reviewed saved mockups03,04 and05 visually and reused the existing CoffeeApp layout/theme and permission/filesystem patterns. This is one coupled inspection-workflow feature. The later user instruction authorizes verification, a PR against main on success, and a local teaching guide after creation.

## What the worker can do

Home now reads real counts/recent inspections from the same owner as the list, opens a new checklist, and routes recent drafts/submissions correctly. The list has one FlashList with In progress first and Submitted second, newest updatedAt first within each; headings are data rows with getItemType. Each inspection has a first-photo fallback, site fallback, explicit unanswered/Safe/Not safe label, date and pill. Empty, unreadable and loaded states remain distinct; focus and pull-to-refresh read again. Padding below the final row keeps the floating action clear.

One ChecklistForm opens new/draft/edit/preview using the existing typed params. Existing inspections load once into a working copy; input changes do not write inspections. New is blank; draft continues saved data; preview disables fields/radios and omits photo controls; Edit uses setParams on the same screen. Save changes keeps Submitted and returns to preview. Draft saves/submissions return to the list, including Home-origin entry.

Only Submit calls the plain validateInspection function and requires nonblank site, explicit Yes/No and a photo. `false` is valid. Field errors appear after Submit and clear as that field is fixed. Save as draft and Save changes accept incomplete fields. Buttons/fields lock during saving or photo operations; an immediate ref prevents duplicate operations before rendering.

Header/system/gesture Back is guarded by usePreventRemove. Changed new/draft asks Save as draft / Discard / Keep editing; submitted edits ask Discard changes?; preview returns normally. Scrollable keyboard-avoiding content uses the existing Android adjustResize setting. The form hides bottom tabs; Home/list/Profile retain them.

## Ownership and persistence

`handler/Inspection` reuses the one MMKV instance. Every read/save is keyed by `inspections.<currentUserId>` and checks record ownership, field types, dates and unique IDs. Structural integrity checks differ from Submit-only required-field validation. Broken JSON/invalid records are preserved and cannot be overwritten by a guessed empty list. The shared provider exposes friendly read errors/retry; failed saves leave the working copy open.

Draft save/submit updates the same ID, preserves createdAt and sets a fresh updatedAt; submittedAt is set on first Submit only and preserved by edits. New IDs are generated once on the phone. The authenticated provider is keyed by user ID and removed on logout; session code is unchanged and does not delete inspections or photo files. No migration/old-profile handling, custom server, API upload, Redux or json-server was added.

`handler/Photo` copies every picker asset into the app document folder `inspection-photos/<userId>/`, with unique filenames; inspection records retain the paths. Camera uses react-native-permissions before launchCamera. Gallery uses launchImageLibrary with selectionLimit0 and processes all assets. A failed multi-copy rolls back only new app copies. Existing photos are appended to, never replaced by new selections.

Saved-photo removal must remain cancel-safe: confirmation removes it from the working array; its file is deleted after a successful save only if no current-user saved inspection still references it. Removing a new unsaved copy can delete it immediately. Discard/unmount cleans unsaved copies; late picker/copy completion cannot save an abandoned inspection. Original gallery files and other-user folders are rejected by the delete handler. File cleanup failure after a committed save gives a warning rather than falsely reporting the save failed.

Android check(CAMERA) cannot distinguish a previous refusal by itself. A common `cameraPermissionRequested` marker records the first request: the first attempt uses Android's normal popup, subsequent denied access shows the mockup explanation and Linking.openSettings; gallery stays available. Permission is app-wide, while inspections/photos remain per user.

## Files and reasons

| Files | Responsibility / reason |
| --- | --- |
| handler/Inspection/index.ts | Domain validation, per-user persistence, timestamp/update rules and date labels |
| handler/Photo/index.ts; handler/Permission/index.ts | Persistent multi-photo copies, safe deletion and native permission boundary |
| services/Context/InspectionsContext.tsx | Shared current-user inspections/error/read/save owner and useInspections |
| components/InspectionRow/index.tsx, style.ts | Shared real list/recent row, photo fallback and status styling |
| modules/InspectionList/index.tsx, style.ts, rows.ts | FlashList groups, refresh, row routing, loaded/empty/error states and floating CTA |
| modules/ChecklistForm/index.tsx, style.ts | One form, mode actions, local edits, photo lifecycle, errors, dialogs and navigation guard |
| modules/Home/index.tsx, style.ts | Required new/recent entry points and real counts from shared owner |
| services/Navigation/InspectionsStack.tsx, TabStack.tsx | Register form; preserve route identity across preview/edit; provider per user; form tab visibility |
| preference/StaticVariables.ts; theme/theme.ts | Photo-folder/permission constants and semantic thumbnail/empty/list-spacing sizes; existing palette reused |
| AndroidManifest.xml; package.json/package-lock.json | CAMERA/optional hardware, and the four required native/list packages |
| jest-setup.js; testUtils/inspections.ts; six new suites | Native boundary mocks and prepared coverage; existing six Login suites remain |
| Three populated .gitkeep markers | Removed only where implementation now exists |

No token/profile/AuthContext/API contract was changed. No database/API/role changes or iOS configuration. Existing callers of the reused storage/theme/navigation contracts remain supported.

## Native setup and review limits

Installed exact practiced versions: FlashList2.3.3, image-picker8.3.0, permissions5.7.1 and @dr.pogodin/react-native-fs2.41.0. Existing package versions in the lockfile did not change. npm reports existing Navigation elements peer warnings (native7.5.2 versus an elements peer requiring^7.5.3); unrelated Navigation packages were not upgraded. This is recorded for the deferred checks, not hidden as a clean install.

CAMERA is declared and optional camera hardware allows gallery on devices without a camera. No broad gallery/storage permissions are requested. Installed React Native0.89.1 already exposes AndroidX Activity1.10.1, satisfying the picker's documented backport dependency; no extra Gradle pin was added. Android10 multi-select/camera/settings and real file persistence still need native verification.

Reviewed source against the rules/modes/mockups and formatted only touched TypeScript/JavaScript. Whitespace checked separately. These actions are not executed type/lint/test/build or phone verification. The original deferred phase is superseded by the executed review below; previous Login passes were not reused as inspection evidence. See inspections-testing.md for the rebuild and execution handoff.

## Executed review and corrections

Final verification:94/94 Jest tests across12 suites, TypeScript, ESLint (zero errors/warnings), Prettier and whitespace checks passed;25 physical-phone check groups passed on Samsung SM-G965U/Android10. The first nested-photo removal tap after editing Site is fixed with keyboardShouldPersistTaps="handled" on the horizontal photo scroller. User-owned settings and all5 original photo files were preserved; temporary external fixtures were removed. Finished signed out. Earlier NOT RUN records describe preparation, not the latest result.

Corrected unsupported camera-off icon to the installed videocam-off-outline glyph, captured the stable pending-photo Set for effect cleanup, completed mock typings/renderer selectors and strengthened native toast assertions. The nested photo scroll now allows the first remove tap after Site editing, confirmed on API29. Details and limits: inspections-review-results.md.
