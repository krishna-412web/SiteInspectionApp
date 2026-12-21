# Reviewer guidelines — Site Inspection final project

Execution continuation:153/153 Jest tests in15 suites, TypeScript, zero-warning ESLint, formatting/whitespace and10 physical-phone groups passed. Nine learning-guide browser groups passed separately. See [profile-review-results.md](profile-review-results.md). Earlier NOT RUN statements below describe preparation. User now authorizes commit with Codex co-author, push and PR against main; no merge.

## Current Profile task —21 December 2026

The supplied Profile task is now implemented in source on feature/profile, based on main f53fc1e (merged inspection PR4). Identity comes from AuthContext: circular user image with initials for missing/failed images; APP card shows the actual package.json version and dummyjson.com; outlined red logout opens the existing NotificationModal style with “Log out?”, Cancel and a red Log out. Cancel/Android Back makes no session change. Confirm once calls existing signOut: Keychain token removal, common MMKV profile removal, then Context user null; RootStack chooses Login itself. Inspections and photo files remain, and the next user receives only their own owner-filtered list. No new user-profile keys, photo picker or schema/native dependency change.

Current user presentation request overrides the earlier Login practice-user footer/mockup detail: remove the DummyJSON/sample-credential footer and use Username as the username placeholder. Profile’s login-provider row stays. Preserve the user’s pre-existing staged clear-password-on-invalid-credentials behavior.

Profile verification passed153 tests/15 suites, TypeScript, zero-warning lint, formatting and10 phone groups, with9 browser groups for the guide. Native build was not needed/performed. [Executed report](profile-review-results.md) distinguishes unit/native scope and limits. Plan/research/risks: [profile](plans/profile/plan.md). User authorized co-authored commit, push and PR against main after success; no merge.

## Current reviewer feedback —21 December 2026

This new feedback supersedes the earlier Submit-only validation and unvalidated edit/blank-draft rules below. The user confirmed both decisions: keep partial drafts but reject a completely empty draft, and replace native dialogs AND save-success toasts with app-styled modals.

- Submit and Save changes require nonblank trimmed Site, an explicit Yes or No (false is valid) and at least one photo. Invalid actions must not write, update timestamps, clean saved files or navigate. Shown field errors clear only when fixed.
- Save as draft requires any real content: nonblank Site OR a selected Yes/No OR a photo. Empty/whitespace Site plus safe null plus no photos is blocked, including Save as draft from Back. Partial drafts stay supported.
- Use the same action-aware validator in ChecklistForm and before persistence writes. Saved-data structure/ownership checks remain separate; older incomplete records can still be opened and repaired.
- Replace Alert confirmations and ToastAndroid feedback with the shared custom NotificationModal. Save first; show success/cleanup warning; acknowledge with OK or Android Back before completing navigation. Cancel keeps editing. Camera explanation uses the same component; Android's actual permission popup/gallery picker stay system UI.
- Remove InspectionList outer bottom padding so its list container meets the bottom tab. Keep top/horizontal16dp and scroll clearance for the floating action. Bottom safe-area remains handled by the tab bar.
- Use arrow functions in changed/new code; do not refactor unrelated screens. Theme and48dp minimum targets remain.

Source and prepared tests are updated on feature/inspection-workflow. Jest, TypeScript/lint, builds and physical-phone verification for this revision are NOT RUN. Earlier115-test/14-phone evidence belongs to f0c56c7. Current plan/research/risks: [reviewer-improvements](plans/reviewer-improvements/plan.md). No commit/push is requested by this feedback task.


## Previous executed follow-up verification —17 December, f0c56c7

115/115 Jest tests in 13 suites, TypeScript, ESLint with zero warnings/errors, formatting and 14 physical-phone check groups passed for the current shared-array/Home/API follow-ups. Full current results, corrections and coverage limits: [inspection-followup-review-results.md](inspection-followup-review-results.md). Earlier NOT RUN statements describe preparation; previous94/25 results describe the parent revision.


Recorded 16 December 2026 from the reviewer's introduction, Start here, screen rules, must-have checklist and final-project text pasted by the user. This is the current requirements reference. The latest explicit deadline and instructions supersede earlier task summaries. These are supplied requirements, not a claim that the app implements them or that APIs were exercised.

## Current user override — remove automatic token injection

