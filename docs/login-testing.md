# Login tests — executed results available

Latest mode: sync-and-run, authorized by the user after their manual build. See [login-review-results.md](login-review-results.md) for47/47 automated tests, static checks and17/17 physical-phone groups. The original preparation notes below are retained as history. The implementation request separately authorizes source/dependency/native changes; it does not override the deferred test execution. No Jest, TypeScript, lint, build, live login or device test was run. Prettier formatting and source review do not count as verification passes.

## Prepared automated suites

| Suite | Observable cases | Status |
| --- | --- | --- |
| __tests__/Login.test.tsx | Empty inputs, exact field errors/red outlines, no API on invalid input, eye toggle, preserved password, repeat taps, disabled controls/spinner, 400/offline/save errors, retry, late response, no secret logging | NOT RUN |
| __tests__/Api.test.ts | Public login payload, response whitelist/validation, current Bearer token for protected calls, no stale cached header, 400 vs connection classification | NOT RUN |
| __tests__/Token.test.ts | Common app/session credential, readable legacy numeric account, missing/invalid/false/native failure cases, idempotent deletion | NOT RUN |
| __tests__/Storage.test.ts | Six-field common-key whitelist on save/restore, corrupt profiles, legacy pointer/profile migration and identity checks, inspection-key retention | NOT RUN |
| __tests__/AuthContext.test.tsx | Persist-before-publish, complete/missing session halves, legacy-profile migration, restore errors, MMKV rollback, logout/native failure, two-user retention | NOT RUN |
| __tests__/App.test.tsx | Logo and ActivityIndicator throughout delayed Keychain read, no Login flash, direct restored Home, real navigation auth-tree transition and Profile logout | NOT RUN |

The one prior starter smoke case was replaced because App no longer renders NewAppScreen. Existing Jest infrastructure is reused; no new test framework was installed. Native storage/icons/safe area are mocked; navigation remains real in the App suite. Synthetic fixtures use example.invalid and test tokens, not saved real credentials.

After the user authorizes testing, commands from the app root are:

```text
npm test -- --runInBand
node node_modules/typescript/bin/tsc --noEmit
npm run lint
```

Run against the built/current checkout and record command exits, counts and failures. Do not infer PASS because test files exist or because old CoffeeApp tests passed. No timeout override has been applied.

## Android emulator and own-phone checks after the manual build

| Case | Steps and expected result | Status |
| --- | --- | --- |
| N1 Startup without session | Open app; only Login after logo/spinner bootstrap; no authenticated tabs | NOT RUN |
| N2 Field validation/eye | Submit blank/whitespace fields; exact red field errors and borders, no request; toggle dots/clear text without losing password | NOT RUN |
| N3 Wrong credentials | Wrong username and wrong password each show the same red-box message; editable retry state restored | NOT RUN |
| N4 Offline | Disable connectivity, submit valid-shaped fields; exact Can't reach the server message; reconnect and retry | NOT RUN |
| N5 Loading/double tap | Slow request; spinner inside button, fields/eye/button disabled; repeated tap/keyboard submit does not duplicate login | NOT RUN |
| N6 Successful login | Use emilys or michaelw from reviewer docs; actual user appears on Home/Profile; Login gone without manual navigate; Back does not expose it | NOT RUN |
| N7 Process restart | Close/reopen app without clearing app data; logo and activity indicator while checking Keychain/profile then Home; no flash of Login; the common token and validated profile both restore | NOT RUN |
| N8 Logout/relogin/user switch | Logout clears the app credential and common profile; Login only; repeat with other account and verify correct identity. Native inspection/photo retention remains to be repeated once that feature exists; automated fixtures cover scoped-key retention meanwhile | NOT RUN |
| N9 Layout/accessibility | Small/tall screen, keyboard, larger font, scroll; eye and all tap targets at least48×48; card/input/button radii/colors; logo, icons, masked input and error alerts visible | NOT RUN |
| N10 Native tabs/activity | Home/Inspections/Profile tabs only after auth; list shell in stack; rotate/background/recreate and Android Back; no native missing-module/font/fragment crash | NOT RUN |

Preserve existing app data. Do not uninstall, clear app storage or delete photos as generic setup. Record Android target/device ID and evidence separately from Jest. Authenticated Home/Inspections/Profile are intentionally limited to this login feature; full inspection workflow and detailed Profile app-info UI are not yet implemented.

## Future test run record

Before execution, refresh source/test/config fingerprints and compare any changes since this preparation. Overall status is INCOMPLETE / NOT RUN. When the user says the manual build is ready and asks to continue, reconcile the cases first, then run the automated/static and native checks with their authorization.

## Common-session follow-up cases

App's deferred Keychain test now asserts the splash ActivityIndicator is present while the promise is pending and disappears when Login appears. The common profile is stored as one JSON value; no active-pointer write is expected. Legacy development credentials/pointer-profile restoration and cleanup are prepared cases so the schema change does not unnecessarily lose an existing login. Both users' inspection keys must survive migration and logout. Native migration behavior and actual splash timing still need execution; a fast Keychain read may make the splash brief because no fixed delay is imposed. All follow-up cases are NOT RUN.

## Limited visual comparison observation

The later user request to compare Login with its mockup authorized read-only screenshots of the already foregrounded app on the connected SM-G965U. Before/after wrong-credentials screenshots were inspected, showing the new title/logo sizing, error alert icon and footer while retaining the existing input/error state. No login or other UI action was performed. This observation does not mark N2–N10 or any automated case passed; the empty hints, spinner, keyboard, startup splash, emulator and full auth flow still need the separately deferred tests. Evidence and source hashes are recorded in the visual-comparison run linked by docs/login-implementation.md.

## Executed follow-up

All six suites passed47/47 cases; TypeScript, ESLint (zero warnings/errors) and formatting passed. Physical-phone cases passed17/17 groups, including splash/loading recordings, two users, real restart/logout, offline/400,48dp controls and larger-text/keyboard layout. Only the physical phone was used per the latest instruction. The earlier NOT RUN entries are preparation history, not current results. Coverage limits and restored settings are detailed in login-review-results.md.
