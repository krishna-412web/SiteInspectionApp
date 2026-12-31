# Implementation — optional offline tools

Branch: feature/offline-tools. Base: main95fdb2a, including merged Profile PR5. Task:24 December2026. No ticket ID is used in this standalone Android app. Publication now authorized by the latest saved-time popup request; final publication status is in docs/offline-tools-review-results.md.

## Outcome and file ownership

- package.json/package-lock.json: install exact Redux Toolkit2.17.0/react-redux9.3.2/redux-persist6.0.0/NetInfo12.1.5. Existing package versions unchanged; npm recalculated lock peer/dev metadata while adding transitive packages. NetInfo requires an Android rebuild. No Android manifest/manual linking/config or permissions change was needed in source; native build remains unverified.
- types/Inspection.ts: optional waiting/uploaded status, uploadedAt/remoteId/uploadError. Domain handler reuses validation/identity/history rules, exports parse/read-all and pure prepareInspection instead of maintaining a second direct writer.
- services/Store/inspectionsSlice.ts: full collection and runtime state; upsert matches both owner and ID; request ticket prevents stale clear. services/Store/storage.ts: redux-persist wire-format translation at existing raw-array MMKV key, safe parse/snapshot comparison, equal-write skip, remembered write failure, no purge.
- services/Store/index.ts: isolated store/persistor factory, inspection-only whitelist plus transient stopwatch, serial refresh/commit/metadata mutation, flush/error check, paused rollback and safe disposal. Runtime loading/error/network/request/stopwatch/session state is never persisted here.
- services/Store/Provider.tsx: authenticated-store lifecycle and rehydration loading. Existing InspectionsContext becomes an owner-filtered Redux selector/service facade; it does not hold a parallel list. Store Provider is inside existing authenticated InspectionsProvider, not a whole-app singleton; no RootStack change. InspectionsProvider supplies UploadSync as a gated child, avoiding a Provider/UploadSync module cycle.
- AuthContext: same token/profile storage with published non-secret identity plus stable getter; identity invalidates before logout awaits, failed logout publishes a fresh one only while mounted. UploadSync effect responds to identity changes, NetInfo and AppState; cleanup aborts/unsubscribes. Foreground invalidates stale network status before refresh.
- Api.uploadInspection: shared Axios POST summary with AbortSignal, no token/private paths/photo bytes, validated acknowledgment. Existing removed-interceptor user override retained.
- uploadQueue.ts: one eligible request at a time; active app/confirmed internet/current session/current-owner complete submissions only. Revision/session guards at request completion and serialized metadata commit. Attempt/block tracking prevents retry loops; stale failures do not block newer revisions. Manual/reconnect/resume retries. No background service or backup promise.
- ChecklistForm.save: await durable operation, transfer imported paths to pending operation, restore ownership on mounted failure; after unmounted failure delete only demonstrably unreferenced imports and retain them if ownership is unreadable. Existing custom feedback, action-aware rules, history, mode navigation and reference-safe old-photo cleanup retained.
- StaticVariables/navigation types/TabStack and new MoreStack: four centralized tool routes, fourth tab, hide tabs on checklist and More details. New More/OfflineDashboard modules/styles use existing palette and48dp actions; dashboard groups only current owner submissions and routes to existing preview. No photo upload UI added.
- New Stopwatch module/slice/styles: independent timestamp-derived Start/Pause/Resume/Reset, focus/AppState display interval cleanup, transient store lifetime. Same-parent-model inherited subagent implemented this bounded scope and independently reviewed main code.
- Existing tests synchronized to async durable services rather than preserving a competing legacy write implementation. New store/queue/More/dashboard/stopwatch/API/session/photo-lifetime tests prepared. Offline NetInfo mock prevents accidental live uploads. No app test execution yet. Final TypeScript, zero-warning changed-source lint, formatting/whitespace and10 browser-guide groups passed; see testing.md.
- docs/memory.md/reviewer-guidelines.md: dated task status and current overrides. docs/offline-tools-learning-guide.html: separate standalone interactive guide with28 runtime/package file lessons in diff order, live failure/user/revision lab, save stepper, timer, searchable actual code/diffs and viva questions; excludes test-code teaching. Original learning guides retained as dated references.

## Review and limitations

Independent review found stale failure blocking a newer edit, missing worker restart on failed logout, late failure restoring an unmounted identity and unsafe failed-unmounted import deletion. These were fixed and regression scenarios added. Saved history timestamps and first submittedAt remain; uploads only modify metadata. Old incomplete structurally valid submissions remain repairable but are not uploaded.

DummyJSON is a simulated summary endpoint, not persistent backup; files stay local. Process death after HTTP success before local acknowledgment can cause a repeat practice POST; no server idempotency support exists. Stopwatch uses Date.now and may reflect device clock adjustment. Persistent shared-array corruption affects all owners; writes stop and data is preserved. Native source execution and UI acceptance require a rebuild/phone follow-up. See testing.md for evidence and pending work.


## Latest correction: upload row tags and saved timing history

