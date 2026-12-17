# Login implementation and learning notes

16 December 2026. Branch `feature/login`, based on `main` at `0a74d67` (Day 22 and reviewer-documentation PRs merged). The full feature was reviewed and tested; see [login-review-results.md](login-review-results.md). Earlier preparation/deferral statements below are historical. The original login implementation was committed/published by the user as `0aeecb0`. This splash/common-session follow-up is local and uncommitted.

## What we reviewed and reused

The existing Day 22 docs, reviewer guidelines, six mockups and current code were reviewed before coding. SiteCheck supplied the visual theme; NotesApp supplied controlled inputs, draft/UI state and refs; CoffeeApp supplied the API → secure storage → auth context → conditional navigation pattern. Current feature scope comes from the supplied Login task, not the later inspection tasks.

CoffeeApp's token-only context and static profile were adapted: SiteInspectionApp restores a real User, stores one current-session token and persists only the six requested profile fields in a common MMKV key. Username is trimmed for submission; password bytes are preserved. Empty/whitespace fields are rejected before HTTP. Field errors are “Enter your username” / “Enter your password”. Password is masked initially and has a 48×48 accessible eye toggle. HTTP400 gives the same “Username or password is wrong” message for either credential; connection/server failures use “Can't reach the server. Check your internet connection.” The red box matches the supplied mockup. Native-save/invalid-response errors have friendly separate messages.

## Your storage model

```text
Keychain service: siteinspectionapp.auth
  username = "session"
  password = accessToken

MMKV
  loggedInUser  = { id, firstName, lastName, username, email, image }
  inspections.1 = that user's list, implemented in a later feature
```

Only one user is signed in at a time, so session storage has common names: Keychain service `siteinspectionapp.auth`, account `session`, and MMKV key `loggedInUser` containing the profile JSON directly. Keychain's “password” slot holds accessToken, never the entered login password. There is no separate user-ID pointer or new per-user profile key. Inspection lists/photos still belong to the profile's user ID; common session names do not make inspection data shared.

Login flow: screen validates → `loginUser` POSTs via shared Axios → reusable `getUser` validates/whitelists profile fields → AuthContext clears stale session profile, saves the credential, saves the common `loggedInUser` profile → context publishes user → RootStack replaces Login with tabs. The screen does not call navigate('Home'). Token/refreshToken/password are excluded from MMKV, including when parsing a previously saved profile.

Startup: RootStack renders the Brand logo, SiteCheck title and a large accessible ActivityIndicator on a plain background while AuthProvider checks Keychain and the saved MMKV profile. Login/tabs appear only after those checks finish. Restoration requires a non-empty token and a valid profile. A missing half is signed out and only session data is cleaned. The splash follows actual restoration time, with no artificial timer or delay. Corrupt/read-failed storage gives a friendly restore error after bootstrap rather than authenticating unknown data. A failed MMKV login write attempts credential/profile rollback and does not publish an authenticated user.

Logout: reset the credential → remove the common profile → clear context user. If native deletion fails, surface an error rather than reporting success. No clearAll, inspection deletion, file operation or photo deletion is called. Persistent storage errors can prevent cleanup; source guards cannot establish native reliability without tests.

## Shared client and navigation

`services/Api/index.ts` owns the only Axios client (DummyJSON base URL, 10-second timeout). Its request interceptor reads the current Keychain credential for protected requests, so logout cannot leave a bearer token cached in Axios. `/auth/login` is public. Responses and errors are never logged. Runtime profile validation is necessary because TypeScript alone cannot validate JSON.

`App → Navigation → AuthProvider → RootStack` controls the auth gate. Authenticated routes are HomeTab, InspectionsTab (with an InspectionList native stack) and ProfileTab. Home displays the actual user's name; Profile displays actual name/email and supplies logout. These are minimal destinations for this auth feature, not finished Home/Profile designs. InspectionList contains only its heading; no fake counts/records or inspection-read feature was added. ChecklistForm's typed params are preserved but its screen is not implemented/registered yet. Its tab-bar hiding and Home's Start new inspection flow remain later tasks.

Central `ROUTES` now matches the reviewer object. Domain types live under `src/types`, and the only existing Inspection import was updated. Theme danger is now the required #B91C1C, with #FEE2E2 already present. Public/private data storage uses constants, never UI literals for keys. Synchronous busy refs prevent same-tick double submission; loading state disables username/password/eye/button through HTTP and storage. Effect cleanup guards late results.

## File changes and reasons

