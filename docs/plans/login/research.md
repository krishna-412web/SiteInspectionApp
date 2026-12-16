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
