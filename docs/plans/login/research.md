# Login research

Time: 2026-12-16T11:23:24.529956+05:30
Canonical path: /mnt/e/Android/Projects/SiteInspectionApp. Initial branch main and origin/main both 0a74d67ba4b1cd09bfb93d6674b3011840313bff; clean staged/unstaged/untracked status. New branch feature/login created for requested feature. No base diff at start. Reviewed AGENTS, reviewer guidelines, memory/setup, source/config and CoffeeApp auth/API/navigation/storage/UI/tests. CoffeeApp remains read-only.

Official references consulted: https://dummyjson.com/docs/auth , https://reactnavigation.org/docs/getting-started/ , https://github.com/margelo/react-native-mmkv and Keychain docs. Installed package source/setup will be checked after dependency installation. npm view confirmed required peers for the selected CoffeeApp versions (React/RN compatible ranges); this does not prove a native build. Existing npm package-lock is the chosen lockfile; use Windows npm for this Windows-built project.

Source/requirement mapping and exact write scope are in plan.md. Plan scope is directly authorized by the user's implementation request. Android planning skill and React Native testing skill apply; testing mode create/sync-only. No runtime reproduction or live auth request is needed or claimed during research. Domain type has one import in navigation types. Existing shared theme is unused by starter, so updating its error red affects only the new screens. Existing placeholder handlers have no callers to migrate.

Initial SHA-256 fingerprint:

```text
f803ac724bb68ffd8f015e761723c3f77eb19ae09ac54a5bb0b684b02bb3223c  App.tsx
4096710f654d99f20b9556d3be5262bca7616a28ea1c4008d61714799a5bf9d7  package.json
73c23f5c0f596d8cc93e311abb8a4bf1720347069852b16046a57e0aa8486545  package-lock.json
342ee3a20712659d38591de2800e8d5eeee84c0feb693ef21dd2347fef4d9108  jest.config.js
5e79b515bee1084a619e349b6b2876dd7481a597e26ea462975a1ba64ff546de  __tests__/App.test.tsx
7b5996024e48bb3c6ba326c92e7d84b91283e31bee2634490c0092a8ad5ea3e4  src/preference/StaticVariables.ts
edfab7cadc8105d5a3c08500e1ccffcc3a4d3886db57f452fb56242efd3dac95  src/services/Navigation/types.ts
f8c8aecf394e753659ad9fc5946eddd8bebc97d251369c6210a936f6d4f8e8ef  src/models/Inspection.ts
2b3ef2088739a2bb3ce2e5f68af6fa57d0b4ce075669a5de9fda7407cdd9688b  src/theme/theme.ts
b3ca0060b6feb25773e16542dce355d1edbbd62d2935795bec40f07ec96420b7  android/app/src/main/java/com/siteinspectionapp/MainActivity.kt
e3517aa998a5cbe6c10b54b6a9762e2ee5b381e3a04323ad7ccefba5a476dcb8  android/app/src/main/AndroidManifest.xml
```

## Implementation source review

Implemented the planned files and prepared the six auth suites (including replacement App smoke coverage), Jest setup and synthetic fixtures. getUser is one shared validator/whitelist used in API and MMKV save/restore; no duplicate profile mapping is maintained. Inspection was moved to src/types and the only previous import updated. Source searches found no remaining PAGE_* public-route or models/Inspection callers. Auth cleanup touches only session keys/credential; no inspection/file operations are introduced.

Dependency installation completed using Windows npm (43 packages added). It emitted peer-resolution warnings and reported 23 moderate advisories. No audit fix or unrelated upgrade was attempted. Installed peer ranges, Keychain declarations, MMKV methods and Ionicons font-copy Gradle/source were inspected. Native screens README and https://reactnavigation.org/docs/getting-started/ prescribe the fragment factory and predictive-back opt-out; both were added. Compatibility remains unverified until the user rebuilds. No live login, tests, type/lint checks, device/emulator actions or app builds ran. Prettier formatted the source; a malformed whitespace fixture literal caught by its parser was corrected. Tests are source artifacts, not passed cases.

Final source/test/native fingerprint for create-only handoff: `/home/bisdev/.codex/test-runs/react-native/SiteInspectionApp/20261216-113632-login-create-only/source-fingerprint.json`. Test preparation context/order/results are beside it. All cases remain NOT RUN.

## Revision 2 baseline — 2026-12-16T12:16:23.481002+05:30

Clean feature/login at 0aeecb0 (published login implementation). Reviewed current session helpers, every caller, RootStack/Brand, prepared tests and existing docs before editing. The user clarified the requested splash/loading UI and common session storage. This is a feature revision, not a production bug investigation. No tests or device actions were performed.

Initial revision-2 SHA-256 fingerprint:

