# Inspection workflow research

Read AGENTS.md first, reviewer-guidelines/memory/day22 and merged Login history. main/origin main at e836e2a; clean initial tree. feature/inspection-workflow created from that base. Fingerprints in source-before.json; recheck source-after at handoff.

Current typed ChecklistFormParams already requires ID outside new; route constant exists but screen unregistered. TabStack has stable module-level icon options. Existing single MMKV storage reused. AuthContext session-only cleanup unchanged. theme already has required16/48/12 dimensions and red#B91C1C/pale#FEE2E2/status palette. Native manifest has INTERNET and adjustResize; add CAMERA. Reuse CoffeeApp permission and filesystem patterns, never its single-photo replacement, global profile or unrelated screens.

Reviewed saved list and both form mockups visually: card groups/status pills, centered empty/read failure, fixed action bar, horizontal photos, validation banner and disabled preview. Reviewer dimensions override scaled screenshot pixel sizes.

Official source references checked: https://github.com/Shopify/flash-list (v2 new architecture/getItemType); https://github.com/react-native-image-picker/react-native-image-picker (selectionLimit0 and assets); https://github.com/zoontek/react-native-permissions (Android check does not return blocked). Install exact already-practiced package versions and verify their local TS/native API source. react-native0.89.1 uses new architecture. No test/build/device activity authorized yet; formatting and source review are distinct.

## Implementation/source review handoff

Captured 2026-12-17T12:22:18.441467+05:30. Base/HEAD e836e2a776c952511f8829388adda93f7b30a665; source-before.json records the planning-stage files (dependency installation had already begun); source-after.json records the completed working source/test/native/config state. All changes are on feature/inspection-workflow, still uncommitted.

Verified installed APIs: usePreventRemove callback receives data.action; native-stack supports popTo; FlashList2 getItemType/keyExtractor and content padding used without removed estimatedItemSize. Picker8.3 accepts unlimited selection and returns assets; all copied. ReactAndroid API dependency exports AndroidX Activity1.10.1, so no redundant Gradle activity pin. No existing package versions changed; npm peer warnings originate in the unchanged Navigation tree.

Review covered owner-key and record checks, malformed-data preservation, group ordering, modes/copy ownership, Submit-only required validation versus structural storage validation, IDs/timestamps, persistence-before-cleanup, shared-file protection, unsaved/late asset cleanup, mounted state guards, repeat-operation locks, navigation params/back/tab visibility and mockup theme/tap dimensions. Removed only populated placeholders; session/API/Profile untouched. Six new suites prepared, none executed. User owns the Android rebuild. Preparation artifacts: `/home/bisdev/.codex/test-runs/react-native/SiteInspectionApp/20261217-122218-inspection-create-only`.

Source-review correction: the authenticated provider returns no protected subtree once user becomes null instead of throwing during logout/navigation teardown. Added a prepared regression case; no invalid user0 key read. No session logic was changed.

## Executed verification

Final verification:94/94 Jest tests across12 suites, TypeScript, ESLint (zero errors/warnings), Prettier and whitespace checks passed;25 physical-phone check groups passed on Samsung SM-G965U/Android10. The first nested-photo removal tap after editing Site is fixed with keyboardShouldPersistTaps="handled" on the horizontal photo scroller. User-owned settings and all5 original photo files were preserved; temporary external fixtures were removed. Finished signed out. Earlier NOT RUN records describe preparation, not the latest result. Tests/snapshots in /home/bisdev/.codex/test-runs/react-native/SiteInspectionApp/20261217-140204-inspection-verification. Corrected the API29 nested-scroll first-tap defect after tracing installed ScrollView responder source; no unrelated native/dependency changes. Full initial-failure/fixture/probe history retained. Final fingerprint refreshed for tested source.

## Home list/focus follow-up research

