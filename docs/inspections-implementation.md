# Inspection list and checklist workflow

Execution continuation:153/153 Jest tests in15 suites, TypeScript, zero-warning ESLint, formatting/whitespace and10 physical-phone groups passed. Nine learning-guide browser groups passed separately. See [profile-review-results.md](profile-review-results.md). Earlier NOT RUN statements below describe preparation. User now authorizes commit with Codex co-author, push and PR against main; no merge.

## Current Profile and Login follow-up —verified

Base main f53fc1e; branch feature/profile. Latest Profile requirements were compared with docs/mockups/06-profile.png and existing Context/session/storage source. The existing logout owner already deletes only token/profile and switches the conditional tree; reuse it without new storage/navigation logic.

| Changed runtime file | Change / purpose |
| --- | --- |
| src/modules/Login/index.tsx | Username placeholder, remove practice-user footer, arrows in touched component/submit; preserve the user’s staged HTTP400 password clear |
| src/modules/Login/style.ts | Remove footer-only practice style after its JSX removal |
| src/modules/Profile/index.tsx | Context name/email, remote image with per-URI failure fallback to initials, real package version/provider, shared custom confirmation, synchronous confirmation consumption and existing async logout lifecycle |
| src/modules/Profile/style.ts | Themed circular identity row, wrapping details, APP/version/provider card/divider, outlined logout icon/action |

No AuthContext/Keychain/Storage/inspection/photo/provider/navigation runtime edits. The flow stays clearToken -> clearUser -> setUser(null) -> RootStack Login; another user’s mounted inspections owner is fresh and reads only its ID. Cancel/Back does not call signOut. Confirm closes the dialog before native work, locks duplicate callbacks and reports failure for a new confirmed retry. Managed photo/inspection records survive. App info uses existing metadata0.0.1 rather than mockup1.0.0; no package version/config change.

Current full regression passed153 tests/15 suites, types/lint/format,10 phone groups and9 separate guide-browser groups. No native build was performed; see profile-review-results.md for evidence and coverage limits. The updated learning guide explains the changed non-test files in order, with exact source/diff and interactive Context/session/owner flow. Existing staged .gitignore is untouched. Plan/research/risks: plans/profile. User authorized co-authored commit/push and PR against main after the passing checks.

## Current reviewer improvements —21 December, verification deferred

Current branch feature/inspection-workflow, source based on f0c56c7. User asked plan/dev/review/test creation/artifact and confirmed partial drafts plus replacing both native dialogs/toasts. Current source has these changes; automated/static/native execution is NOT RUN and the earlier pass below is historical.

| File | Change and reason |
| --- | --- |
| handler/Inspection/index.ts | Existing validateInspection accepts optional action (default submit): draft rejects only all-empty/whitespace content; submit/edit require all3 fields. persistInspection uses the same validation before writes. Arrow functions preserve exported names. Structural reads/status/owner/timestamp/full-array rules remain, so older incomplete records can be repaired. |
| components/NotificationModal/index.tsx, style.ts (new) | One themed, scrollable custom modal for camera explanation, leave/remove confirmations, busy feedback, save success and cleanup warning. Reuses original modal palette/shape and48dp actions; Android Back delegates to caller. No global provider/package. |
| modules/ChecklistForm/index.tsx, style.ts | Action-aware UI validation, recomputation of already-shown errors, state+ref notification guard, native Alert/Toast removal, acknowledgement before existing navigation. Saved-data/photo lifecycle remains. Camera dialog styles moved into shared component. Changed functions use arrows. |
| modules/InspectionList/index.tsx, style.ts | Arrow handlers; remove outer bottom padding while preserving top/horizontal padding and scroll clearance behind floating New inspection. SafeArea edges/focus/FlashList behavior remain. |
| Existing Inspection/ChecklistForm/InspectionList/InspectionNavigation suites; new NotificationModal suite | Prepared cases match changed rules and real modal actions instead of Alert/Toast spies; integration waits for OK before route checks. No test execution claimed. |

The form shows validation inline, then the persistence handler checks again before MMKV can be changed. Form-level draft errors clear after any meaningful answer/photo; required errors clear only when that field is fixed. No-only drafts/valid No submissions are accepted. Invalid edit after removing the last photo cannot delete the saved file or replace its record.

Successful writes update the baseline and transfer photo ownership before showing feedback. A ref keeps saves locked until acknowledgement and prevents late Back or repeated taps replacing/consuming a dialog twice. OK or success-modal Android Back completes the saved list/preview/original Back action. Cancel/Back on a confirmation just dismisses it. Cleanup warnings say the inspection was saved rather than reporting a false save failure.

Source review covered shared-handler callers, old incomplete records, arrows before use, notification cancellation/unmount, late async photos, same IDs/owners/timestamps, saved-file reference checks, duplicate operations and safe-area ownership. No API/session/storage-format/native/config/dependency migration change, device action, build, commit or push. The list gap fix is source-derived; confirm actual bounds on the physical phone in the next test pass. Updated guide explains SafeArea edges, usePreventRemove and previous toast versus new modal flow.


## Previous executed follow-up verification —f0c56c7

115/115 Jest tests in 13 suites, TypeScript, ESLint with zero warnings/errors, formatting and 14 physical-phone check groups passed for the current shared-array/Home/API follow-ups. Full current results, corrections and coverage limits: [inspection-followup-review-results.md](inspection-followup-review-results.md). Earlier NOT RUN statements describe preparation; previous94/25 results describe the parent revision.

The only execution correction was Home ListEmptyComponent null→undefined to match the installed type. The prepared Home assertion and current guide source were synchronized. The shared storage and interceptor changes passed without further runtime changes.


