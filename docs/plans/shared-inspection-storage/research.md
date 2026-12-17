# Shared inspection array — research

Read AGENTS.md first, reviewer-guidelines.md, memory.md and historical day22 setup; verified current storage/auth/context/form/photo source and the six relevant existing test suites. The old setup snapshots and NOT RUN statements are historical; current parent workflow at 4aca7a0 previously passed 94 Jest tests and 25 physical-phone groups. Those results do not verify this changed format.

Canonical project: /mnt/e/Android/Projects/SiteInspectionApp. Framework: React Native CLI / TypeScript; npm scripts verified in package.json. No installed dependency audit is required for this storage-only change.

Branch: feature/inspection-workflow, as requested by the user; shared-storage working changes and the existing local learning guide were retained on this branch. HEAD: 4aca7a01bf2e45fb554bb10c1d46d0eab57b3820; local origin/main: e836e2a776c952511f8829388adda93f7b30a665. Reviewed origin/main...HEAD full path/stat comparison and relevant source. No remote fetch/PR-status lookup was needed or performed. Existing PR4 URL is recorded in existing artifacts, not revalidated in this task.

## Data flow and reuse

DummyJSON login → six-field MMKV loggedInUser + Keychain token → AuthContext.user.id → InspectionsProvider → readInspections/persistInspection. Home and list already consume scoped provider data. ChecklistForm also calls readInspections(userId) during saved-photo reference cleanup, so that public function must continue returning only current-user records. No consumer needs a signature or UI change. Photo handler continues restricting copies/deletion to app documents/inspection-photos/<userId>.

StaticVariables.STORAGE_KEY_INSPECTIONS already equals inspections: reuse it directly instead of adding another constant. Existing isInspection/isDate and save timestamp/status logic are reused. A private full-array parser is required so scoped reads and whole-array writes share strict JSON/schema checks without exposing all owners to screens. Duplicate identity must include userId because saves are scoped by both owner and inspection ID.

Local profile validation is not server authentication. Startup trusts the saved token/profile pair as before; no new auth endpoint, token logic or user allowlist is introduced. No SQL/database table exists. MMKV stores JSON text and photo bytes remain files.

## Planning fingerprint

Captured 2026-12-17T15:02:38.577406+05:30 before implementation. Relevant file SHA-256 values:

```json
{
  "src/handler/Inspection/index.ts": "722ee00fdd74cbe9cf64b46852e12869c67884c463a20284c1a96a84c75f7be9",
  "src/handler/Storage/index.ts": "221a9cef4d980e46d4154b313ad98a12dc41c66d5006cdaeeaa8aeaa42cb1160",
  "src/preference/StaticVariables.ts": "8dacb5e7aee8d20ca8da6c1f9a601f1f120eeb26d4bc4582df2aaf3299606d84",
  "src/services/Context/InspectionsContext.tsx": "6f7da5ac98149bf37ff3fed77040a2a57491983af5f3d21fe9cef85813c6ce9e",
  "src/services/Context/AuthContext.tsx": "7089bfbc6962ab4d7aa5d1ddc877978a5423fed7c7d93d027d8097b5606a4a01",
  "src/modules/ChecklistForm/index.tsx": "83065b6b27d4f74380019d629e6b95b12e0248ef48aa8b7c5e3a6a36ecdeb4fe",
  "__tests__/Inspection.test.ts": "1aedcf2b97ba3cd872b9f1ce74fe696edc31bf679a498980bb7a8bcfce0e5ff3",
  "__tests__/InspectionsContext.test.tsx": "08885c568566ae82acc17c23ed52ab85a3fce6b8460798c4e79ae2629826c18f",
  "__tests__/ChecklistForm.test.tsx": "84e8ab26a3ab4cb6c531110bda8ed669fe20c712bf12098c84b079ba24e17725",
  "__tests__/InspectionNavigation.test.tsx": "dc1de3d66de06e7fcb6c67d522b869baa93a2f281cb8ab02e0ee4dacf18fde14",
  "__tests__/Storage.test.ts": "be709bbd63494d2c89469498c53c13aa098ac5f2883badbb92293e50f16e62df",
  "__tests__/AuthContext.test.tsx": "e111dbaf05c27b31e03709e65100d291f4bbf5c2285e90401e46032d3f1ee24b",
  "docs/inspections-learning-guide.html": "cfd73be6f095cd8d78168c0b26c5b9ab66cc9592da62e8ddf312fb8d3d4850b1"
}
```

