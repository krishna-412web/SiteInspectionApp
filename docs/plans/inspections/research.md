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