The user explicitly requested removing the Axios request interceptor after checking DummyJSON authentication requirements. The shared Axios client, timeout, login validation and friendly errors remain; no request automatically reads Keychain or adds a bearer header. This overrides the reviewer's original m6 token-injection requirement recorded below and supersedes the earlier decision to retain the interceptor. This is a user-requested exception, not reviewer approval.

Login accepts credentials and returns tokens; public product APIs do not require bearer authentication. Protected endpoints such as auth/me or auth/RESOURCE require authentication. DummyJSON also supports cookies, so removing the interceptor does not disable native cookie handling. No new protected endpoint or cookie policy is implemented. Token/profile persistence and local inspection storage remain. Official references: [auth](https://dummyjson.com/docs/auth), [resources](https://dummyjson.com/docs), [public products](https://dummyjson.com/docs/products). Updated API request-shape tests are prepared, NOT RUN pending rebuild/readiness.

## Current user override — shared inspection array (17 December 2026)

The user explicitly chose one MMKV `inspections` JSON array for all owners after discussing per-user keys versus filtering. This overrides the reviewer's original separate-key requirement below; it is a user-requested exception, not reviewer approval. Keep the original reviewer text as provenance. Current `readInspections(userId)` parses/validates the whole array and returns only matching `userId` records. Saves reread the whole array, find both `userId` and inspection `id`, and append or splice one record before writing the full array. Never write only the filtered display list.

Profile remains the common `loggedInUser` six-field JSON; accessToken remains only in Keychain. Photos remain private files in `inspection-photos/<userId>`. Logout clears session/profile only and preserves the shared inspection array and photo files. Structure/duplicate-identity checks remain separate from Submit-only required answers. Shared corruption blocks reads/saves for all owners until repaired; preserve bytes and show Retry.

Fresh-install boundary: the user will uninstall/rebuild; no migration or old per-user-key fallback is implemented. No dependency/native change is required. Prepared tests, TypeScript/lint and phone checks for this revision are NOT RUN; earlier green workflow results apply to 4aca7a0 only. See [the approved plan](plans/shared-inspection-storage/plan.md).

## Deadline and scope

Start: Tuesday 15 December 2026, Day 22. Finish before Wednesday 6 January 2027. Wednesday 6 January, Day 38, is the final demo and last submission day; nothing is planned after it. This replaces the earlier Friday 8 January / Day 40 date.

Each trainee builds their own Android-only app. At the demo, expect one small live change to demonstrate understanding. Check every screen on both an Android emulator and the developer's own phone. The mockup's Emily Johnson, Block A and counts are sample content: display the actual authenticated user and locally saved inspections.

The nine must-haves are the minimum. Extras may be added without replacing or breaking any of them, with their own feature branch and reviewed PR. Packages may be installed when needed; this permission does not mean every optional package is necessary. The daily tasks document itself has not been supplied beyond Day 22, so do not invent its later schedule.

## Screen connections and navigation

```text
Logged out
  Login
    └─ successful login → logged-in tabs, initially Home

Logged in: three bottom tabs
  HomeTab
  InspectionsTab
    └─ Inspections stack
         InspectionList
           └─ ChecklistForm { mode, id? }
  ProfileTab
```

Home's Start new inspection must switch into InspectionsTab and open ChecklistForm in new mode. List New inspection also opens new mode. In-progress rows open draft mode; submitted rows open preview. Preview's Edit opens edit mode. Submit, Save as draft and Save changes return to the inspection list.

The tab bar is visible only on Home, Inspection list and Profile. Hide it on ChecklistForm in every mode and on Login. A nested stack alone does not establish the required visibility: verify the form/tab behavior when implementing navigation. There is one ChecklistForm screen, not four separate screens.

All six public route names live in `src/preference/StaticVariables.ts` as the supplied named object:

```ts
export const ROUTES = {
  LOGIN: 'Login',
  HOME_TAB: 'HomeTab',
  INSPECTIONS_TAB: 'InspectionsTab',
  PROFILE_TAB: 'ProfileTab',
  INSPECTION_LIST: 'InspectionList',
  CHECKLIST_FORM: 'ChecklistForm',
} as const;
```

The reviewer shows `ChecklistForm: { mode: FormMode; id?: string }` inside the Inspections stack param list: new has no ID; draft/edit/preview identify an existing inspection. A stricter discriminated union may enforce that same requirement at compile time; it must not change accepted runtime behavior. The Inspections tab route and its initial list route are distinct.

## Shared layout and theme

Use the week-1 SiteCheck look and reuse `theme.ts`. Colors, text sizes and spacing come from the theme rather than literals scattered through screens.

| Rule | Required value |
| --- | --- |
| Error red | `#B91C1C` |
| Light error red | `#FEE2E2` |
| Screen padding | 16 |
| Cards | White, 1 px `#E3E7ED` border, radius 12 |
| Buttons | Height 48, radius 12 |
| Every tappable control | At least 48 × 48 |

The supplied six images in `docs/mockups/` cover five screens and their alternate states. The dark surround/phone frames are presentation, not app UI. Profile uses initials/name/email, app-info rows and a red outlined Log out action. Preserve the original mockup references and use real app metadata for the displayed version.

## Data ownership and persistence

No custom server, json-server or db.json. DummyJSON authenticates; inspection persistence belongs to the phone.

| Data | Owner / storage |
| --- | --- |
| accessToken | Keychain only; never MMKV |
| Logged-in user | MMKV; restore it with the session so reopening starts at Home |
| Inspection list | MMKV, a separate key containing each user's ID; reviewer example `inspections.1` |
| Photo bytes | Files in the app's own persistent folder |
| Inspection.photos | Paths to those photo files |
| Entered password | Temporary input for login; do not persist it |

Logout deletes only the token and saved logged-in user, then shows Login. It must not delete any user's inspection list or photo files. Closing/reopening, logging out/back in and switching users preserve data. Another user on the same phone must never see the previous user's inspections or photos. Use the current user's ID when reading/updating a record as well as when choosing its storage key.

Use `inspections.<userId>` as the documented key convention going forward. The separator is not a separate business rule: the required property is per-user isolation. Earlier notes proposed `inspections:<userId>`; no inspection storage exists yet, so changing the documented convention needs no data migration now.

The shared inspection owner must feed Home and the list consistently. Empty storage and unreadable storage are different states; preserve unreadable data and offer Retry rather than silently overwriting it with an empty list. Saved paths must remain valid after process restart; a temporary picker URI alone is insufficient.

## Types and form behavior

Keep domain types in `src/types` under the SafeTapp/Week 4 layout. The supplied record shape stays:

```ts
type FormMode = 'new' | 'draft' | 'edit' | 'preview';

type Inspection = {
  id: string;
  userId: number;
  site: string;
  safe: boolean | null;
  photos: string[];
  status: 'draft' | 'submitted';
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
};
```

IDs are generated on the phone, for example String(Date.now()); dates are ISO strings. A draft can be incomplete: empty site, safe null and photos [] are allowed.

| Mode | Entry | Editable | Actions / saving rule |
| --- | --- | --- | --- |
| new | Home/list new CTA; no ID | Yes, every field blank | Save as draft, Submit |
| draft | In-progress row with ID | Yes, exactly as last saved | Save as draft, Submit |
| edit | Preview's Edit with ID | Yes, local working copy of submitted record | Save changes |
| preview | Submitted row with ID | No | Edit |

Only Submit checks every required field: a nonblank site, an explicit Yes/No, and at least one photo. No (`false`) is valid; check for null rather than falsiness. Save as draft and Save changes never enforce those required fields.

Save or submit an existing draft by updating the same inspection ID, never by adding a duplicate. Keep createdAt; update updatedAt on every save. Set submittedAt on the first Submit only. Save changes keeps status submitted and preserves the original submittedAt. Leaving without saving leaves the saved inspection and its photos as they were.

Preview uses editable=false for text, disabled Yes/No controls, and no photo add/remove buttons. New/draft represent draft records; edit/preview open submitted records. Do not mutate the stored object/photo array while editing.

## Login and API contract

Supplied login contract: POST `https://dummyjson.com/auth/login` with `{ username, password }`. Success returns id, username, email, firstName, lastName, image and accessToken. Wrong credentials return HTTP 400. Reviewer test users: `emilys / emilyspass` and `michaelw / michaelwpass`; two accounts are needed to verify isolation. Any appropriate DummyJSON test user may be used.

Provide clear credential errors and friendly unreachable/network errors. Use one shared Axios setup that adds the token for applicable authenticated requests. Save the token securely and the non-secret user fields separately; never put the entire token-bearing login response into MMKV. Restore the session before selecting Login/Home. Do not claim a working persistent login from user data alone without the saved token.

No live auth request or library compatibility verification was performed for this documentation review. Verify APIs/package behavior during the corresponding feature work.

## Nine must-haves — Day 22 baseline

Status at source revision `a7a4078`, reviewed 16 December 2026. The app still renders the CLI starter. The folders, types and theme are preparation; **0/9 are complete**. Historical source checks are not runtime acceptance evidence.

| # | Reviewer acceptance requirement | Current evidence / remaining work |
| --- | --- | --- |
| 1 | DummyJSON login, clear errors, Keychain token, persistent session, logout clears only token/user | Not implemented; reserved Login/Token/Context folders and constants only |
| 2 | Home/Inspections/Profile tabs, stack inside Inspections, central routes | Types/constants partially prepared; InspectionsTab and named ROUTES object/nested stack still needed |
| 3 | FlashList grouped In progress/Submitted; first photo, site, Safe/Not safe and status; correct row mode | Not implemented; InspectionList folder only; missing safety answer must not be displayed as Not safe |
| 4 | One ChecklistForm supporting new/draft/edit/preview | FormMode/route contract prepared; form UI and behavior not implemented |
| 5 | Site, Yes/No, camera/gallery photos with permissions and gallery multi-select; horizontal photos; Submit-only validation | Inspection type prepared; no form, picker, persistent photos or permissions implemented |
| 6 | Shared Axios client that adds token; friendly unreachable-service errors | API folder/base URL only; Axios client and requests not implemented |
| 7 | TypeScript only, SafeTapp layout, theme.ts | Foundation partial; Inspection currently under models, required src/types move pending; exact error red pending |
| 8 | One feature branch/PR per feature, review of every PR, clear commit messages | Day 22 branch and PR #1 exist; teammate review/merge has not been verified; continuing process requirement |
| 9 | Per-user drafts/submissions/photos survive close/logout/user switches, with strict isolation | Not implemented; storage key names alone do not establish persistence/isolation |

For list rows, Safe/Not safe comes from the saved boolean; incomplete drafts retain an unanswered state. Use FlashList as required, not a substitute list component merely because earlier exercises used FlatList. Gallery must support selecting several images at once. Photos appear in a horizontal row; preview has no mutation controls. Handle blocked camera permission with a settings path and preserve gallery as an alternative.

## Day 22 setup differences (historical; Login follow-up below updates them)

| Requirement | Verified current source | Required follow-up |
| --- | --- | --- |
| Error red #B91C1C | theme.colors.danger is #DC2626; dangerSurface already #FEE2E2 | Change danger to the required red when aligning foundation code |
| Domain type under src/types | Inspection/FormMode in src/models/Inspection.ts | Move the type, update imports/docs, avoid duplicate definitions |
| Named ROUTES with INSPECTIONS_TAB | Default PAGE_* constants; no InspectionsTab | Adopt reviewer routes and update all actual callers together |
| Nested Inspections stack | MainTabParamList currently puts InspectionList directly in tabs; ChecklistForm is in RootStackParamList | Put list/form in the Inspections stack and handle tab visibility and Home→new flow |
| Real runtime UI and persistence | App.tsx still NewAppScreen; feature folders have .gitkeep | Implement and verify through feature branches, using the supplied daily tasks |

This review deliberately edits documentation only. Recording these differences does not authorize an unrequested code migration, dependency installation or full-app implementation.

## Optional work: after every must-have works

Optional upload is not on the nine-item checklist. Submitted records start Waiting to upload; when online, NetInfo triggers POST `https://dummyjson.com/posts/add`, then marks Uploaded. DummyJSON simulates saving; MMKV/files remain the authoritative data. Do not add upload state to the required base record or install NetInfo before this optional feature is chosen and designed.

Redux Toolkit is also optional: the supplied text suggests an inspections slice persisted through redux-persist and MMKV. The final sentence was cut off at “as SafeTapp d”; no missing SafeTapp details were inferred. Neither Redux nor upload is required for Day 22 or to satisfy the must-haves. Each optional feature needs its own branch and reviewed PR.

## Verification handoff

Before marking any must-have done, verify its observable behavior on Android emulator and own phone, with the two supplied users for persistence/isolation. Prioritize login restore/logout, draft round-trip, submit validation including No, same-ID updates, edit cancellation, immutable preview, multiple selected photos, blocked permission, unreadable storage and network errors. Check the tab bar only on the three main screens and Home's jump to a new form in Inspections.

At feature completion, record executed commands/device checks and evidence, update docs/memory.md and this progress table, and keep unexecuted checks clearly marked. Do not replace the reviewer's actual daily tasks with an invented timetable.

## Login task follow-up — current source, not verification

The supplied Login task has been implemented on feature/login after the baseline above. Detailed source scope and the user's storage explanation are in [login-implementation.md](login-implementation.md); test execution remains deferred in [login-testing.md](login-testing.md).

| Area | Current implementation status |
| --- | --- |
| m1 login/restore/logout | Source implemented: exact field errors, eye toggle, loading/duplicate guard, HTTP400 and no-signal states, persisted token/validated profile, logo/activity-indicator bootstrap, session-only logout; NOT RUN |
| m6 shared Axios | Client/interceptor and login response validation implemented; NOT RUN |
| m7 types/layout/theme | User/Inspection in src/types, named ROUTES and required red implemented; NOT RUN |
| m2 navigation | Authenticated tabs and initial InspectionList stack implemented; ChecklistForm, form tab visibility and Home→new flow remain later work |
| Other inspection must-haves | Not implemented; no runtime inspection records/photos or full Home/Profile layouts claimed |

Following the user's clarification, MMKV keeps the current profile JSON directly at loggedInUser and Keychain uses app account session with accessToken in its password slot. The previous per-user session-profile/pointer design is superseded. User data is whitelisted on API and storage reads/writes. Inspection keys remain untouched. These choices implement the user's requested user-ID association without saving tokens in MMKV. All must-haves remain unverified until the deferred automated/emulator/own-phone checks; no new completion count is claimed.

## User clarification: one session and startup splash

Only one user is logged in at a time: use one app-scoped Keychain token and one common MMKV profile key. The profile's id still selects that user's inspection list/photos. On startup, show logo plus an activity indicator while checking both stores; show Login/tabs only after restoration finishes. No minimum splash duration was requested. These decisions refine session/UI implementation and do not change logout retention or inspection isolation requirements. Existing development-session compatibility is handled locally; no new API or dependency is required.

## Login verification follow-up

Latest executed evidence is in [login-review-results.md](login-review-results.md):47 automated cases and17 physical-phone groups passed, with clean TypeScript/ESLint/formatting. User explicitly narrowed native verification to the phone; no emulator run is claimed. Current Login/session/client/theme source has been tested; the whole-app nine-item checklist is still incomplete because inspection/photo workflows and full screens remain later work. The historical source-only NOT RUN table above is superseded for this Login run only. Teammate PR review remains required.

## Fresh-app clarification

The user confirmed this is a fresh app: old token/profile formats need no compatibility support. getSavedUser reads and validates only the six-field profile JSON at loggedInUser; clearUser removes only that key. Removed the numeric-pointer/user.<id> migration and LEGACY_USER_PROFILE_PREFIX. Keychain keeps the same common service/account and token handler; no extra old-account check or migration is needed. Current validation, native error handling, save rollback and per-user inspection/photo retention remain. No legacy key lookup, migration or cleanup should be added for these session handlers.

Fresh-app cleanup verification:42 automated tests/static checks passed; the later user-requested basic phone repeat passed4/4 checks. Broader17-group phone evidence belongs to the earlier revision. See login-review-results.md.

## Inspection list/form implementation follow-up (17 December 2026)

The supplied detailed list/form task refines the requirements: focus/pull reads, one grouped FlashList, one local-copy form, Submit-only plain validateInspection, same-record/timestamp saves, preview/edit via setParams, guarded unsaved Back, camera/settings and gallery multi-select append with persistent per-user copies. File removal must preserve saved versions when edits are discarded: saved files are removed only after a committed save and no remaining reference; unsaved imports can be removed immediately. Optional upload/Redux remain excluded.

Source implementation and six new test suites are prepared on feature/inspection-workflow; see inspections-implementation.md and inspections-testing.md. The shared Home/list owner and all four form modes now exist in source. Every current automated/static/native verification remains NOT RUN until the user's manual rebuild and continuation. Do not increase must-have completion counts from source review alone or reuse the Login result as inspection evidence.

## Inspection workflow executed verification

Final verification:94/94 Jest tests across12 suites, TypeScript, ESLint (zero errors/warnings), Prettier and whitespace checks passed;25 physical-phone check groups passed on Samsung SM-G965U/Android10. The first nested-photo removal tap after editing Site is fixed with keyboardShouldPersistTaps="handled" on the horizontal photo scroller. User-owned settings and all5 original photo files were preserved; temporary external fixtures were removed. Finished signed out. Earlier NOT RUN records describe preparation, not the latest result. See inspections-review-results.md for the precise platform/layer limits and retained QA data. Teammate review is still required; no optional upload/Redux or other feature was added.
