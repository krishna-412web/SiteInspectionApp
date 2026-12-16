# Site Inspection app — Day 22 setup

This is the historical setup snapshot. Current source has progressed to the [Login feature](login-implementation.md); its [tests](login-testing.md) are prepared and NOT RUN. The folder tree and initial verification below describe Day 22, not a current runtime test result.

Current reviewer dates: starts Tuesday 15 December 2026 (Day 22); finish before Wednesday 6 January 2027, with the final demo/submission on Wednesday 6 January (Day 38). This supersedes the earlier Friday 8 January / Day 40 date. Read [reviewer-guidelines.md](reviewer-guidelines.md) for the current rules, nine must-haves and setup differences. Current scope: plan, folders, shared theme, Inspection type and sketches. The full app is the later goal; this setup leaves the CLI sample screen intact.

## Folder structure

Matches CoffeeApp's responsibility boundaries and casing, using only the final app's feature names:

```text
SiteInspectionApp/
├── AGENTS.md                       read docs/memory.md before work
├── App.tsx                         existing CLI starter, unchanged
├── docs/
│   ├── memory.md                   previous projects: concepts, code and reuse
│   ├── day22-setup.md               this setup and final behavior contract
│   ├── mockups/                    supplied reference images
│   └── plans/day22/                plan, risks and source research
└── src/
    ├── components/                 shared UI only when needed
    ├── handler/
    │   ├── Storage/                reserved MMKV boundary
    │   ├── Token/                  reserved Keychain boundary
    │   ├── Permission/             reserved camera permission boundary
    │   └── Photo/                  reserved persistent photo-file boundary
    ├── models/
    │   └── Inspection.ts           Inspection and FormMode types
    ├── modules/
    │   ├── Login/
    │   ├── Home/
    │   ├── InspectionList/
    │   ├── ChecklistForm/
    │   └── Profile/
    ├── preference/
    │   ├── StaticVariables.ts      route names and storage keys
    │   └── ConfigSettings.ts       DummyJSON base URL
    ├── services/
    │   ├── Api/                    reserved HTTP boundary
    │   ├── Context/                reserved shared auth/inspection ownership
    │   └── Navigation/
    │       └── types.ts            route contracts, no navigator yet
    └── theme/
        └── theme.ts               named theme export, Day 22 filename
```

Feature modules will use `index.tsx`, `style.ts` and local `components/`, `hooks/`, `types.ts` only as needed. Reserved folders have `.gitkeep` so Git retains them; they contain no stub implementations. No drawer, food/coffee screens or unused data files are copied.

## Theme reuse and palette

Import `theme` from `src/theme/theme.ts`, using the filename required by the Day 22 task. It keeps CoffeeApp's named theme export and contains colors, spacing, fonts, radius and touch-target size. Reuse Coffee's object shape and spacing/font scale; adapt SiteCheck's existing blue/grey colors and compact 12-point radii to the supplied mockups. Keep a single theme file; do not add a duplicate `Colors.ts`.

| Token | Value | Intended mockup use |
| --- | --- | --- |
| primary | `#1F4FD6` | Login, primary CTA, selected Yes/No, active navigation |
| background | `#F6F7F9` | Light screen canvas |
| card / onPrimary | `#FFFFFF` | Cards, inputs and text on primary buttons |
| text / mutedText | `#111827` / `#6B7280` | Main text / supporting text and inactive tabs |
| border | `#E3E7ED` | Card and input outlines |
| accentSurface | `#DBEAFE` | Selected choices, avatar and empty-state icon surface |
| green / greenPill | `#15803D` / `#DCFCE7` | Submitted count/badge |
| amber / amberPill | `#B45309` / `#FEF3C7` | In-progress count/badge |
| danger | Current `#DC2626`; required `#B91C1C` | Invalid fields, login error and read failure; source alignment pending |
| dangerSurface / dangerBorder | `#FEE2E2` / `#FCA5A5` | Error banner fill and border |
| photoPlaceholder | `#CBD5E1` | Photo placeholder tiles |
| disabledSurface | `#F3F4F6` | Read-only input surface |
| overlay / imageOverlay | `#11182780` / `#11182799` | Modal/photo contrast overlays |

These are design tokens adapted from SiteCheck and the visible mockups, not a claim of exact pixel/color extraction. The dark surround and phone frames belong to the presentation, not the app background. Keep 48-point touch targets and font scaling even though the scaled mockups show small controls. Theme is defined here; screens will consume it as they are built.

## Sketches and supplied mockups

The supplied images are saved as references:

- [Login: blank and wrong credentials](mockups/01-login.png)
- [Home](mockups/02-home.png)
- [Inspection list: loaded, empty and unreadable](mockups/03-inspection-list.png)
- [Checklist: new, draft, validation and blocked camera](mockups/04-checklist-form.png)
- [Checklist: blocked camera, edit submitted and preview](mockups/05-checklist-modes.png)
- [Profile: signed-in user, app information and logout](mockups/06-profile.png)

