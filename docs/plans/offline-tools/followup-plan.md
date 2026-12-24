# Follow-up: upload tags and named stopwatch sessions

Superseded storage/current-state details: the user’s latest [shared saved/current correction](current-stopwatch-plan.md) uses two common arrays and restores unfinished progress after process death. The UI/title/tag requirements below remain.

Status: IMPLEMENTED and independently reviewed; app execution pending rebuild. Authorized by the user’s correction request and delegated interactive design. Implement within feature/offline-tools, preserving already staged work. Source preparation and static checks; native/Jest execution remains pending rebuild. This extends the approved ongoing optional-tools feature; no commit/push/PR requested.

## Existing behavior and remaining work

Shared InspectionRow already serves Recent and InspectionList but shows local status only. Add separate upload tag for submitted records: Waiting to upload for waiting/legacy missing metadata, Uploaded after acknowledgment, nothing for drafts. Preserve safety/time/local status and photo fallback. Use wrapping theme pills and accessible row labels.

Active stopwatch is currently transient Redux elapsedMs/startedAt. Extend with stable current-run ID, first start, latest stop and editable title. Preserve timestamp arithmetic and display focus/AppState cleanup. Add Stop/Resume; Save session requires nonblank title and a started run, captures/stops the running segment, writes a durable snapshot, then acknowledges through the existing custom NotificationModal. On success acknowledge/reset active timer; failure retains stopped run/title for retry. Reset confirms before clearing unsaved work. No title is required merely to start timing.

Saved history lives at centralized stopwatchSessions.<userId> MMKV keys. Type includes id/userId/title/elapsedMs/startedAt/stoppedAt/savedAt. This data stays after logout and reappears for that owner. Corrupt history must show Retry without overwriting; wrong-owner/duplicate IDs rejected. Stable active ID plus owner-key upsert prevents duplicate saves. Saved sessions are independent from inspections/uploads; no photos/network/package/native change. Unsaved active state remains transient and is lost on logout/process restart; saved history persists.

Use one FlatList with keyboard-aware timer/title header and expandable saved-session rows sorted newest saved first. Details show ID, duration, first start, stop and saved date. Reuse theme/48dp actions/custom notifications. A pause gap is excluded from elapsed duration even though the first-start/last-stop wall-clock span includes it. Keep title in transient Redux so navigation retains an unsaved title as well as elapsed time.

## Minimum change map

- Shared InspectionRow index/style plus focused row tests: tag rendering/accessibility. Existing screens reuse it unchanged. Bounded inherited-model subagent handles only these files.
- Stopwatch slice: active ID/title/firstStartedAt/stoppedAt, title action, start/pause/reset semantics; reuse existing elapsed/format helpers.
- NEW src/types/Stopwatch.ts and src/handler/Stopwatch/index.ts: saved-record contract and synchronous MMKV boundary; validate owner/shape/unique IDs/title/times, preserve bad bytes, owner-key read/full-list upsert, return written list only after set succeeds. No parallel Redux persisted collection for a screen-local history.
- StaticVariables: saved stopwatch key prefix.
- Stopwatch index/style: FlatList history/focus reload, typed title/errors/start-stop display, stop+save, reset/success custom modal with stale-callback guard, retry/error/empty/expanded states.
- Stopwatch slice/UI tests, NEW saved-session handler tests; extend the existing store transient-reset expectation for the expanded active shape. Prepare failure/owner isolation/same-ID save/reopen/missing title tests.
- Existing offline-tools plan/research/implementation/testing and memory/reviewer docs: dated correction. Existing separate offline-tools-learning-guide.html: refresh file/function diffs and replace timer lab with titled save/history simulation. Other learning guides untouched.

## Risks and checks

Storage.set must finish before success/reset; read failure cannot become writable empty history. UI must not hide a successful write behind an avoidable reread: handler returns the exact updated list. Same-run repeated/stale saves cannot duplicate history; modal/busy refs guard duplicate actions and unmount. Save while running stops at the capture time; validation happens before stopping so a missing title keeps timing. History is owner-scoped even if two users have the same run ID. Timestamp tests cover zero start time, first-start preservation across Resume, pause gaps, title reset, start/stop display and history persistence. No app/device test pass is inferred from earlier evidence.


Independent review found a stale Reset callback could consume a later success notification, and Reset could not clear a title before Start. Dialog callbacks now carry their notification identity and compare it with the current ref; Reset includes title-only work. Regression scenarios are prepared. App execution remains pending; static/browser results are recorded in testing.md.
