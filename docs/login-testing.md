# Login tests — prepared, NOT RUN

Mode: create/sync-only, per the user's instruction to build manually and authorize testing later. The implementation request separately authorizes source/dependency/native changes; it does not override the deferred test execution. No Jest, TypeScript, lint, build, live login or device test was run. Prettier formatting and source review do not count as verification passes.

## Prepared automated suites

| Suite | Observable cases | Status |
| --- | --- | --- |
| __tests__/Login.test.tsx | Empty inputs, exact field errors/red outlines, no API on invalid input, eye toggle, preserved password, repeat taps, disabled controls/spinner, 400/offline/save errors, retry, late response, no secret logging | NOT RUN |
| __tests__/Api.test.ts | Public login payload, response whitelist/validation, current Bearer token for protected calls, no stale cached header, 400 vs connection classification | NOT RUN |
| __tests__/Token.test.ts | User-ID credential namespace, missing/invalid/false/native failure cases, idempotent deletion | NOT RUN |
| __tests__/Storage.test.ts | Six-field whitelist on save/restore, active pointer order, corrupt/mismatched profile, partial profile cleanup, retention of inspection keys/other profiles | NOT RUN |
| __tests__/AuthContext.test.tsx | Persist-before-publish, matched/missing/mismatched pairs, restore errors, MMKV rollback, logout/native failure, two-user retention | NOT RUN |
| __tests__/App.test.tsx | Logo during delayed Keychain read, no Login flash, direct restored Home, real navigation auth-tree transition and Profile logout | NOT RUN |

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
| N1 Startup without session | Open app; only Login after plain-logo bootstrap; no authenticated tabs | NOT RUN |
| N2 Field validation/eye | Submit blank/whitespace fields; exact red field errors and borders, no request; toggle dots/clear text without losing password | NOT RUN |
| N3 Wrong credentials | Wrong username and wrong password each show the same red-box message; editable retry state restored | NOT RUN |
| N4 Offline | Disable connectivity, submit valid-shaped fields; exact Can't reach the server message; reconnect and retry | NOT RUN |
| N5 Loading/double tap | Slow request; spinner inside button, fields/eye/button disabled; repeated tap/keyboard submit does not duplicate login | NOT RUN |
| N6 Successful login | Use emilys or michaelw from reviewer docs; actual user appears on Home/Profile; Login gone without manual navigate; Back does not expose it | NOT RUN |
| N7 Process restart | Close/reopen app without clearing app data; logo while reading Keychain then Home; no flash of Login; native token and active profile IDs match | NOT RUN |
| N8 Logout/relogin/user switch | Logout clears current credential/profile/pointer; Login only; repeat with other account and verify correct identity. Native inspection/photo retention remains to be repeated once that feature exists; automated fixtures cover scoped-key retention meanwhile | NOT RUN |
| N9 Layout/accessibility | Small/tall screen, keyboard, larger font, scroll; eye and all tap targets at least48×48; card/input/button radii/colors; logo, icons, masked input and error alerts visible | NOT RUN |
| N10 Native tabs/activity | Home/Inspections/Profile tabs only after auth; list shell in stack; rotate/background/recreate and Android Back; no native missing-module/font/fragment crash | NOT RUN |

Preserve existing app data. Do not uninstall, clear app storage or delete photos as generic setup. Record Android target/device ID and evidence separately from Jest. Authenticated Home/Inspections/Profile are intentionally limited to this login feature; full inspection workflow and detailed Profile app-info UI are not yet implemented.

## Future test run record

Before execution, refresh source/test/config fingerprints and compare any changes since this preparation. Overall status is INCOMPLETE / NOT RUN. When the user says the manual build is ready and asks to continue, reconcile the cases first, then run the automated/static and native checks with their authorization.
