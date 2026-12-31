# Correction: shared stopwatch history and restartable current run

Status: IMPLEMENTED and independently reviewed; app execution pending rebuild/readiness. Authorized by the user’s clarification in this continuing feature. Implement on feature/offline-tools preserving existing staged/unstaged work. Reuse current theme/UI and saved-session features. No dependency, native config, API, commit/push/PR, legacy-key migration or app/device test execution requested.

## Confirmed model and remaining work

- History: one common stopwatchSessions JSON array of saved records with id and userId; read filters for display; save reads/validates the whole array and upserts BOTH fields before writing the full array. Return only current-user records, never overwrite with the filtered view.
- Current: one currentStopwatch key containing unfinished snapshots, at most one per user. Each contains userId and the existing run ID/title/elapsedMs/segment startedAt/firstStartedAt/stoppedAt fields. Preserve other users’ unfinished entries when changing/resetting one. This keeps the requested single key while avoiding data loss on account switches.
- Write meaningful actions synchronously BEFORE Redux accepts Start/Stop/title/reset changes; never write display ticks. Restore at authenticated store creation before showing the timer. A running startedAt continues across process death using now-startedAt; a stopped run remains stopped. Untimed title-only state can also restore. Reset removes only this owner’s current entry.
- Storage errors preserve prior memory and bytes, expose a Retry that revalidates/reloads current state and blocks unsafe overwrite. No blank-state startup write. Closing/logging out the store blocks old-store writes without deleting either collection.
- Save remains mandatory-title finalized history. Write history before acknowledging/resetting current. If the process dies between saved-history write and current reset, restore must recognize the saved owner/ID and not resume the completed run. Cleanup failure cannot invalidate a successful history save; Retry restores a blank current view while retained history remains.

## Minimum file/function scope

1. types/Stopwatch.ts: reusable StopwatchRun and CurrentStopwatch snapshot contracts; existing saved-session type unchanged.
2. handler/Stopwatch/index.ts: shared-history validation/filter/upsert; current collection validation/read/write/reset, completed-ID guard. Centralize both key names in StaticVariables.
3. stopwatchSlice: existing pure actions retained; add hydration/error/reload contracts, with storageError excluded from persisted run snapshot.
4. NEW services/Store/stopwatch.ts: bootstrap and Redux middleware for synchronous durable progress, reload/recovery and disposed-store guard; existing store factory receives authenticated userId, seeds restored run, composes middleware and closes it on disposal. Provider/InspectionsContext pass owner explicitly. Inspection persistence/queue unchanged.
5. Stopwatch screen: catch progress write errors, disable unsafe edits and offer current Retry; stop-on-save belongs inside failure handling; custom Reset/success dialog identity guards retained. Update copy to explain process restart and current-vs-saved data.
6. Update all store-factory callers and affected active-state tests; dedicated progress persistence tests for running/stopped resume, title state, owner switching, reset, save-before-kill and read/write failure. Saved-history helper tests handled in a bounded matching-model subagent scope.
7. Update current docs/memory/reviewer notes and existing interactive offline-tools guide, replacing stale per-user-key/transient-only explanations and adding restart/resume examples. Retain old test evidence as historical, not current proof.

## Acceptance and verification

Shared saved array retains all owners and same-ID records; current reset retains other unfinished entries. Running kill/reopen includes closed time; stopped timer/title/first start/ID restore exactly; no tick writes. Corrupt values remain unchanged and retry is explicit. Failed mutation does not advance Redux; failed Save stop cannot save different unstopped data. Saved-before-reset crash never resumes completed entry. Final TypeScript/lint/formatting/whitespace and browser-guide checks are separate from NOT RUN Jest/native/phone coverage; previous NetInfo rebuild handoff remains.


Independent review also required focus-time current revalidation for same-store screen recreation after Save but before acknowledgment. Stopwatch now dispatches reloadCurrent on focus and has a dedicated same-store regression. Re-review found no concrete remaining issue in that path. Static/browser evidence and pending app execution are in testing.md.
