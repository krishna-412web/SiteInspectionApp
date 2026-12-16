# Login implementation and learning notes

16 December 2026. Branch `feature/login`, based on `main` at `0a74d67` (Day 22 and reviewer-documentation PRs merged). Implementation source is prepared; verification is deliberately deferred. No commit, push or new PR has been made for this feature.

## What we reviewed and reused

The existing Day 22 docs, reviewer guidelines, six mockups and current code were reviewed before coding. SiteCheck supplied the visual theme; NotesApp supplied controlled inputs, draft/UI state and refs; CoffeeApp supplied the API → secure storage → auth context → conditional navigation pattern. Current feature scope comes from the supplied Login task, not the later inspection tasks.

CoffeeApp's token-only context and static profile were adapted: SiteInspectionApp restores a real User, associates its token with its numeric ID, and persists only the six requested profile fields. Username is trimmed for submission; password bytes are preserved. Empty/whitespace fields are rejected before HTTP. Field errors are “Enter your username” / “Enter your password”. Password is masked initially and has a 48×48 accessible eye toggle. HTTP400 gives the same “Username or password is wrong” message for either credential; connection/server failures use “Can't reach the server. Check your internet connection.” The red box matches the supplied mockup. Native-save/invalid-response errors have friendly separate messages.

## Your storage model

```text
Keychain service: siteinspectionapp.auth
  username = String(user.id)
  password = accessToken

MMKV
  user.1        = { id, firstName, lastName, username, email, image }
  loggedInUser  = "1"  (active-user pointer)
  inspections.1 = that user's list, implemented in a later feature
```

Yes: the token is associated with the user ID, and the profile is stored separately with a user-specific key. Keychain's “password” slot holds the token, not the entered login password. One app-scoped credential represents the current session, not a permanent collection of tokens for every user. The MMKV pointer lets startup find the current profile without scanning users.

Login flow: screen validates → `loginUser` POSTs via shared Axios → reusable `getUser` validates/whitelists profile fields → AuthContext clears stale session profile, saves the credential, saves `user.<id>`, commits active ID last → context publishes user → RootStack replaces Login with tabs. The screen does not call navigate('Home'). Token/refreshToken/password are excluded from MMKV, including when parsing a previously saved profile.

Startup: RootStack renders Brand on a plain background while AuthProvider awaits Keychain. It then reads the active MMKV profile and restores only when both identities match. A missing/mismatched half is signed out and only session data is cleaned. Corrupt/read-failed storage gives a friendly restore error after bootstrap rather than authenticating unknown data. A failed MMKV login write attempts credential/profile rollback and does not publish an authenticated user.

Logout: reset the credential → remove active profile and pointer → clear context user. If native deletion fails, surface an error rather than reporting success. No clearAll, inspection deletion, file operation or photo deletion is called. Persistent storage errors can prevent cleanup; source guards cannot establish native reliability without tests.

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
| src/handler/Storage/index.ts | Single MMKV instance; scoped profile/pointer save/read/clear |
| src/handler/Token/index.ts | Keychain user-ID/token pair; secure read/save/clear with failure handling |
| src/services/Api/index.ts, types.ts | Shared token-aware Axios, validated login response, error classification |
| src/services/Context/AuthContext.tsx | Shared user, startup state, session transactions and lock |
| src/services/Navigation/index.tsx, RootStack.tsx, TabStack.tsx, InspectionsStack.tsx, types.ts | Auth gate, providers, typed tabs and list-stack shell |
| src/components/Brand/index.tsx, style.ts | Reuse one clipboard logo for Login and restore screen |
| src/modules/Login/index.tsx, style.ts | Mockup-based controlled login form and required states |
| src/modules/Home/index.tsx, style.ts | Minimal signed-in Home destination with real user |
| src/modules/InspectionList/index.tsx, style.ts | Minimal destination inside the Inspections tab stack |
| src/modules/Profile/index.tsx, style.ts | Actual identity and functional logout for session acceptance |
| src/theme/theme.ts | Required error red only; rest of palette preserved |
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