```text
6300f9ebb3918934c9c55c913172437ebdf105d6fea6e43cc8f4eb61efe52de0  src/handler/Token/index.ts
b260a1d5c7d353a2bd3f7e56cc040889338869d40cd027d4509c657151ce7c1c  src/handler/Storage/index.ts
e3367ed6cb3e31201fe89536a42abee151d31921fb74cb364ff78e8d521ae724  src/preference/StaticVariables.ts
d6685f5583d007da9f5b9bd6b9d43189c3c20f2940fae4e1dc9d20f29c254010  src/services/Context/AuthContext.tsx
a826df6ae402bba45135583a044b2537238c15234888d600ec822cf01ab1d24b  src/services/Api/index.ts
76e68deace2267801ef8fcfd0c3379d6bceb9d9a4f6854666132454b286f31bd  src/services/Navigation/RootStack.tsx
```

## Revision 2 implementation review

RootStack's existing isRestoring branch now includes the logo/title and accessible ActivityIndicator; no screen/route/native dependency or timer added. Session helpers use a common account/token string and common JSON profile. Updated all production callers and their prepared tests. Only legacy development-pointer handling retains the user profile prefix; new saves have no per-user profile or separate pointer. Existing numeric Keychain account names remain readable under the unchanged service; getSavedUser validates/migrates the referenced legacy profile and clearUser can clean an active legacy profile. No inspection-key or photo operation was introduced.

Reconciled tests: superseded token-user-ID signature/identity cases replaced with common-token cases; common MMKV JSON and legacy pointer/profile validation/migration/cleanup are covered; App suite now asserts ActivityIndicator for the delayed restore interval. API mocks/assertions and every saveToken/clearUser caller were updated. Tests were formatted only; Jest, type/lint checks, app/native builds, device runs and live auth remain NOT RUN. No commit/push/PR was performed for the follow-up.

Revision 2 handoff/fingerprint: `/home/bisdev/.codex/test-runs/react-native/SiteInspectionApp/20261216-121913-session-splash-create-only/source-fingerprint.json`. Current context/order/results are alongside it. Previous preparation snapshots are historical and must not be used as a current pass.

## Revision 3 visual comparison evidence

Reviewed the supplied Login reference image and before/after screenshots from the sole connected phone (SM-G965U, explicit serial3341395146563098), with foreground com.siteinspectionapp confirmed. Captured its existing wrong-credential state without any input/tap/submit/logout/restart, native build or settings mutation. The updated screenshot visibly contains the new heading/logo scale, alert icon and footer; empty hints are source changes, not observed empty-state acceptance. No runtime auth result or formal test pass is inferred.

Changed only Login index/style, shared Brand index/style and semantic theme sizing for the visual scope. Retained the user's already staged work. Source was formatted with the existing Prettier; no tests/type/lint/build checks ran. Current comparison context/results/PNG evidence/fingerprint: `/home/bisdev/.codex/test-runs/react-native/SiteInspectionApp/20261216-123043-login-visual-comparison`. Prior test fingerprints remain historical; reconcile before future test execution.

## Executed feature review and testing

User authorized execution and phone-only native scope, then PR on success and local learning artifact afterward. Source/static/Jest/native results: docs/login-review-results.md.47/47 tests and17/17 native groups passed. Initial lint warnings resolved within Login scope; final static checks clean. Initial format quoting and Samsung offline-setup diagnostics are preserved as tooling/setup corrections, not hidden product failures. Source/native fingerprints and detailed results: `/home/bisdev/.codex/test-runs/react-native/SiteInspectionApp/20261216-123509-login-full-review`. No emulator, no native rebuild or app-data clearing was performed.

## Fresh-app review follow-up

The user confirmed this is a fresh app: old token/profile formats need no compatibility support. getSavedUser reads and validates only the six-field profile JSON at loggedInUser; clearUser removes only that key. Removed the numeric-pointer/user.<id> migration and LEGACY_USER_PROFILE_PREFIX. Keychain keeps the same common service/account and token handler; no extra old-account check or migration is needed. Current validation, native error handling, save rollback and per-user inspection/photo retention remain. Storage is consumed by AuthContext; token is consumed by AuthContext and Axios. Their signatures/callers stay unchanged. Only Storage/index.ts and StaticVariables.ts need runtime edits; no native, package, API, UI or permission changes. Existing staged learning-guide content was preserved outside the affected explanations/snippets.

Verification for this cleanup:42/42 tests in6 suites, TypeScript, ESLint (zero warnings/errors), Prettier and diff whitespace passed. Five compatibility-only cases were removed because their behavior is no longer required; remaining coverage was retained, with exact common-key cleanup and invalid scalar-profile assertions. The earlier47-test/17-phone-group report belongs to e0c79b3. No native build was performed by the agent. A later basic phone repeat passed4/4 checks; see login-review-results.md.