```text
Login                         Home
[SiteCheck mark]               Good morning, <firstName>     [avatar]
Log in to start inspections    [in progress count] [submitted count]
[login error if needed]        [+ Start new inspection]
Username [____________]        Recent                  See all
Password [________][eye]       [photo] Site / safety / saved time
[        Log in        ]       [Home] [Inspections] [Profile]

InspectionList                ChecklistForm
Inspections                   [Back] New / Continue / Edit / Inspection
counts                        [status/time; Submitted badge in preview]
IN PROGRESS                   [validation summary when Submit fails]
[photo] site [In progress]     Site [_______________________]
SUBMITTED                     Is the site safe? [Yes] [No]
[photo] site [Submitted]       Photos [tile][tile][tile...] →
                              [Take photo] [From gallery]
[+ New inspection]            [mode-specific fixed bottom actions]
[Home] [Inspections] [Profile]
```

List empty: document icon, No inspections yet, explanatory copy and Start your first inspection. Read failure: red error icon, explanation and Try again; never present corrupt data as successful empty storage. Blocked camera: modal with Not now/Open settings; picking from the gallery remains available. In preview, hide add/remove photo controls and disable editable fields.

The Profile mockup was supplied in a follow-up and is now saved above. Its third-tab route is `ProfileTab`, using AuthContext. The nine must-haves were subsequently supplied and are recorded in [reviewer-guidelines.md](reviewer-guidelines.md); later daily tasks have not been supplied.

### Profile mockup review

```text
Profile
[initials avatar]  <firstName lastName>
                  <email>
APP
[Version                         <app version>]
[Log in with                     dummyjson.com]
[                  Log out                    ]
[Home]              [Inspections]     [Profile]
```

Use the authenticated user's name/email and derive avatar initials from that name. The mockup does not request an editable profile photo or extra camera/gallery controls. The app-info rows show version and login provider. `1.0.0` is mockup sample content; package.json currently declares `0.0.1`. Resolve the version from maintained app metadata during screen implementation rather than hardcoding the sample or changing the app version for this mockup.

The existing `src/modules/Profile/` folder is sufficient; add its `index.tsx` and `style.ts` when implementing the screen. Reuse the reserved Context, Navigation and Token boundaries for shared user state, the tab and logout. No additional folder, placeholder screen, user model, dependency or palette token is needed for this reference update. The existing route constant now uses `ProfileTab`, matching the supplied mockup, and its computed tab type follows that value.

| Profile element | Existing theme tokens |
| --- | --- |
| Screen and cards | `background`, `card`, `border`, `radius.card` |
| Name, labels and supporting values | `text`, `mutedText`, existing font sizes |
| Initials avatar and selected Profile tab | `accentSurface`, `primary`, `radius.round` |
| Outlined Log out action | `danger` for text/icon/border, `card` for surface |
| Row spacing and interactive targets | Existing `spacing` values and `size.touchTarget` |

Logout must preserve per-user inspections and their photos. The mockup documents the intended layout; no Profile runtime UI or logout behavior is implemented by saving it.

## Data and route contracts

The supplied `Inspection` is defined without changing its field types in `src/models/Inspection.ts`: string ID, numeric userId, site string, boolean-or-null safe, photo path array, draft/submitted status, ISO createdAt/updatedAt and optional first submittedAt.

| Opened from | Params | Behavior | Buttons |
| --- | --- | --- | --- |
| New CTA on Home/list | `{ mode: 'new' }` | Blank editable draft | Save as draft, Submit |
| In-progress row | `{ mode: 'draft', id }` | Restore saved draft exactly | Save as draft, Submit |
| Preview's Edit | `{ mode: 'edit', id }` | Local editable copy of submitted record | Save changes |
| Submitted row | `{ mode: 'preview', id }` | Fully read only | Edit |

The following describes the current foundation, not completed navigation; the reviewer requires a stack inside `InspectionsTab` (see reviewer-guidelines.md). `ChecklistFormParams` requires `id` for draft/edit/preview and allows new without it. It is a discriminated TypeScript union; runtime validation of restored records/route IDs still belongs to the future feature. `MainTabs` currently takes no nested-route params; add the installed navigation library's typed nesting if later navigation needs it.

Save as draft and Save changes do not enforce required fields. Only Submit checks trimmed site, `safe !== null`, and one or more photos. An explicit No (`false`) is valid. A draft save/submit updates the same ID, not a copy. Keep createdAt unchanged and set updatedAt on each save. First Submit sets submittedAt; later edits preserve it and keep status submitted. Leaving edit without Save changes preserves saved values and photos.

## Storage and authentication ownership for later features