## Current API follow-up — automatic bearer interceptor removed

User explicitly requested removal on feature/inspection-workflow after official DummyJSON docs/source review. In services/Api/index.ts, removed the getToken import and request-interceptor callback only. The shared Axios base URL/10-second timeout, login request/response whitelist and error classifiers remain. Keychain session/token handlers are unchanged. This is a user-requested exception to the original reviewer m6 requirement for automatic token injection.

App runtime currently calls only POST /auth/login. Login returns accessToken, which still goes to Keychain; it does not need an existing bearer token. Public DummyJSON resources do not require bearer authentication; protected auth/me/auth/RESOURCE calls need authentication if added later. Caller-supplied headers still pass through Axios. No protected request or new auth feature was added.

DummyJSON may also set authentication cookies. Installed React Native XHR defaults credentials on; Axios only overrides that when configured. Removing this interceptor stops application-added Authorization injection, not platform cookie handling. No cookie configuration/cleanup change is included, and no device cookie contents or live endpoint behavior were tested. Sources: [DummyJSON auth](https://dummyjson.com/docs/auth), [authorized resources](https://dummyjson.com/docs), [public products](https://dummyjson.com/docs/products).

Api.test.ts retains login/validation/error assertions and now prepares checks that a saved Keychain token is not automatically read/injected on public or protected request URLs, and explicitly supplied Authorization passes through. These use an Axios adapter mock to inspect request shape; they do not prove protected APIs work without auth. Tests/type/lint/build/device checks remain NOT RUN pending the user's rebuild/readiness.


## Current Home follow-up — FlatList and focus refresh

The user requested FlatList on Home and current data on screen focus, on the same feature/inspection-workflow branch. Home now uses one React Native FlatList: greeting/counts/actions/Recent form ListHeaderComponent; recent records use renderItem and stable inspection IDs; ListEmptyComponent holds the normal empty prompt. Data stays limited to the four newest updatedAt values without mutating context's array. Error mode supplies no rows and no normal empty prompt, while the header keeps the error/Retry action. Existing styles, row component and draft/preview/new/see-all routes are reused.

Home and InspectionList already use useFocusEffect with a memoized callback calling the synchronous shared refresh. Installed navigation source handles focus, blur and listener cleanup on unmount. Reuse that lifecycle: read current-user MMKV data on each focus, including returning from another tab/form; do not add a duplicate listener, read on blur or a no-op cleanup. No InspectionList/context/API runtime change is needed for this follow-up.

The later user API follow-up above removes automatic token injection. Home/InspectionList refresh remains local MMKV work; it does not call Axios. No response interceptor, token refresh or auth/me startup request is added.

Prepared Home.test.tsx covers the four-row order/limit, stable keys, header/routes, empty and error/Retry. InspectionNavigation.test.tsx adds actual-navigation focus/blur/refocus cases, hidden-screen MMKV changes, owner filtering and recovery from repaired storage. App tests, types/lint and phone verification remain NOT RUN pending the user's rebuild/readiness. Source review and formatting are preparation only. Previous staged shared-storage changes are retained; nothing was committed or pushed.


## Current revision — one shared inspection array

Source change on `feature/inspection-workflow`, parent `4aca7a0`. The user's latest instruction replaces per-user inspection keys with one `StaticVariables.STORAGE_KEY_INSPECTIONS` (`inspections`) JSON array. This is an explicit exception to the original reviewer separate-key rule. The original workflow description/results below describe the parent revision where they differ.

Only `src/handler/Inspection/index.ts` needs runtime changes. `isInspection` checks each record's positive safe-integer owner and shape independently of the selected owner. New private `readSavedInspections` reads/parses the shared array, rejects malformed records and duplicate `(userId,id)` identities, and never writes on a read failure. `readInspections(userId)` retains its public signature but filters that validated array by owner before returning it. `persistInspection` verifies incoming ownership, rereads the full array, matches both owner and inspection ID with `findIndex`, then uses `push` for a new record or `splice(index, 1, saved)` for replacement. The complete array is serialized back; other-owner/sibling records are retained.

The array being spliced is freshly parsed from MMKV, not shared React state. Existing input objects/photos are not mutated. A same inspection ID may exist under another owner without being overwritten; duplicate IDs within one owner are rejected. Invalid data anywhere in the shared collection blocks all reads/saves and stays intact for Retry. Existing same-ID status transitions, monotonic updatedAt, original createdAt/first submittedAt and Submit-only required answers remain.

Current consumers are reused without changes: context/getInspection still receive current-user records; Home/list grouping is unchanged; the form's photo-reference cleanup still reads only its user's records. Common profile/Keychain handlers and API authentication are unchanged. Files remain in per-user app directories. Logout preserves the shared array and all saved files.

Six existing suites now use shared-array fixtures, with new regression coverage for owner filtering, whole-array preservation, matching both IDs, malformed/duplicate collections, failed writes, two-user restore/logout, context isolation and real form/navigation integrations. Tests, type/lint checks, builds and phone verification are NOT RUN for this revision. Prior results below apply only to `4aca7a0`.

The user will uninstall/rebuild manually. No migration, per-user-key fallback/cleanup, package/lockfile/native/UI/API/route/type change is included. Plan and source review: [shared storage plan](plans/shared-inspection-storage/plan.md), [research](plans/shared-inspection-storage/research.md), [risks](plans/shared-inspection-storage/risks-and-suggestions.md). Learning guide: local `docs/inspections-learning-guide.html`. No new commit/push/PR was requested.

## Original inspection workflow — parent revision 4aca7a0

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
