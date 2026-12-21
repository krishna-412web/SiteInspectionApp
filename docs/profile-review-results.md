# Profile and Login — executed verification

Verified21 December2026 on feature/profile, based on main f53fc1e (merged PR4). User authorized continued testing, then commit with Codex co-author, push and a PR against main when successful. This report supersedes the Profile preparation-only NOT RUN statements; older reports remain revision-specific.

## Automated: PASS —153 tests /15 suites

All14 existing suites retained, with Profile.test.tsx added. The full run includes Profile identity/image/initials, real shared confirmation actions, Cancel/hardware-back/duplicates/unmount, native failure/retry, Login placeholder/footer/password clearing, Context session retention/partial cleanup, real navigator two-user isolation, plus inspection storage/list/form/validation/photo/API regressions.

Final Windows Node24.12.0 commands (existing installed tooling):

```text
node node_modules/jest/bin/jest.js --runInBand --json --outputFile=node_modules/.cache/profile-jest-results.json
node node_modules/typescript/bin/tsc --noEmit
node node_modules/eslint/bin/eslint.js . --max-warnings 0
node node_modules/prettier/bin-prettier.js --check --end-of-line auto <9 changed source/test files>
git diff --check
git diff --cached --check
```

Jest153/153 in15/15 suites, TypeScript, ESLint with zero errors/warnings, scoped formatting and whitespace passed. Current core counts: Profile12, App4, Login13, AuthContext11, NotificationModal4; the remaining suites cover the full existing workflow. No assertion was deleted, timeout raised or warning suppressed to obtain a pass.

The first run was140 passed/13 failed across3 suites: new/unrun tests used findAllByType(Pressable), which did not find the memoized controls with this renderer. Existing ChecklistForm tests already locate rendered onPress/accessibility controls. Profile/App/NotificationModal tests now use those behavior selectors and still exercise the real NotificationModal actions/48dp styles. A resulting test callback shadowing warning was fixed by renaming that callback parameter. Final full run153 passed after these test-only corrections; the four runtime files are byte-identical to the start of execution. Original failure logs are retained locally.

## Physical Android: PASS —10 groups

Samsung SM-G965U, Android10/API29; installed user-built debug com.siteinspectionapp. Existing Windows Metro/reverse connection preserved. Metro's sectioned source map matched all four changed runtime files exactly. Native UI also displayed the current Username placeholder, version/provider/avatar and confirmation, establishing the running feature. No agent build, uninstall, app-data clear, emulator or iOS run.

| Case | Executed assertion | Result |
| --- | --- | --- |
| N1-login-presentation | Current Username placeholder, no practice footer; existing debug app and Windows Metro/source-map match all four runtime files. Baseline inspection count 0. | PASS |
| N2-wrong-credentials | Same real rejected-login attempt: message shown, username retained, password empty. Evidence sanitization now uses a copy before assertions. | PASS |
| N3-profile-normal | Actual DummyJSON name/email/image, package version/provider, outlined logout and all tabs; logout target at least48dp. | PASS |
| N4-confirm-cancel-back | Custom question shown; Cancel and Android Back both keep Emily/Profile and exact inspection records. | PASS |
| N5-draft-photo | UI-created No draft has one managed copy matching the harmless gallery fixture bytes; same saved ID retained for later account round-trip. | PASS |
| N6-logout-restart | Confirmed cleanup returned Login automatically and remained logged out after actual process restart; exact inspection/photo bytes retained. | PASS |
| N7-second-owner-empty | Real Michael session sees no Emily draft in list; shared array still contains Emily’s exact saved record. | PASS |
| N8-original-owner-return | Emily regains exact same draft ID/site/No/photo, opens it correctly, and her session/profile restore after another process restart. | PASS |
| N9-layout | Profile and custom confirmation remain readable at360dp/font1.3; identity/email/provider visible and logout/confirmation targets at least48dp. | PASS |
| N10-cleanup | Signed out as at start; original settings restored, external QA fixture and own UI dump removed, exact QA inspection/photo retained; no fatal app/JS errors in bounded final-process log. | PASS |

Real DummyJSON logins used the supplied emilys and michaelw test accounts. The current phone started signed out with no inspection records or app-managed inspection photos. A harmless locally generated gallery image was used to create one clearly labelled QA2112Profile draft with No and one private photo. The app-owned copy hash matched the fixture; the exact ID/fields/photo paths and file bytes survived confirmations, actual process restarts and the other owner's session. Michael's list was empty because he had no saved records in this baseline, not because any collection was deleted.

Normal Profile and the larger-font Profile/dialog screenshots were visually inspected. At360dp/font1.3, identity/email/provider and both dialog actions remained visible, with48dp minimum observed targets. Restored size1080x2220, density420 and font1.0. Final screen is Login, signed out as at start. Removed only this run's external gallery fixture and temporary UI dump; user-started Metro/device remain running. The single labelled QA draft/private copy remain because no inspection-delete UI exists. No original record/photo was modified.

Native harness diagnostics: an initial input lookup selected the visible Username label before its accessible input. The corrected lookup prioritizes content-description. Evidence sanitization initially changed the returned tree as well as the saved copy; it now redacts a separate XML copy. The already-completed rejected-login attempt was re-observed without resubmitting it. Restoring display settings returned navigation to Home, so cleanup reselected Profile before its final logout rather than assuming the previous tab remained selected. These were locator/evidence/setup corrections, not product failures. Inputs were verified before Save/login.

Bounded final-process logs had no fatal exception or new JS error. Recorded framework ReactNoCrashSoftException occurrences: 1; these are retained in private logs rather than suppressed. No clean-device-wide-log claim is made.

## Learning artifact: PASS —9 browser groups

The current Profile lesson passed ordered4-file/8-function/9-flow-step checks,5 prediction questions, avatar modes, Cancel/Escape, token/profile failure and retry, two-user retained-record model, previous validation/29-file reader, and360px/large-text bounds with zero browser page errors. This is HTML teaching-model evidence, separate from Android. Source snapshots/local links/unique IDs are checked; verification labels now link to this report. No test-file walkthrough was added.

## Coverage limits and evidence

Keychain/MMKV fault injection, image failure and rapid duplicate/unmount conditions are Jest assertions; no real secure-store corruption or forced avatar URL change was injected on the phone. Native camera/permissions, gallery multi-select and all submitted-edit variants were not repeated in this focused Profile pass; the153-test regression covers those JS paths. No optional upload/server or native dependency change was added. Version displayed is package metadata0.0.1; native versionName1.0 remains unchanged.

Local evidence (outside Git): /home/bisdev/.codex/test-runs/react-native/SiteInspectionApp/20261221-142641-profile-verification. It holds initial/final source fingerprints, first-failure/final runner JSON/logs, source-map matches, bounded native logs, sanitized hierarchies/screenshots, fixture/copy hashes and cleanup state. Tokens, passwords and raw storage dumps are not committed. Scope includes the user's already-staged personal-folder ignore and invalid-credential password clearing; no unrelated file was swept into the commit. Overall PASS for the requested Profile/Login work; commit/push/PR-main are authorized, merge is not.
