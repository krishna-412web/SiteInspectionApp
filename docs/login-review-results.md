# Login review and test results — 16 December 2026

Latest follow-up:42 automated tests passed after fresh-app compatibility cleanup; see the final section. The47-test/17-phone-group tables below record the earlier e0c79b3 revision.

Scope: full feature/login implementation and staged/working follow-ups compared with origin/main0a74d67. Read AGENTS.md first, then reviewer guidelines, memory, setup, implementation and prepared cases. User authorized review, testing on the physical Android phone only, and PR creation if successful. No emulator testing or new native build was performed. Existing debug APK and Metro from this checkout were used; distinctive current UI and successful native storage/session behavior confirmed the active feature.

## Review outcome

No remaining blocker found in the Login feature. It follows the supplied field/error/loading/auth-gate/splash/session rules. The user-approved common Keychain token and common loggedInUser MMKV profile retain per-user inspection/photo ownership. Profile writes/restores whitelist exactly six fields; tokens/passwords never go into MMKV. Session rollback and logout do not clear inspection keys/files. Named ROUTES, src/types, theme tokens,16-point padding and48-point controls are in place. Home/InspectionList remain destination shells and Profile provides identity/logout; future inspection workflows and detailed screen completion are not claimed.

The initial lint run reported5 warnings. Removed2 unnecessary void expressions and moved3 static tab icon option objects outside TabStack's render function, using the existing CoffeeApp pattern. The final checks below ran on that revised source; no warnings were suppressed.

## Automated and static checks

| Check | Result |
| --- | --- |
| Jest, six suites | PASS —47 tests,0 failures; no timeout override |
| TypeScript --noEmit | PASS |
| ESLint on repository | PASS —0 errors,0 warnings |
| Prettier on source/tests/config | PASS; --end-of-line auto preserves the existing working-file ending styles |
| git diff --check (working and staged) | PASS |

Initial formatting invocation failed because Windows CMD doubled the quoted glob arguments. The corrected invocation used explicit file paths; no product formatting failure was inferred. Both logs are retained. No test expectation was weakened to obtain a pass. The earlier create-only records are historical; this run supersedes their NOT RUN status for the executed scope.

## Physical Android phone checks

Device: Samsung SM-G965U, Android10/API29, debug com.siteinspectionapp, serial3341395146563098. Existing Metro belongs to E:/Android/Projects/SiteInspectionApp and USB reverse8081. Baseline:1080×2220 override resolution, density420, font scale1.0. The user explicitly excluded emulator checks.

| Case | Observed result | Status |
| --- | --- | --- |
| N2a | Empty fields show exact username/password messages and remain on Login. | PASS |
| N2b | Eye toggled masked/plain synthetic text without changing the typed value. | PASS |
| N3 | Real DummyJSON rejected incorrect credentials with the generic red-box message and restored enabled retry. | PASS |
| N4 | Disabling Wi-Fi/mobile data produced the exact no-signal error; network settings restored in finally. | PASS |
| N6a | Real login opens Home with Emily from DummyJSON and removes Login. | PASS |
| N6b | Profile displays the authenticated user name/email and logout action. | PASS |
| N10a | Authenticated Home, Profile and Inspections tabs switch correctly; Inspections shows its scoped list shell. | PASS |
| N7 | Force-stopped/restarted the actual app; native saved session returns directly to Emily Home. Startup video retained for splash/Login-flash review. | PASS |
| N10b | Android Back and foreground return do not expose the removed Login route. | PASS |
| N8a | Logout removes the authenticated tab tree and returns to Login. | PASS |
| N8b | Second public test account replaces the prior profile; Michael Home/Profile contains no Emily identity. | PASS |
| N1 | After logout and actual process restart, Login remains the sole logged-out destination. | PASS |
| N5 | Recorded real login shows an in-button spinner and disabled-looking button through the request, followed by Home after rapid repeat press; exact duplicate-call/disabled-prop assertions also passed in Jest. | PASS |
| N7s | Reviewed startup recording: clipboard/tick logo, SiteCheck and rotating indicator precede Home; no Login screen is visible in the sampled recording. | PASS |
| N9a | Measured username/password/eye/login native bounds are at least48×48dp at density420. | PASS |
| N9b | At360dp logical width and font scale1.3, fields/eye remain present and Login remains reachable in the scrollable keyboard layout. Screenshots retained for visual inspection. | PASS |
| N3b | A valid username with the wrong password gives the same generic message as the nonexistent username. | PASS |