- DummyJSON authentication is the only required remote persistence-related operation: supplied contract is POST `https://dummyjson.com/auth/login` with username/password, HTTP 400 for wrong details, user fields and accessToken on success. Test users supplied: `emilys / emilyspass`, `michaelw / michaelwpass`. No live authentication request was made during setup.
- Keep accessToken only in Keychain under `KEYCHAIN_SERVICE`. Never save password or token in MMKV.
- Save only the non-secret logged-in user fields in MMKV under `STORAGE_KEY_USER`; use the ID for per-user data. Bootstrap must restore session before showing the appropriate screen tree.
- Store inspection JSON at `${StaticVariables.STORAGE_KEY_INSPECTIONS}.${user.id}` (for example `inspections.1`, following the reviewer's example). Never use the shared prefix alone for all users.
- Shared inspection state must feed Home and the list; two independent hook instances must not create inconsistent lists.
- Copy camera/gallery files into persistent app documents; save their paths in the inspection. Respect user/record ownership on reads and file cleanup.
- Logout clears session credentials and the current-user pointer, while preserving all users' inspection lists and photo files. Clearing app data/uninstall is different from logout and is not durable backup.
- An unreadable list needs error/Retry without overwriting saved bytes. Write failures must not be reported as a successful save.

These are contracts for later work, not implemented storage/auth/photo handlers. New dependencies and native permissions will be verified against this app's installed React Native 0.89.1 when needed; CoffeeApp uses 0.88.1, so its dependency versions/native configuration are not copied automatically.

## Day 22 completion and verification

Added reference memory, startup reading instruction, folder skeleton, shared theme, constants/config, Inspection/FormMode and route types. Saved mockups and text sketches. No runtime screen, API call, persistence, package install or lockfile/native edit is part of this setup.

Verification completed 16 December 2026 against this setup:

| Check | Result |
| --- | --- |
| `node node_modules/typescript/bin/tsc --noEmit` | PASS |
| `node node_modules/eslint/bin/eslint.js src` | PASS, no diagnostics |
| `node node_modules/prettier/bin-prettier.js --check "src/**/*.ts"` | PASS |
| Planned file presence, text endings/trailing whitespace, five mockup links and exact image copies | PASS |
| Reference source fingerprints and unchanged tracked starter/config files | PASS |
| Android/iOS builds, device checks, API requests and Jest | NOT RUN; no runtime feature was implemented |

Branch: `feature/day22-setup`. The setup was committed and published as `dfb0254`. [PR #1](https://github.com/krishna-412web/SiteInspectionApp/pull/1) targets `main` and awaits teammate review. The theme was intentionally renamed to `src/theme/theme.ts` to match the task. This documentation correction updates the earlier path references; no application code changes. Before building feature screens, validate navigation/dependency setup and use a feature PR with teammate review.

Profile reference follow-up: added `06-profile.png`, reviewed all six mockup links, reused existing folders/theme, and aligned `PAGE_PROFILE` with `ProfileTab`. The original verification table above describes the initial setup; follow-up verification is recorded in `plans/day22/research.md`.

## Latest reviewer reconciliation — documentation only

The current folder tree and types above describe what is on disk. The reviewer now requires Inspection/FormMode under `src/types`, a named ROUTES object with InspectionsTab, an Inspections stack owning InspectionList/ChecklistForm, and error red #B91C1C. Those code changes remain pending. Screen padding 16, card radius 12, button height/radius 48/12 and all tap targets at least 48 × 48 must be enforced as screens are built. The tab bar is visible only on Home, Inspection list and Profile.

FlashList with two status groups, gallery multi-select and a shared Axios client adding the token are explicit must-haves. Emulator and own-phone verification are required. Upload and Redux Toolkit persistence remain optional after all nine must-haves work. The authoritative requirements/progress table is in reviewer-guidelines.md; this refresh changes docs only and does not mark any runtime feature complete.

## Login implementation follow-up

Source now implements the login/session task on feature/login: shared token-aware Axios; User and Inspection under src/types; named ROUTES; Keychain token keyed by user ID; six-field profile at user.<id> and active ID in MMKV; conditional auth navigation; startup logo; Login states and Profile logout. Error red is aligned to #B91C1C. Home/list remain minimal destinations; ChecklistForm, inspection storage and photo workflows are not implemented. The older “pending code alignment” entries above are historical; login-implementation.md is the current file/behavior reference. Testing remains user-deferred after their manual build.

## Startup/session clarification

Current Login code now uses an app-scoped Keychain account named session and six-field User JSON directly at MMKV loggedInUser. Earlier per-user profile/pointer descriptions are historical. Per-user inspection/photo ownership is unchanged. The existing restoration screen now shows the shared logo plus ActivityIndicator until checks finish. Legacy development-session data can be read/migrated; see login-implementation.md. Testing remains deferred.
