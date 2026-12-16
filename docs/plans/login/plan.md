# Login feature — implementation plan

Revision 1, 16 December 2026. Project: E:/Android/Projects/SiteInspectionApp, bare React Native 0.89.1, Android only. Branch feature/login, base main 0a74d67. User explicitly requested “plan, complete the dev, create the tests” and will build manually before authorizing testing. The supplied Login mockup, field/error text, persistence requirements and reviewer guidelines define the design. Implementation is authorized by that request; test execution and app builds are not.

## Current evidence and reuse

App is the CLI starter; Login/Storage/Token/Context folders are reserved only. Existing theme, constants, route/domain types and six mockups are preparation. CoffeeApp's services/Api, handler/Storage, handler/Token, AuthContext, Login and associated tests supply the reusable architecture. Reuse those patterns without copying its global profile key, token-only context, hardcoded profile identity, drawer, recipes or photo code.

## Design and data ownership

Login validates locally, posts username/password once, then calls context signIn with the whitelisted User and token. Context owns secure/local persistence and updates user only after it succeeds. RootStack registers Login or MainTabs based on context.user; Login never navigates imperatively. Bootstrap renders a shared logo on a plain background while reading Keychain/MMKV and accepts a session only when both exist and IDs match.

Keychain uses one app-namespaced credential: username = String(user.id), password = accessToken. MMKV stores the six profile fields at user.<id> and the active ID at loggedInUser. Token/password/refreshToken never enter MMKV. Logout removes the credential, active profile and active-ID pointer only. All inspection keys/photos remain untouched. Native/storage failure must not be presented as successful login/logout; partial saves remove the session pointer so they cannot restore as complete sessions. No refresh/expiry policy or server /auth/me check is added in this task: the supplied requirement restores the matching local pair.

One Axios client uses ConfigSettings.baseUrl and a finite timeout; an interceptor reads Keychain for applicable requests and sets Bearer authorization. Login itself is public. HTTP400 uses one generic wrong-credentials message; connection failures use the exact reviewer message. No auth response/error/token is logged.

Authenticated tabs are Home, Inspections (a native stack initially containing the list shell) and Profile. Home greets the actual user; Profile provides actual identity and logout. Inspection forms/list data are future features; do not fake records or counts. All route names/constants stay central. Move domain types to src/types while updating the existing navigation type caller; define the supplied ROUTES object and required error red. These are directly needed for compliant login/navigation/types.

## Ordered file scope

1. package.json/package-lock.json: install only Axios, navigation/native-stack/bottom-tabs/screens, MMKV/Nitro, Keychain and Ionicons; retain existing React/RN/tooling versions and npm lockfile. Verify declared peers and installed setup guidance.
2. src/preference/StaticVariables.ts: named ROUTES, existing storage/service constants, user-profile prefix and internal MainTabs route. src/types/User.ts (new): User contract and reusable runtime shape guard. Move src/models/Inspection.ts to src/types/Inspection.ts; update its only import in Navigation/types.ts. theme.ts: exact required error red.
3. handler/Storage/index.ts (new): single MMKV instance, save/read/clear only whitelisted active user data. handler/Token/index.ts (new): app-scoped user-ID/token credential functions. Remove their .gitkeep placeholders.
4. services/Api/index.ts + types.ts (new): shared Axios client/interceptor, typed runtime-checked loginUser, credential/connection classification. services/Context/AuthContext.tsx (new): restore/signIn/signOut transaction owner, loading/error states and lock. Remove corresponding placeholders.
5. components/Brand/index.tsx + style.ts (new): shared logo for login/bootstrap. modules/Login/index.tsx + style.ts (new): username/password, accessible eye toggle, exact field errors/red borders, red error summary, spinner/disabled fields/button and sync repeat-submit guard; preserve password bytes in requests. modules/Home, InspectionList, Profile index/style files (new): minimal authenticated destination shells and functional identity/logout; remove replaced placeholders.
6. services/Navigation/index.tsx, RootStack.tsx, TabStack.tsx, InspectionsStack.tsx (new), types.ts (modify), App.tsx (modify): providers/container, mutually exclusive auth tree and typed tabs/inspection stack. Android MainActivity: screens restoration factory per installed package; Manifest predictive-back setting only if installed guidance requires it. No iOS setup or camera permissions.
7. jest.config.js and jest-setup.js (new): native-storage/icon/safe-area mocks and navigation transforms. __tests__/App.test.tsx (replace obsolete starter smoke): auth gate/bootstrap/navigation tests. New Login, Api, Token, Storage and AuthContext tests with shared synthetic fixtures/deferred helper in testUtils/auth.ts. Native/manual cases in docs/login-testing.md.
8. Update memory/reviewer progress/setup; add docs/login-implementation.md with all feature changes, storage explanation and manual build handoff. Record fresh fingerprints. Do not commit/push/PR unless asked.

## Acceptance / test handoff

Prepare Jest coverage for empty fields/no API, exact errors, eye toggle, public login payload, token interceptor, 400/network/invalid responses, double-submit and pending storage, save order/rollback, whitelisted per-user MMKV, matching/missing/mismatched restoration, plain logo without Login flash, logout retention of inspection records, and native failures. Device checks: actual Keychain/MMKV restart and two-user isolation, keyboard/eye/48px targets, real offline/400 states, Android Back after auth transitions, logout, emulator and own phone.

Commands exist: npm test -- --runInBand, node node_modules/typescript/bin/tsc --noEmit, npm run lint, npm run android. All tests/static checks/build/device runs are NOT RUN by user instruction. Format edited source using existing Prettier conventions; read source/diffs without claiming test results. User will manually rebuild Android after dependency/native changes, then explicitly authorize testing. No DB/server/config secrets/migrations needed; this is the first implemented session storage.
