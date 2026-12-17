# Risks and resolved decisions

- Saved photo deletion conflicts with cancelled edits: defer saved-file deletion until committed save, delete only unsaved copies immediately. This follows reviewer preservation rules; original gallery files are never deleted.
- Android check(CAMERA) cannot identify BLOCKED alone: request on DENIED; handle returned blocked/denied with explanation/settings. Native permission behavior and multi-select on the Android10 phone require later native testing.
- Broken JSON, wrong user IDs, duplicate IDs or malformed records must not become an empty writable collection. Show retry and preserve bytes.
- Late picker results/unmount must clean newly copied files without setting state or writing inspections; navigation guarded while operations are running.
- File cleanup after successful MMKV write can fail: saved state remains authoritative and user receives cleanup warning. Never delete any path still referenced by another saved record.
- No existing production schema/migration. No data wipe, app uninstall or file scan on logout.
- Android rebuild is user-owned. New native libraries/permissions cannot be verified by a JavaScript refresh. Tests are prepared only, not passed.

## Home list/focus follow-up

- Avoid nesting a vertical FlatList in a vertical ScrollView. Home uses one FlatList with a header, preserving the full-screen scroll/layout and four-row limit.
- Focus/blur listeners already exist inside useFocusEffect; duplicating them could read twice. Keep its memoized callback and test real tab transitions. No async operation needs cancellation on blur for the current synchronous MMKV refresh.
- A read error must not display stale rows or the normal empty prompt. Supply no row data and no empty prompt in the error state; keep Retry in the header.
- Keep existing staged shared-array changes and user-selected branch. No build/device/test execution is part of this preparation.

## Request-interceptor removal follow-up

- Reviewer m6 originally requires a shared token-adding Axios setup. User now explicitly requests removing automatic injection; record the exception without claiming reviewer approval.
- Protected API calls added later need an explicit authentication choice. Do not claim auth/me succeeds anonymously from an Axios adapter mock. Current runtime uses only login.
- DummyJSON returns auth cookies as well as JSON tokens; native cookie handling is independent of the removed bearer interceptor. Cookie options/session-cookie cleanup are outside this requested change. Avoid claiming that every future request is guaranteed token-free.
- Login response validation, Keychain token/profile persistence, local inspection isolation and logout cleanup remain existing contracts. No native/device/test execution or extra API feature is requested here.
