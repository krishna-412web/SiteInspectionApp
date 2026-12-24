# Risks, facts and mitigations

- redux-persist flush may handle storage rejection internally: adapter must retain the write failure and coordinator must check it before claiming durable save. Rollback/pause on failure, revalidate/resume on Retry.
- Rehydrating an empty default over corrupt bytes loses everyone’s data: prevalidate and do not start persistence on invalid input; adapter refuses stale/corrupt writes and preserves bytes. Never purge on logout.
- Async saves change imported-photo cleanup ownership: transfer pending paths to the operation; on failed unmounted save delete only unsaved imported copies; on success retain them. Keep previous saved photos until committed reference-safe cleanup.
- Session, owner, ID and revision are separate guards. Invalidate session synchronously before logout’s first await; a stale response cannot mark a later login or edited revision uploaded. Redux writes serialize; HTTP is one-at-a-time.
- DummyJSON acknowledgment is simulated, can reuse remote IDs and is not backup. Own ID remains primary; private photo paths/bytes are not sent. If process death occurs after HTTP acknowledgment before local persistence, retry may duplicate a simulated post; no server idempotency guarantee is invented.
- An old schema-valid incomplete submission is readable but not upload-eligible until answers are repaired. No native/background upload service or photo-server feature is added.
- SafeTapp source is not present in the bounded local project set. Follow the requested documented library pattern in this app’s established folders; do not claim exact copied SafeTapp code.
- NetInfo is a native addition: the existing installed app needs rebuilding before native acceptance. Unknown reachability displays Checking; only confirmed internet allows sending. Do not restore the removed Axios interceptor.
- Stopwatch is session-local, survives screen/tab/background navigation using timestamps, and resets on logout/process restart. No optional duration field, laps or audio is added.
- No outstanding task-critical preferences require clarification: user delegated design. Tests will be created, with app/native execution deferred to rebuild/readiness; browser artifact checks are separate.


## Named stopwatch-session follow-up

Saved snapshots are now explicitly in scope; the earlier transient-only statement applies to the unsaved current run. Store saved history in owner keys and never purge on logout. A stale/double Save shares one stable run ID; custom modal/ref guards prevent duplicate UI actions. Validate title before stopping; native write failure retains the captured stopped run/title. Bad history must remain unreadable rather than be replaced with []. Return the written list instead of a fallible reread after a successful write. First-start/last-stop span includes pauses while elapsedMs excludes them. Device clock adjustment remains a simple-stopwatch limitation. No timer network request or inspection association is introduced.


## Common-current clarification

Two independent MMKV keys cannot be assumed transactional. Saved history is written first; current cleanup follows acknowledgment. Restore checks a matching saved owner/ID and ignores that completed snapshot even if cleanup did not happen. On failed current write, reject the timer action rather than letting memory outrun storage. Preserve malformed values and offer explicit reload; never persist a blank default during bootstrap. Closing an old store blocks its delayed timer actions. Running timestamps intentionally count killed-app time; no background service or per-tick storage writes are needed. Shared-array corruption can block other owners’ reads, as with the chosen shared-inspection model. No legacy-key migration is requested for the fresh feature.