Planning fact-check: the earlier reviewer per-user-key rule conflicts with the latest user choice; resolved in favor of the explicit user instruction and documented as an exception. Old-format support is intentionally excluded for the requested fresh install. No tests, types/lint, build or device actions were executed during planning.

## Implementation review / rebuild handoff

Reviewed the final source against the approved scope: one runtime handler changed, six existing suites updated, and current docs/guide updated. Public read/save signatures are unchanged. InspectionsContext, Home, InspectionList and ChecklistForm still receive owner-filtered data; photo cleanup retains its current-owner reference/deletion boundary. Same-ID cross-owner saves are matched by both identity fields; edit mode cannot append a guessed target. Missing data stays empty; invalid shared data is preserved and blocks saves. No profile/token/API/native/package/UI source changed.

Prepared coverage was reviewed for whole-array append/replacement/submit, preservation of sibling and other-owner records, same-ID collision across owners, duplicate owner/ID refusal, invalid ownership, guessed edit, read/write failures, context remount/copy, integrated form/navigation and saved-session restore/logout. Existing form/mode/file lifecycle assertions are retained. No compatibility/dependency tests were introduced.

Executed preparation only: Prettier formatting of the seven touched source/test files; source/diff review; git diff --check. No Jest, TypeScript, ESLint, build, ADB/emulator/phone, live API or dependency audit was executed. These checks remain NOT RUN until the user's rebuild/readiness. The original workflow's green results do not verify this revision. No commit, push or new PR was created.

Final runtime/test/consumer SHA-256 fingerprint (2026-12-17T15:09:28.569162+05:30):

```json
{
  "src/handler/Inspection/index.ts": "3c648e6f60573c217348b3daa7e7aee6da40bd7539e79138c59594069e64cd47",
  "src/handler/Storage/index.ts": "221a9cef4d980e46d4154b313ad98a12dc41c66d5006cdaeeaa8aeaa42cb1160",
  "src/preference/StaticVariables.ts": "8dacb5e7aee8d20ca8da6c1f9a601f1f120eeb26d4bc4582df2aaf3299606d84",
  "src/services/Context/InspectionsContext.tsx": "6f7da5ac98149bf37ff3fed77040a2a57491983af5f3d21fe9cef85813c6ce9e",
  "src/services/Context/AuthContext.tsx": "7089bfbc6962ab4d7aa5d1ddc877978a5423fed7c7d93d027d8097b5606a4a01",
  "src/modules/ChecklistForm/index.tsx": "83065b6b27d4f74380019d629e6b95b12e0248ef48aa8b7c5e3a6a36ecdeb4fe",
  "__tests__/Inspection.test.ts": "196f552ed1721b0938dc254754528417c15344f48f0b846fe6941fbb58df609e",
  "__tests__/InspectionsContext.test.tsx": "9dbf6e0e9a6004464db714781bcadef72811931a7771888f668fd40ca7446ce3",
  "__tests__/ChecklistForm.test.tsx": "193d4e8aca24a99ae1ed56d3a4c495c435fc1883fda586c9bba26d057351e3cb",
  "__tests__/InspectionNavigation.test.tsx": "17ce262f86597709cc6203cc978085f149540d93ce3ed467309e962b0bb5a57b",
  "__tests__/Storage.test.ts": "cd0a4d48cbbf12f23ef52d786d5b17a0167d8e3551e4561aa1d12c4df8dee7a8",
  "__tests__/AuthContext.test.tsx": "de84d801e462f1ebd2b8d82e5914ae180513e9b45d57cb0ca2c9134ce11c5489"
}
```

The local HTML artifact is omitted from the final fingerprint to avoid a circular self-reference when its documentation diff embeds this research record. The planning-stage artifact hash above remains historical.

## Latest executed follow-up handoff

115/115 Jest tests in 13 suites, TypeScript, ESLint with zero warnings/errors, formatting and 14 physical-phone check groups passed for the current shared-array/Home/API follow-ups. See ../../inspection-followup-review-results.md for current assertions/limits and the local evidence directory. Initial Home type correction and Linux timeout/Windows rerun are recorded. Current source hashes are in the run source-tested.json; no package/native/migration change was needed. User authorizes commit/push on this existing feature branch with Codex co-author.
