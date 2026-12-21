# Profile risks and scope

- Existing staged .gitignore belongs to the user; leave its bytes/index untouched. Login staged password reset is part of the working baseline; retain and cover it, do not silently stage or replace it.
- Remote images can fail offline. Use initials immediately for empty URL and after onError for a failed URI; a new URI may load again. No new avatar editing/cache feature.
- Confirmation needs a synchronous guard, not only state: repeated/stale button callbacks or Android Back must not run signOut twice or after Cancel/unmount. Retain busy/mounted handling during native awaits.
- Token/profile writes are separate. On profile-clear failure the token may already be gone; report error rather than claiming successful logout, allow retry. Do not broaden this task into a transaction redesign.
- Shared inspection storage and removed interceptor remain explicit earlier user overrides, not reviewer approval. Retain owner+ID saves, owner-filtered reads and managed-photo boundaries unchanged.
- Sample version1.0.0 is not installed metadata. Display package.json version0.0.1 with the existing JSON-import support. Provider stays visible on Profile, while only Login’s practice footer is removed.
- Latest reviewer app tests are prepared, not newly run. Native image/network/font/keyboard/system-dialog behavior requires later physical-phone verification; source inspection and browser artifact checks are not that evidence.

No unresolved task-critical decisions remain; user supplied mockup, dialog wording/buttons, retained-data rule and artifact scope.
