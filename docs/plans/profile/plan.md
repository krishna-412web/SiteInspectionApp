# Profile, confirmed logout and Login presentation

Status: APPROVED for plan, development, source review, test creation and interactive learning-guide update by the current explicit user request. Android-only SiteInspectionApp, canonical /mnt/e/Android/Projects/SiteInspectionApp. Revision 1, 21 December 2026. No separate approval is needed for the supplied mockup/behavior; no new product choices are introduced. Base main f53fc1e; new feature/profile branch. Preserve existing staged .gitignore and Login invalid-credential password clearing. No commit/push/PR, build, device action or app test execution requested. Prior manual rebuild/testing boundary remains.

Execution continuation approved by the user after development: run checks and physical-phone tests, then commit with Codex co-author, push and create PR against main if green. Final result:153 tests/15 suites, type/lint/format,10 phone groups and9 browser groups PASS. [Executed report](../../profile-review-results.md). This supersedes the original create-only/testing boundary above; no merge authorized.

## Existing behavior versus remaining work

| Requirement | Verified current source | Remaining action |
| --- | --- | --- |
| Profile identity from AuthContext | Name/email exist | Add circular remote image; initials on missing/failed image; preserve wrap/layout |
| App information | Missing | Version from existing package.json metadata (0.0.1), provider dummyjson.com; task permits typed version but actual metadata avoids a stale mockup value |
| Logout confirmation | Profile calls signOut immediately | Reuse NotificationModal camera style, Cancel/Android Back keep session, danger Log out starts once |
| Session-only logout and auth-tree switch | AuthContext clears token/common profile, then user null; RootStack switches | Reuse unchanged owners; add confirmation-aware integration coverage |
| User isolation and retained photos | Shared array owner-filtered; provider keyed by user ID; logout never clears collection/files | Test first-user UI-created draft, confirmation/cancel, second-user empty list, first-user return; verify shared bytes and no file deletions |
| Login cleanup | Practice-user footer and emilys placeholder remain | Remove footer and its unused style; placeholder Username; preserve staged HTTP400 password clearing |
| Teaching artifact | Existing inspection guide has earlier snapshots/lessons | Add newest Profile/Login lesson, changed non-test files in Git order/functions in source order; interactive user/session flow, image fallback, cancel/failure/retry and code explanations |

## Minimum write sites and reuse

1. src/modules/Profile/index.tsx: arrow component/handlers; use existing AuthContext, theme, NotificationModal and Profile busy/mounted lifecycle. Local dialog state plus synchronous confirmation ref prevents duplicate/stale actions. Avatar failed-image URI follows existing InspectionRow pattern. Import package version using installed resolveJsonModule support. Do not add editable avatar/picker or shared session helper.
2. src/modules/Profile/style.ts: themed identity row/avatar, name/email wrapping, APP card and info rows/divider, logout icon/48dp action. Existing theme tokens suffice; no new palette.
3. src/modules/Login/index.tsx/style.ts: remove only practice text/style, change username placeholder, arrow syntax in touched component/submit. Keep user password-clearing behavior and all auth/loading/error logic.
4. NEW __tests__/Profile.test.tsx: actual shared Modal actions with mocked AuthContext; identity/version/provider, image failure/missing/change, initials, Cancel/Back, duplicate and stale confirmation, pending/error/retry/unmount, 48dp and safe edges.
5. __tests__/App.test.tsx: existing auth-tree test now confirms logout; add real-navigation/current storage isolation flow across two mocked login identities and preserved photo paths. __tests__/Login.test.tsx: placeholder/no practice footer and staged password clearing checks. __tests__/AuthContext.test.tsx: MMKV profile-remove failure/retry preserves records and does not falsely publish logout. Existing session token/inspection tests retained.
6. docs/reviewer-guidelines.md, docs/memory.md, docs/inspections-implementation.md and docs/inspections-testing.md: current requirement/implementation/prepared-test handoff, older snapshots labelled historical. Extend docs/inspections-learning-guide.html; no test-file walkthrough. Keep earlier lessons and controls functional.

## Data flow / failure behavior

Profile reads user from AuthContext. Image URI is display-only; no new file/cache persistence. Confirmation closes before awaited signOut. SignOut retains its existing order: clearToken -> clearUser -> setUser(null). Cancel/Back calls no session method. Failure stays Profile, shows friendly error, releases lock and allows a new confirmed retry. If token clearing succeeds but profile removal fails, these are separate stores: no claim of atomic transaction; current user remains until retry/restart. Photos/inspections are never cleared by the Profile path. The next authenticated provider is scoped to its user ID.

No API, storage-format/migration, permission, config, package/native or iOS feature change. JSON import capability verified in installed RN TypeScript config. Reuse actual version metadata rather than editing package.json. No global modal provider, new notification abstraction or Profile-specific navigation.

## Acceptance and handoff — app checks NOT RUN

- Normal profile matches supplied mockup structure; real identity, circular image/initials fallback, APP/version/provider, outlined red logout, tabs visible and top/left/right safe edges.
- Cancel or Android Back leaves session and saved records untouched. Confirm exactly once removes only token/profile; Login appears through Context, without manual navigation.
- Pending logout blocks repeats; failure preserves visible auth tree and allows confirmed retry; late callbacks after cancel/unmount do nothing.
- First user creates a partial draft, logs out, second user starts empty, first user returns and sees same record/photo paths; no clearAll/unlink invoked.
- Login has Username placeholder and no practice-user credentials; staged invalid-credential password clearing remains; network/storage errors keep existing behavior.
- New guide flow teaches current code in file/function order, with browser-only simulation and no native data changes; desktop/mobile browser checks may run independently of app tests.
- Future authorized app execution: npm test -- --runInBand; TypeScript tsc --noEmit; scoped ESLint --max-warnings 0; physical Android normal/Cancel/confirm/failure/layout/two-user persistence after user readiness. Use existing verified Windows Node toolchain for mounted-drive app test execution. No prior pass count is a new result.