Read AGENTS first, current reviewer override, memory and historical setup. Working branch feature/inspection-workflow; HEAD4aca7a0; shared-array handler/tests/docs are already staged and retained. Home currently uses ScrollView plus map of four recent records; InspectionList uses one grouped FlashList. Both already call refresh in useFocusEffect(useCallback(...,[refresh])). refresh is synchronous, owner-filtered MMKV through InspectionsContext; save also refreshes the provider.

Verified installed @react-navigation/core/src/useFocusEffect.tsx: runs initially if focused, subscribes to focus and blur, resets focus/cleanup on blur and removes both listeners on unmount. No custom focus/blur subscriptions are required. Verified React Native FlatList source/types paths; reuse standard ListHeaderComponent, ListEmptyComponent, keyExtractor and renderItem without nesting another vertical scroller.

Read services/Api and existing Api.test: login excludes bearer injection, other Axios requests read the current Keychain token per request. Only login is currently called by app services; inspection data is local. The reviewer still requires this shared token-adding Axios setup, so retain it. This is source evidence, not a fresh server/API test.

Follow-up source fingerprint before changes, 2026-12-17T15:23:48.031923+05:30:

```json
{
  "src/modules/Home/index.tsx": "e97db40482e302822ea49c3deedf4e1c145616977d7a942eb58cd5d7ce3f05d2",
  "src/modules/InspectionList/index.tsx": "7b45a3d9e1dacf8a6f821a35973fd3e1adf1106b2811ca1dbc3eede138d2ede4",
  "src/services/Context/InspectionsContext.tsx": "6f7da5ac98149bf37ff3fed77040a2a57491983af5f3d21fe9cef85813c6ce9e",
  "src/services/Api/index.ts": "467ae4c4ab507f7b661caf29fb50f7f8ca02b9b88c065f3247746fa4a97cab7c",
  "__tests__/InspectionList.test.tsx": "091ab574ecd764adc11d003618176ef1b6075b9eca427b724eac6c47a14752db",
  "__tests__/InspectionNavigation.test.tsx": "17ce262f86597709cc6203cc978085f149540d93ce3ed467309e962b0bb5a57b"
}
```

## Request-interceptor removal research

User now explicitly requests removing automatic Axios token injection. Reviewed current services/Api and Api.test, all app api.get/post/put/patch/delete call sites, and the reviewer m6 rule. App runtime only calls POST /auth/login; inspections/photos remain local. API source owns the sole token-adding interceptor and getToken import, so no other runtime file needs changes.

Official docs checked before editing: https://dummyjson.com/docs/auth (login request has credentials, response has tokens/cookies, auth/me uses bearer; cookies also supported), https://dummyjson.com/docs (auth/RESOURCE variant uses bearer), https://dummyjson.com/docs/products (public GET products has no auth header). No live login, token value or protected endpoint request was made. Login response-token receipt and outbound authentication are different directions.

Installed source evidence: react-native/Libraries/Network/XMLHttpRequest.js defaults withCredentials=true; axios/lib/adapters/xhr.js sets request.withCredentials only if the option is defined; ReactAndroid NetworkingModule.kt selects NO_COOKIES only when credentials are false. Existing client does not set this option. Removing the interceptor only removes application-added Authorization headers, not native cookie behavior. This source review does not verify actual device cookie contents.

Planning source fingerprint 2026-12-17T15:30:22.328211+05:30:

```json
{
  "src/services/Api/index.ts": "467ae4c4ab507f7b661caf29fb50f7f8ca02b9b88c065f3247746fa4a97cab7c",
  "__tests__/Api.test.ts": "b06a0c128322821d45730c75697239c8c975bdbc74b4d8e639f6df30185a6f08"
}
```

## Latest executed follow-up handoff

115/115 Jest tests in 13 suites, TypeScript, ESLint with zero warnings/errors, formatting and 14 physical-phone check groups passed for the current shared-array/Home/API follow-ups. See ../../inspection-followup-review-results.md for current assertions/limits and the local evidence directory. Initial Home type correction and Linux timeout/Windows rerun are recorded. Current source hashes are in the run source-tested.json; no package/native/migration change was needed. User authorizes commit/push on this existing feature branch with Codex co-author.
