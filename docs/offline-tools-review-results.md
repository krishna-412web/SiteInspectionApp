# Offline tools — code review and verification

Project: SiteInspectionApp. Branch feature/offline-tools; verified main base95fdb2a (Profile PR5). Scope: the whole pending optional-tools feature plus saved sessions/resumable current stopwatch, upload row tags, queued feedback, optional time taken and dedicated FlashList selection. Latest user authorizes co-authored commit, push and PR against main after review. No merge.

## Review and implementation

Read app AGENTS, memory, reviewer/day22 and existing feature plans before editing. Rules retained: shared theme/48dp controls, one four-mode form, partial drafts, all required answers on Submit/edit, owner-isolated display/upsert, full shared-array persistence, private photo files, Keychain-only token, common profile and session-only logout. User overrides for common inspection/stopwatch arrays and removed Axios interceptor remain explicit in reviewer-guidelines. No server added. The More tab is the user-authorized optional extension.

Dedicated StopwatchPicker replaces the alert-action list with one virtualized FlashList. It shows up to three sessions at normal size, scrolls more, scales row heights with font scale and caps available height using measured header/footer and safe-area insets. Empty/read-error states offer Retry/Cancel. Selection returns an ID; ChecklistForm re-reads current-owner saved storage, copies whole seconds and guards popup identity/mounted/busy/preview state. It never edits saved/current timers. Blank time stays valid; malformed provided time blocks every save; duration alone cannot save an empty draft.

Independent review identified and fixed the async pull-refresh indicator: Context now returns the store read promise and InspectionList awaits it. Other focus reload callers keep their behavior. Full feature review includes upload session/revision/owner guards, durable save rollback, corrupt-byte preservation, photo ownership and timer restore/upsert. No new package/native change for this picker; the underlying optional-tools feature already introduced NetInfo/RTK/react-redux/redux-persist.

## Executed checks

Current run: /home/bisdev/.codex/test-runs/react-native/SiteInspectionApp/20261224-185206-saved-time-picker

|Check|Status|Evidence/limits|
|---|---|---|
|Full Jest regression|PASS|346 tests/26 suites; --runInBand --detectOpenHandles, exit0. Final format-only component revision also passed11 focused cases.|
|TypeScript|PASS|Full noEmit; installed Node24.12.0.|
|ESLint|PASS|Full project zero-warning gate plus final changed-test/component checks.|
|Formatting/whitespace|PASS|57 changed code/config files, Prettier with existing CRLF/LF preserved; Git whitespace checks.|
|Interactive guide browser|PASS|14 assertion groups,35 source/package file lessons, mobile375px screenshot inspected; browser teaching artifact only.|
|Current physical Android follow-up|BLOCKED|adb devices -l returns no connected device; no app/device setting changed in this run.|

Earlier duration run automated323 tests/25 suites passed on its recorded source. Its native work was interrupted: queue-info Submit UI observed, but subsequent raw-MMKV assertion did not match. Independent review found that reader heuristically picked JSON bytes rather than reading the active value through MMKV, so it is not reliable proof of data loss or success. Reopen/re-read through the app after reconnect before deciding. No native overall pass. Previous phone network restoration was blocked by disconnect; user was notified to check Wi-Fi/mobile data. Labelled QA-DUR-2412-manual inspection and own gallery fixture may remain; no original inspection intentionally changed. These unresolved native/cleanup limits must be visible in the PR.

## Publication

Code review and executable checks passed. Publication is authorized on the current feature branch with the established Codex co-author trailer and a PR against main; final commit/PR identity is recorded in Git/GitHub. Existing user staging was preserved during development. Only authorized feature source/tests/docs are included; private evidence and device data stay outside Git. Physical-phone verification remains BLOCKED, and the PR must state that limitation.

## Test reconciliation and corrections

Retained all25 existing suites, updated ChecklistForm and InspectionNavigation coverage, added StopwatchPicker; removed0. Final26 suites have346 cases. The initial completed run had6 test-setup failures from an ambiguous ScrollView lookup (the mocked list also contains one); the corrected header selector retains all viewport assertions. Final full run passed, followed by11 component cases after a formatter-only change. Linux p9 filesystem stalls caused a switch to installed Windows Node24.12.0; no dependency install, forceExit, timeout increase or warning suppression. Expected fault-injection storage errors remain in logs. Formatting preserves this working tree’s existing line endings. Browser simulation had a border-box height correction before its final14-group pass. Full case evidence and source fingerprints are outside Git at the current run path above.
