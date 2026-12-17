# Latest inspection workflow follow-ups — executed verification

Verified 17 December 2026 on feature/inspection-workflow, working tree based on4aca7a0; original workflow base main e836e2a. User authorized testing, then commit/push on success with Codex as co-author. This report supersedes preparation-only NOT RUN notes for shared storage, Home FlatList/focus and interceptor removal. Original reviewer exceptions remain explicitly user-requested, not reviewer approval.

## Automated result: PASS

115/115 tests in 13 suites passed. All12 existing suites were retained; eight existing suites were updated during development and Home.test.tsx was added. The obsolete automatic-bearer expectation was replaced with request-shape cases for no automatic header/Keychain lookup and explicit-header passthrough. Required assertions were not weakened to make tests pass.

Final commands used Windows Node24.12.0 (same version as Linux Node) against this checkout:

```text
node node_modules/jest/bin/jest.js --runInBand --json --outputFile=node_modules/.cache/si-latest-jest-results.json
node node_modules/typescript/bin/tsc --noEmit
node node_modules/eslint/bin/eslint.js . --max-warnings 0
node node_modules/prettier/bin-prettier.js --check --end-of-line auto <the 11 changed source/test files>
git diff --check
git diff --cached --check
```

TypeScript, ESLint (zero errors/warnings), changed-file formatting and whitespace passed. Coverage includes owner-filtered shared reads, whole-array append/replacement/submit, same-ID different-owner records, invalid/duplicate/corrupt storage refusal and byte preservation, write failure, immutable form copies, status/timestamps/Submit validation, photo lifecycle, context/session isolation, actual navigator focus/blur/refocus and Home ordering/four-row limit/routes/empty/error.

TypeScript found Home's error branch supplied null to ListEmptyComponent, while the installed type accepts undefined. Changed it to undefined and synchronized the assertion/guide; intended hidden empty state is unchanged. Final checks use that corrected source.

Initial Linux execution on the mounted Windows project was slow (214.89s subprocess; first form suite70.27s) and one existing form test hit its5000ms timeout. Its failure/log is retained. A single diagnostic rerun used the Windows runtime used by the app's earlier runs: all115 passed in18.39s subprocess /15.12s Jest. No timeout, warning suppression or test expectation was changed to bypass that timeout. The initial TypeScript failure and environment-dependent timeout are part of the run history, not hidden final passes.

## Physical Android result: PASS —14 groups

Samsung SM-G965U, Android10/API29, user-built debug APK installed at15:34:54. App ID com.siteinspectionapp; only the connected physical phone was used. The agent did not build, uninstall or clear data. Existing Metro/reverse connection stayed running. Metro's sectioned source map matched all three changed runtime files exactly after the Home type correction.

| Group | Executed assertion | Result |
| --- | --- | --- |
| N2-draft-validation | All three Submit errors shown; incomplete No draft saved; pre-existing submitted ddd4 preserved. | PASS |
| N2-same-draft | Saved draft reopened with exact site/No and saved again without a duplicate. | PASS |
| N2-photos-submit | Two gallery assets copied/appended; the existing draft became one submitted record and retained the original record. | PASS |
| N2-preview | Submitted preview has disabled choices, two photos and no photo mutation controls. | PASS |
| N2-edit | Save changes updates the submitted record and returns to read-only preview. | PASS |
| N3-home-refocus | Returning to Home shows the latest edited submitted row and correct counts alongside the preserved original. | PASS |
| N4-real-login-isolation | Real Michael login works after interceptor removal and neither Emily inspection is visible. | PASS |
| N4-restart | Actual app process restart restores Michael and his draft, with no Emily records. | PASS |
| N1-current-phone | Fresh user-built Android10 debug app; current Metro source matches all three changed runtime files; original record and six app photos baselined. | PASS |
| N4-logout-restart | Logout remains effective after an actual process restart. | PASS |
| N2-owner-roundtrip | Returning to Emily recovers original plus edited submission and both photos; Michael draft is hidden. | PASS |
| N2-full-array-edit | After both users own records, an Emily submitted edit leaves Michael’s draft intact and separately visible. | PASS |
| N3-home-layout | Home header/recent content remains usable at360dp/font1.3; main/See all/tab targets remain at least48dp. | PASS |
| N5-preservation-cleanup | All six original photo hashes unchanged; original submitted record preserved; actual font/density/size and button dimensions restored; final Emily list and two labelled QA records retained. | PASS |

Native assertions used ADB/UIAutomator, fresh hierarchy bounds and screenshots, not Playwright. Relevant screenshots were visually inspected. The current-user context, draft/submit/edit counts, read-only preview, two-asset gallery import, actual process restarts and real DummyJSON account switches were observed. The anonymous/protected header cases are adapter assertions only; no anonymous auth/me success is claimed.

An initial native validation assertion omitted the existing circled-info prefix; the hierarchy showed the correct three errors. Corrected the selector to check the required messages and resumed the same form. Samsung density reset returned an OEM560 override instead of the recorded420 baseline; cleanup caught it and explicitly restored420, then verified settings and original126px primary-button height. These were test/cleanup corrections, not product failures.

Bounded final-PID logs contain the previously observed nonfatal ReactNoCrashSoftException for onWindowFocusChange before the React context is ready. No fatal exception was observed; the app loaded and all native assertions passed. This framework diagnostic remains recorded rather than suppressed.

## Learning artifact result: PASS

The standalone local HTML guide passed original controls (mode tabs, search/filter, callback visibility, read progress persistence, larger text, source/diff disclosures),29 historical non-test cards/97 function sections,11 ordered current file entries, current two-user filter/same-ID edit/full-array append/logout/restart model, desktop1440px and mobile390px without horizontal page overflow, and zero browser JS errors. Screenshots were inspected. Browser verification applies to the artifact, not the Android app.

## Scope limits and cleanup

The four-row limit, corrupt shared-array retry, write/copy/delete fault injection and exact request headers are automated coverage; the phone used at most two rows for Emily. This focused follow-up did not repeat native camera permission/settings/offline scenarios or the whole earlier25-group run. No emulator/iOS result is claimed. Native cookie behavior was not reconfigured or inspected; interceptor removal concerns the application-added bearer header only.

Original submitted record ddd4 and all six original private photo hashes are unchanged. Display size1080x2220, density420 and font scale1.0 are restored; final screen is Emily's InspectionList. Two clearly labelled QA records remain because the app has no inspection-delete action: Emily QA1712NorthFinal (submitted, two new private photo copies) and Michael QA1712South (draft). No original/gallery file was deleted; only this run's temporary UI dump was removed. Existing Metro and the phone remain running.

Local evidence is outside the repository: /home/bisdev/.codex/test-runs/react-native/SiteInspectionApp/20261217-153725-shared-storage-home-api. It includes commands/status/JSON results, source-start/source-tested fingerprints, phone baseline and cleanup hashes, source-map matches, case screenshots/hierarchies and bounded logs. No token, entered password or device storage dump is committed. Overall: PASS for the requested current follow-ups; original rule exceptions and stated coverage limits remain.