| File/group | Reason |
| --- | --- |
| App.tsx | Replace obsolete CLI screen with navigation entry |
| src/preference/StaticVariables.ts | Required ROUTES and centralized session/profile/storage names |
| src/types/User.ts | Shared User contract and getUser validator/whitelist for API and MMKV |
| src/types/Inspection.ts (moved from models) | Reviewer-required domain-type folder; shape unchanged |
| src/handler/Storage/index.ts | Single MMKV instance; common profile save/read/clear only |
| src/handler/Token/index.ts | One app-scoped session token; secure read/save/clear with failure handling |
| src/services/Api/index.ts, types.ts | Shared token-aware Axios, validated login response, error classification |
| src/services/Context/AuthContext.tsx | Shared user, startup state, session transactions and lock |
| src/services/Navigation/index.tsx, RootStack.tsx, TabStack.tsx, InspectionsStack.tsx, types.ts | Logo/spinner restoration splash, auth gate, providers, typed tabs and list-stack shell |
| src/components/Brand/index.tsx, style.ts | Reuse one clipboard-with-tick logo for Login and restore screen |
| src/modules/Login/index.tsx, style.ts | Mockup-aligned header/field hints/footer/error icon plus controlled form and required states |
| src/modules/Home/index.tsx, style.ts | Minimal signed-in Home destination with real user |
| src/modules/InspectionList/index.tsx, style.ts | Minimal destination inside the Inspections tab stack |
| src/modules/Profile/index.tsx, style.ts | Actual identity and functional logout for session acceptance |
| src/theme/theme.ts | Required error red and semantic brand title/logo/icon sizes; remaining colors/type/spacing preserved |
| package.json, package-lock.json | Required dependencies with existing React/RN/tooling retained |
| android/.../MainActivity.kt | Installed screens package's fragment-restoration factory |
| android/app/src/main/AndroidManifest.xml | Navigation guide's predictive-back opt-out |
| jest.config.js, jest-setup.js, testUtils/auth.ts | Native mocks, navigation transforms and synthetic fixtures for existing Jest runner |
| __tests__/App.test.tsx plus Api/AuthContext/Login/Storage/Token tests | Replace obsolete starter smoke and prepare auth acceptance/regression coverage |
| docs/plans/login/*, docs/login-testing.md and memory/setup/reviewer notes | Plan, evidence, explanation and deferred verification handoff |

Removed only `.gitkeep` files in folders now populated by actual code. No changes to camera/photo handlers, inspector data logic, database/server, iOS config, environment secrets or optional Redux/upload. ConfigSettings base URL is reused unchanged. Existing reusable CoffeeApp functions were reference patterns, not edited sibling code. New runtime functions: getUser; save/read/clear user; save/read/clear token; loginUser/error classifiers; AuthProvider/useAuth; and the named UI/navigation components. There are no existing runtime callers outside this new feature to migrate; the prior type import and route-type definitions were updated together.

## Dependencies and Android build handoff

Installed with Windows npm, using this app's existing package-lock.json: Axios 1.22.0; React Navigation native 7.5.2, native-stack 7.21.1, bottom-tabs 7.22.0; screens 4.30.1; MMKV 4.3.2; Nitro modules 0.37.2; Keychain 11.0.0; Ionicons 14.0.0. Existing safe-area-context is reused. No drawer/gesture-handler/reanimated/photo package is needed for this scope.

Package declarations and installed source/setup were inspected; that does not establish a successful native build. npm installation completed with peer-resolution warnings and reported 23 moderate advisories; no broad audit fix or dependency upgrade was performed. Dependency-source investigation is not app/test execution.

On Windows, from E:/Android/Projects/SiteInspectionApp, perform your manual build using the project's normal Android workflow (`npm run android`, or Android Studio). Native modules and MainActivity changes require a rebuild; Metro reload alone is insufficient. I have not built/launched the app, started an emulator or exercised a real login.

Official setup references consulted: [DummyJSON auth](https://dummyjson.com/docs/auth), [React Navigation Android setup](https://reactnavigation.org/docs/getting-started/), [MMKV](https://github.com/margelo/react-native-mmkv). Installed Keychain declarations and screens/Ionicons Gradle/source were also inspected.

## Verification status

Tests have been created, not executed. Automated, type/lint, native build and emulator/phone checks are all **NOT RUN**, as requested. Prettier was used to format edited source; a malformed test fixture literal found during formatting was corrected. Source/diff review is not a test pass. See [login-testing.md](login-testing.md) for cases and commands to run only after you finish the manual build and authorize continuation.

Remaining risks: native/library integration and real screen layout are unverified; mock tests cannot prove Keychain/files/native transitions; token expiry/refresh is outside the supplied login scope. The overall must-have checklist stays incomplete until required behavior is executed and observed on emulator and phone.

## Splash/common-session revision

The user clarified that startup needs a logo plus activity indicator while token/user checks run, and that one signed-in user permits common session storage names. All Token/Storage/AuthContext/Axios callers and prepared tests now follow that design. The previous user-ID/token return object and per-user-profile/pointer design are superseded. Logout still clears only the session.

Historical revision 2, superseded by the fresh-app cleanup below: existing development sessions remained readable: the unchanged Keychain service can read its previously saved token even if its account name was the numeric ID. New saves use account `session`. When loggedInUser contains the previous numeric pointer, getSavedUser validates the corresponding legacy user.<id> profile and matching ID, writes the six fields directly into loggedInUser, then removes that legacy entry. clearUser can also remove an active legacy pointer/profile. LEGACY_USER_PROFILE_PREFIX is retained solely for this transition; unrelated users' keys, inspection data and photo files are never scanned/deleted.

Prepared tests cover the splash indicator throughout a delayed Keychain read, no Login/tabs during restoration, common-key whitelist/save/logout, native failures, missing halves and legacy migration/retention. The previous token-user-ID mismatch case was superseded because token helpers now expose only the common token string; legacy profile/pointer ID validation remains covered. All tests/static checks/build/device checks remain NOT RUN under the prior user instruction. No native files, dependency versions, other feature screens or login UI behavior changed in this revision.

Logo mockup follow-up: added the installed Ionicons checkmark inside the existing shared clipboard outline, using the existing white color/font/spacing tokens. Login and the startup splash reuse this same Brand component. No package or palette additions. Visual/device verification remains deferred; no tests were run for this small icon change.

## Login mockup comparison follow-up

Compared docs/mockups/01-login.png with read-only screenshots of the Login screen already open on the connected SM-G965U. It was in the wrong-credentials state; no fields were edited, no login submitted and no app/device data or settings changed during the comparison. After Fast Refresh, the visible heading/logo/error icon/footer confirmed the visual edits were displayed. This is a limited visual observation, not completion of the deferred tests.

| Mockup difference | Final source change |
| --- | --- |
| Brand/title needed stronger emphasis | Added shared theme tokens fontSize.brand28, size.brand56 and size.brandIcon24; existing Brand is reused on Login/splash |
| Intro started too high, with loose spacing between branding/text | Moved the form down using existing spacing tokens; grouped Brand/title/subtitle with tighter gaps |
| Red banner lacked alert symbol and text alignment | Reused Ionicons alert-circle-outline with a flexible text column; kept exact error wording/accessibility role |
| Empty inputs had no reference hints | Added emilys as username placeholder and Your password for password, both muted; actual initial values stay empty |
| Footer lacked mockup's example and bottom breathing room | Added the public DummyJSON practice example and adjusted bottom spacing, allowing natural two-line wrapping |
| Accessibility and responsive behavior | Retained16-point padding,48-point minimum controls, scrolling/keyboard avoidance and font scaling |

Only Login index/style, shared Brand index/style and semantic theme sizing changed for this visual request. Both existing Brand callers use the same clipboard-with-tick logo. No API/session/native/dependency changes or new tests were needed for these appearance edits. Existing behavior tests remain prepared and unrun; the current phone observation did not exercise empty placeholders, new submissions, loading, keyboard variants or the splash. Evidence is recorded at `/home/bisdev/.codex/test-runs/react-native/SiteInspectionApp/20261216-123043-login-visual-comparison`.

## Completed review and verification

The user authorized testing and a PR after passing checks. Final results:47 tests in6 suites passed; TypeScript/ESLint/formatting passed;17 phone check groups passed on the connected Android10 device. Source review corrected5 lint warnings with stable module-level tab options and removal of unnecessary void operators, without changing login behavior. No emulator used, no native rebuild by the agent, no production/data-server changes. See login-review-results.md for evidence, diagnostic setup corrections, nonfatal startup log and coverage limits. The user also requested a separate local teaching artifact after PR creation; it will follow the final main-to-feature git diff order and exclude test files.

## Fresh-app session cleanup

The user confirmed this is a fresh app: old token/profile formats need no compatibility support. getSavedUser reads and validates only the six-field profile JSON at loggedInUser; clearUser removes only that key. Removed the numeric-pointer/user.<id> migration and LEGACY_USER_PROFILE_PREFIX. Keychain keeps the same common service/account and token handler; no extra old-account check or migration is needed. Current validation, native error handling, save rollback and per-user inspection/photo retention remain.

Verification for this cleanup:42/42 tests in6 suites, TypeScript, ESLint (zero warnings/errors), Prettier and diff whitespace passed. Five compatibility-only cases were removed because their behavior is no longer required; remaining coverage was retained, with exact common-key cleanup and invalid scalar-profile assertions. The earlier47-test/17-phone-group report belongs to e0c79b3. No native build was performed by the agent. A later basic phone repeat passed4/4 checks; see login-review-results.md.
