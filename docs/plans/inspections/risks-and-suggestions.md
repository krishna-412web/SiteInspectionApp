# Risks and resolved decisions

- Saved photo deletion conflicts with cancelled edits: defer saved-file deletion until committed save, delete only unsaved copies immediately. This follows reviewer preservation rules; original gallery files are never deleted.
- Android check(CAMERA) cannot identify BLOCKED alone: request on DENIED; handle returned blocked/denied with explanation/settings. Native permission behavior and multi-select on the Android10 phone require later native testing.
- Broken JSON, wrong user IDs, duplicate IDs or malformed records must not become an empty writable collection. Show retry and preserve bytes.
- Late picker results/unmount must clean newly copied files without setting state or writing inspections; navigation guarded while operations are running.
- File cleanup after successful MMKV write can fail: saved state remains authoritative and user receives cleanup warning. Never delete any path still referenced by another saved record.
- No existing production schema/migration. No data wipe, app uninstall or file scan on logout.
- Android rebuild is user-owned. New native libraries/permissions cannot be verified by a JavaScript refresh. Tests are prepared only, not passed.