- components/InspectionRow index/style: both existing consumers gain separate Waiting to upload/Uploaded status, wrapping theme badges and accessible upload labels. Original local status, safety/time and photo fallback remain. Home/InspectionList source is reused without modification.
- modules/Stopwatch slice: active ID/title/firstStartedAt/stoppedAt added, first start/ID preserved on Resume, pause gaps excluded, setTitle action retains title across navigation; Reset clears active state. Root store still persists inspections only.
- NEW types/Stopwatch.ts and handler/Stopwatch/index.ts: strict saved-session contract and owner-key MMKV history. sessionKey validates owner, isSession validates records, readStopwatchSessions checks JSON/identity/unique IDs and preserves bad bytes, saveStopwatchSession trims title and upserts the full owner history synchronously before returning the written list. No inspection or another owner key is written.
- StaticVariables: STORAGE_KEY_STOPWATCH_SESSIONS prefix. No new dependency, API or native setup for this correction.
- Stopwatch screen/style: one keyboard-aware FlatList with timer/title/time header, mandatory title-to-save validation before stopping, save-running capture, reset confirmation and guarded custom success modal. Only successful acknowledgment resets active state; failed saves retain run/title. Focus reloads own saved history; cards expand to reveal timing and ID. Saved histories survive logout/process restart while active unsaved runs remain transient.
- Tests: new focused InspectionRow/StopwatchStorage coverage, extended active-slice/UI scenarios and updated store reset expectation. No Jest/native execution in this preparation continuation.
- Learning guide:28 source/package lessons now include shared tags and the separate synchronous stopwatch persistence path. Timer lab supports required title, first start/stop/ID, save acknowledgment, reset confirmation and owner-specific retained history simulation. Guide simulation is separate from app acceptance.


Follow-up verification: full TypeScript, zero-warning13-file lint, formatting/whitespace and11 learning-guide browser groups passed. Independent dialog/reset findings were fixed and re-reviewed. App tests are prepared and NOT RUN; see testing.md. Prior staged work remains unchanged.


## Latest storage clarification: common history plus resumable current work

- Saved history now lives in one stopwatchSessions array with owner+ID upsert and current-user filtering. Current progress lives in one currentStopwatch array, one snapshot per owner. Common array validation/duplicate checks preserve corrupt bytes. No prior owner-key format is migrated or read as fallback.
- types/Stopwatch.ts adds StopwatchRun/CurrentStopwatch contracts. handler/Stopwatch adds current snapshot parse/read/write/clear and a saved owner/ID guard so a completed run cannot resume after Save-before-reset process death. Reset retains other owners’ current entries. Handler writes whitelist fields and exclude runtime errors.
- New services/Store/stopwatch.ts owns current bootstrap and middleware. It computes a candidate with the pure reducer, writes changed progress synchronously, then permits the action. Read/write failure leaves accepted fields and exposes storageError/reloadCurrent. Closing stops old-session writes. No ticks or connectivity changes persist current progress.
- Stopwatch slice adds hydration/error/reload contracts, retaining pure reducers. Store factory takes explicit userId and restores current state before children mount; Provider/InspectionsContext pass the authenticated ID. Existing factory test/helper callers updated. Inspection redux-persist behavior and upload coordinator are retained.
- Stopwatch UI catches progress mutation errors, shows current Retry, blocks unsafe edits, and attempts durable Stop inside Save failure handling. A reset cleanup failure keeps completed history safe; reloading ignores its completed current ID. Running process-death resumes with closed time; stopped/title-only state restores unchanged.
- Shared storage tests updated, new StopwatchPersistence suite and UI/restart scenarios prepared. Existing transient-only expectations now reflect resume behavior. Tests not executed in this preparation request.
- Guide now has29 runtime/package lessons, a two-key data viewer, meaningful-action persistence explanation and Kill/reopen timer simulation. Saved/current arrays filter by userId; no user-specific key names remain as the current design.


Current correction review: same-store screen recreation now revalidates current state on focus using the completed owner/ID guard, retaining saved history without allowing Resume to overwrite it. Prepared regression covers remounting the existing store as well as full store recreation. Final TypeScript, zero-warning scoped lint, formatting/whitespace and12 guide-browser groups passed. No Jest/native/phone execution.

## Final duration/popup follow-up

New handler/Duration converts controlled strings to optional seconds, rejecting invalid local input before any persistence. Inspection type/runtime guards/prepareInspection preserve optional timeTakenSeconds, with old records still valid. API summary includes it only when present. ChecklistForm restores/copies/clears duration, includes it in dirty guards and read-only preview, and still validates all required answers for Submit/edit and any one for draft. Queued save feedback uses the blue information icon; current saved acknowledgment is re-read after awaited work. Notification callbacks capture the shown dialog identity.

New components/StopwatchPicker separates saved-history selection from alert confirmations. One FlashList has stable owner/id keys, up to three row heights with scroll, measured header/footer bounds, font scaling and safe areas. Parent chooseStopwatch reads current-owner sessions newest first, closePicker checks identity, selectStopwatch rechecks storage and copies valid whole seconds; errors/stale callbacks leave the editor unchanged. No new dependency/schema/API change for the picker. History/current stopwatch records are never changed by copying. Empty/error states provide Retry/Cancel.

Review found one affected asynchronous refresh issue: Context dropped the store refresh promise and the list cleared refreshing immediately. Returning/awaiting that promise preserves focus reloads and correctly completes pull-to-refresh. Regression coverage includes a deferred read. No unrelated screens refactored.

The separate interactive guide now includes these files/functions in Git diff path order, code snapshots, the optional-duration lab and a three-row scroll/copy/cancel demonstration. Unit/static/browser results and physical-device limitations are recorded separately in the current review report.

## Android SDK build fix —30 December2026

The shared compileSdkVersion is already37. Image-picker8.3.0 hardcodes35, which fails the fbjni0.8.1 minimum compile SDK36 check. android/build.gradle now registers a finalizeDsl override for :react-native-image-picker before the React root plugin runs, using the existing shared compileSdkVersion. This survives dependency reinstalls without editing node_modules. Existing target/min SDKs, dependency versions and Kotlin compatibility settings are retained.

Verification: Windows gradlew.bat :react-native-image-picker:checkReleaseAarMetadata --console=plain and gradlew.bat app:assembleRelease --console=plain both passed. The generated APK is android/app/build/outputs/apk/release/app-release.apk. Existing AGP/Kotlin deprecation warnings remain. No installation or device/UI verification was performed for this build fix.