Screenshots, native XML and the real-login/startup recordings were inspected. Startup showed the clipboard/tick logo, title and rotating indicator before Home, without a visible Login screen in the recording. Time claims are limited to observed frames, not millisecond guarantees. Loading video showed the button spinner/disabled appearance; exact disabled-prop and duplicate-request assertions also passed in Jest.

The narrow-layout variant used density480 (360dp logical width), font scale1.3 and the actual keyboard. Fields/eye remained available and Login was reachable by scrolling. Original font1.0, effective density420, original size override and network states1/1 were restored and verified. Samsung's density-reset command briefly returned override560; explicitly restoring420 returned the original Physical density420 state. No lingering display override remains in final verification.

The first offline setup stopped before exercising the app because Samsung's global mobile_data flag did not change after svc data disable. Network settings were restored. One diagnostic setup retry verified Active default network:none and the actual no-signal case passed. The setup correction is not a product failure. A nonfatal ReactNoCrashSoftException about onWindowFocusChange before the React context was ready appeared during a cold start; the app continued and all cases completed. No warning suppression/product workaround was added. Whole-window UID log filtering is unsupported on this device; the current-process app log is retained rather than claiming exhaustive all-process log coverage.

## Coverage limits and cleanup

Native storage-error/rollback/corrupt-profile/legacy-migration (removed in the later fresh-app cleanup) and retained-inspection cases are exercised in the automated suite with native mocks. No inspection UI or photo workflow exists yet, so no native inspection/photo persistence claim is made. Token refresh/expiry is outside the supplied Login scope. The final-project must-have checklist remains incomplete beyond this feature; a passing Login PR is not a claim that the whole app is finished.

Finished signed out on empty Login. No app data clear, uninstall, log wipe, inspection-key deletion or photo operation occurred. Temporary recorder/XML device files created by this run were removed. Network/font/density are back to baseline; existing Metro/device remain running. No secrets/token values were copied into reports or source.

Verdict: PASS for the reviewed Login feature and the user-requested physical-phone scope.47/47 automated tests and17/17 native check groups passed. Emulator/iOS and future inspection features are outside this run. Ready for feature PR/teammate review.

Full local logs, screenshots, videos and fingerprints: `/home/bisdev/.codex/test-runs/react-native/SiteInspectionApp/20261216-123509-login-full-review`.

## Fresh-app cleanup verification

The user confirmed this is a fresh app: old token/profile formats need no compatibility support. getSavedUser reads and validates only the six-field profile JSON at loggedInUser; clearUser removes only that key. Removed the numeric-pointer/user.<id> migration and LEGACY_USER_PROFILE_PREFIX. Keychain keeps the same common service/account and token handler; no extra old-account check or migration is needed. Current validation, native error handling, save rollback and per-user inspection/photo retention remain.

Verification for this cleanup:42/42 tests in6 suites, TypeScript, ESLint (zero warnings/errors), Prettier and diff whitespace passed. Five compatibility-only cases were removed because their behavior is no longer required; remaining coverage was retained, with exact common-key cleanup and invalid scalar-profile assertions. The earlier47-test/17-phone-group report belongs to e0c79b3. No native build was performed by the agent. A later basic phone repeat passed4/4 checks; see login-review-results.md.

Logs: `/home/bisdev/.codex/test-runs/react-native/SiteInspectionApp/20261216-fresh-session-cleanup`. This follow-up stays on feature/login for the existing PR3.

## Basic physical-phone repeat before commit

The user then requested only a basic physical-phone repeat:4/4 checks passed on the Samsung SM-G965U (Android10): logged-out startup, real DummyJSON login with Home/Profile identity, restored login after an actual process restart, and logout remaining effective after another restart. Current Metro Storage source was verified to contain common-key cleanup and no legacy lookup. Settings stayed unchanged; finished signed out. No emulator, native build by the agent or broader offline/layout/two-user rerun. Existing42-test/static results remain valid for the unchanged source.

Screenshots and native XML were inspected. The final-process log repeated the previously observed nonfatal ReactNoCrashSoftException during onWindowFocusChange before the React context was ready; the app continued and all smoke assertions passed. No suppression or product change was introduced. No app data clear, uninstall, log wipe or inspection/photo operation occurred; only this run's temporary XML was removed. Evidence: `/home/bisdev/.codex/test-runs/react-native/SiteInspectionApp/20261216-152925-fresh-session-phone-smoke`.
