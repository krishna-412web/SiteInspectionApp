# React Native learning memory: SiteCheck → NotesApp → CoffeeApp → SiteInspectionApp

## Stopwatch title uniqueness and searchable saved-time picker —31 December2026

This follow-up stays on feature/offline-tools. A saved stopwatch title must be unique for that owner after trimming leading/trailing whitespace and ignoring letter case. A different owner may reuse it; an update matching the same owner/id may retain its title. The shared validateStopwatchTitle helper runs against freshly read history before the screen pauses/saves the run, and saveStopwatchSession enforces it again against the full common array. A rejected duplicate leaves the current run, history and IDs unchanged; its inline error clears when the edited title is valid. Existing duplicate-title records remain readable without migration.

StopwatchPicker now searches its supplied current-owner sessions by trimmed case-insensitive title substring. Clear restores the existing newest-first list; no matches differs from no saved history/read error. Search resets on close/reopen or owner changes, while ordinary same-owner rerenders/refreshes retain it. Each row shows title, elapsed duration, Started at (first start) and Ended at (actual latest stop, not savedAt), with complete timestamps in its accessibility label. Rows are taller and scaled for text size; up to three filtered rows fit normally, with remaining rows scrollable. Keyboard-aware bounds, measured header/footer, safe areas, Cancel and Android Back are retained.

The selection still returns only an ID; ChecklistForm re-reads current-owner storage and copies whole seconds without modifying stopwatch history/current progress. No storage-key/schema, Redux shape, package, native configuration, API or inspection validation change is needed. See [focused plan](plans/offline-tools/stopwatch-search-plan.md). Executed verification passed366/366 Jest cases in26 suites (20 new), full TypeScript, zero-warning ESLint, eight-file formatting and Git whitespace checks. Worker self-review and parent source/caller/integration review found no remaining blocker in scope. Physical Android keyboard/date-clipping checks remain NOT RUN; mocked layout coverage is separate. See [current review](offline-tools-review-results.md). No build, device action or Git publication is performed for this follow-up.

## Android SDK build fix —30 December2026

The shared compileSdkVersion is already37. Image-picker8.3.0 hardcodes35, which fails the fbjni0.8.1 minimum compile SDK36 check. android/build.gradle now registers a finalizeDsl override for :react-native-image-picker before the React root plugin runs, using the existing shared compileSdkVersion. This survives dependency reinstalls without editing node_modules. Existing target/min SDKs, dependency versions and Kotlin compatibility settings are retained.

Verification: Windows gradlew.bat :react-native-image-picker:checkReleaseAarMetadata --console=plain and gradlew.bat app:assembleRelease --console=plain both passed. The generated APK is android/app/build/outputs/apk/release/app-release.apk. Existing AGP/Kotlin deprecation warnings remain. No installation or device/UI verification was performed for this build fix.

## Current saved-time popup and optional-duration rules —24 December2026

The latest user requests a dedicated custom FlashList selector instead of reusing NotificationModal for saved stopwatch times. Continue feature/offline-tools. New StopwatchPicker has one list, up to three visible sessions at a normal viewport, scrolling for more, themed48dp controls, large-font/short-screen bounds, Cancel/Android Back, empty/error/Retry states. NotificationModal remains confirmations and save feedback. Only current-owner saved sessions appear, newest first. Selecting re-reads the validated common collection by userId/id, copies whole elapsed seconds into the optional Hours/Minutes/Seconds inputs and never edits the stopwatch; stale/missing/corrupt/foreign selections preserve form input.

Time is optional; blank omits timeTakenSeconds, explicit0 is valid. Supplied time must be whole nonnegative hours/minutes/seconds with minutes/seconds0..59 and safe total seconds. Malformed supplied time blocks draft/Submit/edit. A draft still needs any ONE core answer: nonblank Site OR selected Yes/No OR a photo. Time alone does not count. Submit and Save changes still need all three core answers. Preview is read only; no duration appears in Home/list rows. Duration is saved as optional timeTakenSeconds and included only when present in the simulated summary.

Durable submitted/edit saves use blue information feedback when Waiting to upload; draft/acknowledged saves use success, cleanup/status-read failures use accurate warnings. Queued means upload while online and this app is open, never cloud backup or a closed-app worker. The Redux refresh facade now returns its promise and InspectionList awaits it so pull-to-refresh lasts through the read. Focus reload behavior is preserved.

The user now explicitly authorizes tests, docs, stage/commit with established Codex co-author, push and PR against main after review; no merge. This supersedes earlier no-publication and preparation-only statements below. [Current plan](plans/offline-tools/saved-time-picker-plan.md), [review/results](offline-tools-review-results.md), [interactive learning guide](offline-tools-learning-guide.html). Earlier counts and NOT RUN entries below describe their recorded source, not this final follow-up. Physical-phone checks remain separately reported; no pass is inferred from mocks or the learning simulation.

## Latest clarification — common saved/current stopwatch keys

The user clarified the storage model: one common `stopwatchSessions` JSON array, each saved record carrying `id` and `userId`, filtered only for display; updates match both fields and write the full array. No `stopwatchSessions.<userId>` keys or legacy-key fallback/migration are used in this fresh feature.

A separate common `currentStopwatch` key holds unfinished snapshots (at most one per user, each tagged with userId). Meaningful Start/Stop/title/reset actions write synchronously before Redux accepts the change; display ticks do not write. Authenticated store creation restores only that user’s current run before rendering it. Running timestamps include time while the app was killed; stopped timers stay stopped. Titles, first start, latest stop and stable run ID restore too. Account switching retains everyone’s current entry without showing another person’s progress.

Reset clears only the owner’s current entry, not saved history or other owners. A saved owner/ID is not resumed after a crash between history Save and acknowledgment/reset. Current read/write failures preserve accepted state/bytes, disable unsafe mutations and offer a reload Retry. Store disposal prevents delayed actions overwriting a later login. This supersedes the previous owner-key and transient-current design below. Both collections are retained on logout. The inspection Redux-persist pipeline, token/profile storage, upload queue and photo rules stay unchanged.

See [current-stopwatch plan](plans/offline-tools/current-stopwatch-plan.md) and the refreshed [learning guide](offline-tools-learning-guide.html). Existing staged work is preserved. Prepared app tests remain NOT RUN pending rebuild/readiness; static/browser evidence is kept separate in the testing handoff. No dependency/native/API/commit/push/PR change requested by this clarification.

## Latest user corrections — saved stopwatch sessions and row upload tags

This follow-up extends the current feature/offline-tools work without changing the user’s existing staging. See [follow-up plan](plans/offline-tools/followup-plan.md). The shared InspectionRow now shows a separate Waiting to upload/Uploaded pill for submitted records in both Home Recent and InspectionList; drafts keep only In progress. Local Submitted status remains distinct from upload state.

Stopwatch now retains an active run’s stable ID, title, first start, latest stop and elapsed milliseconds in transient Redux. Stop/Resume excludes pause gaps. Save requires a nonblank title, captures/stops a running segment, and writes a separate saved record to MMKV at stopwatchSessions.<userId> (prefix centralized in StaticVariables). A saved record contains id/userId/title/elapsedMs/startedAt/stoppedAt/savedAt. Same-ID saves update that owner’s entry rather than duplicating it. Each owner’s retained history appears in a FlatList with expandable timing/ID details on opening the screen. Corrupt history shows Retry and blocks overwriting; failed writes preserve the active title/stopped time. Reset confirms before clearing only unsaved work. Custom success acknowledgment resets the active timer after a successful write. Unsaved state still resets on logout/process restart; explicitly saved history survives, independently of inspection data and uploads.

This supersedes the initial stopwatch-only transient scope below. No new dependency, native config, API, token/profile behavior or inspection-persistence schema change is needed for this correction. Current static/browser verification and prepared-test status are recorded in the testing handoff; earlier pass counts belong to their recorded source. Jest and physical-phone execution remain pending the NetInfo rebuild/readiness. No commit/push/PR requested here.

## Current optional tools task —24 December 2026

Source is implemented on `feature/offline-tools`, based on clean main `95fdb2a` (Profile PR5 merged). The earlier153-test/10-phone result below is historical and does not verify this feature. See [plan](plans/offline-tools/plan.md), [implementation](plans/offline-tools/implementation.md), [testing handoff](plans/offline-tools/testing.md) and the separate [interactive offline-tools learning guide](offline-tools-learning-guide.html).

- A fourth More tab opens Offline dashboard and optional Stopwatch. Existing screen mockups/theme/48dp actions/four form modes remain; tabs hide on checklist and More detail screens. The user explicitly delegated tool-screen design using the current palette.
- Redux Toolkit now owns one all-user inspection array. `useInspections` is an owner-filtered selector/service facade. redux-persist whitelists records only; its guarded MMKV bridge retains the same raw `inspections` JSON-array key/format. It never writes only a filtered list or purges on logout. Auth remains in Context/Keychain/common profile storage; photos remain private files.
- Save preparation is pure; durable async saves serialize, flush and check storage errors. Failure pauses persistence, rolls back Redux and leaves editor changes/committed files intact. Corrupt bytes are preserved and exposed through Retry. Imported-photo ownership is transferred while a save is pending so unmount cannot delete committed imports; failed unmounted cleanup checks durable references and retains files if unreadable.
- Submitted saves/edits become Waiting to upload. NetInfo-confirmed internet plus active app/current session enables one serial simulated POST /posts/add summary; drafts, incomplete older submissions and other users are excluded. Success is guarded by session reference, owner/id and updatedAt revision before metadata writes; stale failures do not block newer revisions. Waiting/error retries occur on manual Retry, reconnect or foreground. No interceptor is reintroduced.
- Auth publishes a non-secret session identity in addition to its stable getter: invalidate before logout awaits; worker cleanup aborts; failed logout gets a fresh identity/restarts work. Unmounted failures cannot restore a session.
- Upload metadata never changes saved inspection history timestamps or photo paths. DummyJSON does not durably store the summary or photos; Uploaded is practice acknowledgment, not cloud backup. No app-closed/background upload service or server idempotency is claimed.
- Stopwatch uses a transient Redux slice and timestamp arithmetic, with display-only ticks while focused/active. It survives navigation/background during this authenticated store lifetime and resets at logout/process restart. No inspection field, package, audio or network request is added for the timer.
- New exact packages: RTK2.17.0, react-redux9.3.2, redux-persist6.0.0, NetInfo12.1.5. No existing package version changed. SafeTapp source was not found in the available bounded project set, so the documented RTK/persist/MMKV pattern was implemented against installed package source rather than claimed copied code.
- Plan/development/independent review/test creation and the guide are authorized. No commit/push/PR or merge is requested in this task. New NetInfo native dependency requires the developer’s Android rebuild before physical-phone testing. App Jest/native tests are prepared, NOT RUN. Static and artifact checks are recorded separately in the testing handoff.

Reviewed 16 December 2026. Latest work: [Login implementation](login-implementation.md) on `feature/login` passed the [review and testing](login-review-results.md):47 automated tests and17 physical-phone groups, with clean static checks. Historical Day 22 statements below describe their recorded revisions. The latest [reviewer guidelines](reviewer-guidelines.md) are the requirements reference; they supersede earlier setup assumptions. Read this at the start of every SiteInspectionApp task, then verify the relevant source. This file is a reference, not a claim that future features already work.

## Projects and evidence

Windows root: `E:/Android/Projects/`; WSL root: `/mnt/e/Android/Projects/`.

| Project | Reviewed revision | What it teaches |
| --- | --- | --- |
| SiteCheck | `main`, `556b3d2` | Static inspection dashboard, core components, layouts, lists and theme |
| NotesApp | `main`, `6969139` | Local CRUD, controlled forms, modes, search, Undo, refs and custom hooks |
| CoffeeApp | `week4/keep-photo`, `1c12996` | Week 4 folders, navigation, API, storage, auth, large lists and photos |
| SiteInspectionApp | Initially `main`, `3e67032` | React Native CLI starter; Day 22 foundation added in this task |

The first three projects were read as references and left unchanged. CoffeeApp already had an untracked `docs/notesapp-coffeeapp-learning-journey.html`; it was reviewed and preserved. Git history and code were consulted; no PR comparison base was supplied, so this is a source-and-recent-history review, not a full historical PR audit.

Evidence paths below are relative to each named project. Existing guides sometimes describe earlier implementations or old test runs. Current source wins when they differ. Their saved test results do not verify SiteInspectionApp.

## 1. SiteCheck: build the screen with core React Native

Read `App.tsx`, `Styles.ts` and `Theme.ts`. No feature docs directory was found; README is the CLI guide.

- A function component returns JSX. `View` groups layout, `Text` displays text, `TextInput` accepts input, `Image` displays a remote photo, and `Pressable`/`Button` expose actions.
- Flexbox uses `flexDirection`, `alignItems`, `justifyContent`, `gap` and `flex` to arrange header, stats, rows and buttons. Styling is a JavaScript object passed through `style`.
- `StyleSheet.create` keeps styles outside JSX. The named `theme` export centralizes palette, spacing, fonts, radii and sizes; `as const` keeps literal values narrow in TypeScript.
- Arrays contain the static stats and inspection data. `FlatList` receives `data`, `renderItem` and stable `keyExtractor` values rather than writing each card by hand.
- A horizontal stats list scrolls sideways. A separator component spaces inspection rows. `ListHeaderComponent` and `ListFooterComponent` compose content around a list.
- `useWindowDimensions` provides the current width. Stat card width is derived from screen width minus padding and gaps, divided by three.
- `SafeAreaProvider` and `SafeAreaView` account for system areas; `StatusBar` controls icon contrast.
- Remote images have explicit layout dimensions and `resizeMode="cover"`; rounded clipping uses `overflow: 'hidden'`.
- Press state styles and accessibility roles/labels improve buttons. Keyboard list props keep taps usable while typing.

**What was not built:** there is no real search state, login, persistence, inspection submission or camera flow. The CTA logs a message. This is a visual exercise with static data. Its nested vertical-list arrangement is historical practice, not a required architecture for the final list.

**Reuse:** blue/grey palette, white cards, green/amber status colors, shared tokens, row layout, safe areas and stable list IDs. Real final-project counts must come from saved records, not the example arrays.

## 2. NotesApp: saved data, temporary drafts and reusable components

Read `src/screens/NotesScreen/NotesScreen.tsx`, `src/hooks/useNotes.ts`, `src/components/{NoteCard,NoteEditor,NoteModal,UndoBanner}/` and `src/Themes/theme.ts`.

### Components, props and callbacks

`NotesScreen` calls `useNotes()` once, renders the collection and owns modal UI state. `NoteCard` displays a note and calls `onOpen`, `onEdit` or `onDelete`. The row does not own the saved list. `NoteEditor` receives a note, edit flag, input ref and Save/Cancel callbacks; its draft fields stay local.

Props flow down; callbacks send the user's action up to the owner. TypeScript types describe the note, props and callback arguments. Optional values use `?.` and `??` for safe access and defaults.

### State and immutable CRUD

`useState` holds the full notes array, search text and pending deletion. Functional setters read the latest array:

- Add: `[...current, newNote]` appends without mutating state.
- Edit: `current.map(...)` replaces only the matching ID and preserves identity.
- Delete: `current.filter(...)` removes the selected ID.
- Undo: copy the current array and `splice` the deleted note back at its saved index.

ID allocation reserves the pending deleted ID so adding during Undo cannot collide with restoration. Do not reuse this ascending-number algorithm blindly: Inspection IDs are strings generated on the phone.

### Controlled inputs, validation and draft ownership

`value` and `onChangeText` connect each input to component state. Editor and hook reject blank trimmed title/description. Saving returns a boolean; the screen closes the modal after an accepted save. Invalid input stays open with an error. Cancel discards the editor draft without changing saved notes.

The final inspection form deliberately has different validation: **only Submit checks required fields**. Save as draft and Save changes must allow incomplete values. Reuse the ownership pattern, not NotesApp's save validation rule.

### One modal with modes

`NoteModalState` uses `add | view | edit | delete`. One Modal swaps content rather than stacking dialogs. View uses `editable={false}`. `key={mode}` resets the editor when modes change. Delete cancellation can return to View using `returnTo`. Android modal Back calls `onRequestClose`.

The earliest 20 November design described pinning and separate detail screens. It is superseded by the 23 November single-screen design and current code: do not rebuild pinning or extra screens from the historical document.

### Derived search, effects and refs

Search trims and lowercases the query, then derives a filtered list from the full array. It matches titles only; count still uses the full collection. No results and no notes are different states. Editing/deleting uses the original collection, never a filtered index.

The four-second Undo effect returns `clearTimeout` cleanup. `useRef` stores the input instance and timer without triggering rendering. On modal show, Add waits 600 ms to focus the title; unmount cancels pending focus. The latest design says successful Save closes the modal; an older keep-open description is superseded.

`KeyboardAvoidingView`, scrolling, keyboard dismissal, accessible labels/live messages, wrapping card actions and minimum touch targets keep forms usable on narrow screens and larger fonts.

**Limit:** standalone NotesApp is in-memory only. Unmounting its owner or ending the process loses data. Calling a custom hook twice creates two independent states; a hook is not automatically shared state.

**Docs:** `docs/superpowers/specs/2026-11-23-single-screen-notes-design.md` and `2026-11-27-use-notes-and-input-focus-design.md` explain the current decisions; the 20 November spec is historical.

## 3. CoffeeApp: organize the same ideas by responsibility

| Folder | Actual examples | Responsibility |
| --- | --- | --- |
| `src/preference/` | `StaticVariables.ts`, `ConfigSettings.ts` | Route/storage/service constants and API config |
| `src/handler/` | `Storage`, `Token`, `Permission`, `Photo` | Small native/storage boundaries |
| `src/services/` | `Api`, `Context`, `Navigation` | HTTP, shared session and screen tree |
| `src/modules/` | `Login`, `Home`, `Notes`, `FoodMenu`, `Profile` | Feature UI, `index.tsx`, `style.ts`, local components/hooks/types |
| `src/components/` | `Navigation/MenuButton`, `HeaderTitle` | Components genuinely shared between features |
| `src/models/` | `data/drinks.ts`, `data/offers.ts` | Shared domain data |
| `src/theme/` | `Colors.ts` | Whole exported theme, despite the filename |

`App.tsx` delegates to navigation. Screen-specific logic stays in its module. Import native/HTTP libraries through their owner rather than repeating setup in every screen. Avoid copying unused CoffeeApp screens, static drinks, drawer or recipe behavior into the final app.

### Typed navigation: stack, tabs and drawer

Read `src/services/Navigation/{index,RootStack,TabStack,DrawerStack}.tsx` and `types.ts`.

One NavigationContainer owns navigation state. Native stack pushes screens; Back pops. Tabs switch primary sections; drawer supplies secondary destinations. Their nesting decides which header/tab bar stays visible. CoffeeApp puts detail screens above the drawer/tabs in RootStack, so they cover the tabs naturally.

`StaticVariables` contains route literals with `as const`. Param lists use computed keys; `useNavigation<...>` and `useRoute<RouteProp<...>>` check calls at compile time. Coffee routes pass `drinkId`; recipe routes pass `recipeId`. Detail reads current data by ID, handles missing records and may update its native header. Passing the ID avoids a stale duplicate of an entire record in route params.

Earlier Notes lost state when popped from the stack because its owner unmounted. MMKV later restored it on remount. Navigation alone does not persist data.

**Final adaptation:** HomeTab, InspectionsTab (with an InspectionList/ChecklistForm stack) and ProfileTab; one ChecklistForm with `{ mode: 'new' }` or `{ mode: 'draft' | 'edit' | 'preview', id }`. No drawer requirement was supplied. Day 22 defines route contracts only; navigators are not implemented yet.

### API and async operations

Read `src/services/Api/index.ts`, `types.ts`, `preference/ConfigSettings.ts`, `modules/FoodMenu/hooks/useRecipes.ts` and `modules/RecipeDetail/index.tsx`.

One `axios.create` client sets `baseURL` and a 10-second timeout. Wrappers perform GET recipe list, GET detail, POST simulated addition and POST auth login. Screens/hooks call the wrappers and keep response data in React state. `async`/`await` with try/catch/finally owns success, error and loading completion. HTTP 400 identifies rejected login; 404 identifies missing detail. Network failure needs a different user message from invalid credentials.

Types describe expected response fields but do not validate arbitrary JSON at runtime. Login checks that `accessToken` is a non-empty string. Recipe POST replies are local additions, not durable backend records.

Historical API docs show a first-page-only FlatList. Current source uses paginated FlashList; current `getRecipes` also includes a diagnostic `delay: 5000` even though an older photo guide describes removing a delay. Neither behavior belongs in final inspections, which are local.

### Request ownership, refs and lists

`useRecipes` separates initial loading, refresh, load-more and add state/errors. A synchronous busy ref blocks repeated actions before React can rerender. A request ID and mounted ref prevent late replies updating the wrong lifecycle. `useCallback` stabilizes loader callbacks used by effects. Cleanup invalidates pending work; these guards do not physically cancel HTTP requests.

Pagination follows the **server offset**, not the displayed row count: locally added rows are not server pages. `listKey` separates server IDs from local addition keys. FlashList renders rows; RefreshControl supplies the native top refresh indicator and a footer spinner handles more pages. Ionicons supplies named focused/unfocused tab and drawer icons.

Reuse appropriate loading/error/empty/retry and request-lock concepts, not server pagination for a small local inspection list.

### MMKV: ordinary app data

`src/handler/Storage/index.ts` exports one `createMMKV()` instance. Coffee `useNotes` lazily reads a JSON string and checks the decoded array and fields. An effect serializes changed notes with `JSON.stringify`; an initial reference avoids writing the restored initial value straight back. Corrupt notes fall back to a visible empty collection; writes report an error.

**Important difference:** final inspections have an explicit unreadable-storage state with Retry. Do not silently turn corruption into an empty list and then overwrite it. Coffee's `notes` key is global. The final key must include the authenticated ID, using the central prefix: `${StaticVariables.STORAGE_KEY_INSPECTIONS}.${user.id}`. The current convention follows the reviewer's inspections.1 example; earlier colon-separated notes are superseded. The storage handler is not implemented on Day 22.

### Keychain, auth context and conditional screen trees

Read `handler/Token/index.ts`, `services/Context/AuthContext.tsx`, `modules/Login/index.tsx`, `modules/Profile/index.tsx` and RootStack.

Token handler wraps `setGenericPassword`, `getGenericPassword` and `resetGenericPassword` using a named service. Login keeps the password temporary, validates missing fields, calls DummyJSON, securely saves the token, then updates context. Failed secure saving must not open the authenticated tree. `AuthProvider` restores Keychain with a startup loading state and exposes `useAuth`, `signIn` and `signOut`. RootStack renders Login or the authenticated screens from context. Logout clears Keychain before signing out; failure leaves the current session visible with an error.

**Important difference:** Coffee's LoginResponse contains only `accessToken`; its profile name/email are static sample values and its context is token-based. The final app must retain `id, username, email, firstName, lastName, image` as a separate MMKV user object. Never serialize the complete login response into MMKV: it can include tokens. Namespace inspection data by the saved user ID and never clear it on logout. Token stays in Keychain only.

Restoration consistency and token-expiry behavior need handling during the authentication feature; Day 22 does not pretend they are solved.

### Camera, gallery and persistent files

Read `handler/Permission/index.ts`, `handler/Photo/index.ts` and `modules/Profile/components/ProfilePhoto.tsx`.

`askCameraPermission` checks Android CAMERA and requests when denied. Blocked access offers `openAppSettings`; gallery remains another option. `launchCamera`/`launchImageLibrary` return cancel/error/assets states. The component uses busy/mounted refs, loading state and user-facing failures; cancellation does not replace the existing image.

A temporary picker URI is not a durable photo. `savePhoto` copies into DocumentDirectoryPath with a unique name. MMKV stores that path, not image bytes. Restore checks `exists` before displaying `file://...`. `updatePhoto` keeps the old file until the replacement copy and storage update succeed; it rolls back failed updates and removes new orphaned copies. Delete removes app-owned copies, not the original gallery image. Native packages/permissions need a rebuild, not just a Metro reload.

**Important difference:** Coffee stores one profile photo under a global key and deletes the old image on replacement. Inspections need `photos: string[]`, append/remove controls and a horizontal strip. Do not copy the single-photo replacement lifecycle: cancelling an edit must preserve all submitted photos. Delete obsolete app-owned files only when they are no longer needed by saved records. Logout never deletes inspection photos.

### Testing practiced and its limits

The projects have Jest suites for UI/hook behavior. Coffee adds API/auth/token, pagination, permission and photo tests with native mocks. TypeScript checks types; ESLint checks source rules; formatting and diff checks catch style/whitespace. Saved Android checklists and reports distinguish native behavior from JS tests. A mock cannot establish actual camera permission, file survival, keyboard or native navigation behavior.

Do not copy old passing counts into a new result. For SiteInspectionApp, see `day22-setup.md` for checks actually run for this setup. No final-project runtime feature is verified just because its source pattern worked in CoffeeApp.

## 4. Final-project contract: keep this different from historical practice

- No custom server, json-server or db.json. DummyJSON authenticates; inspections live on the phone.
- MMKV holds the logged-in user and a separate inspection list for each user. Keychain holds the token. Passwords are not persisted.
- Logging out keeps each user's drafts, submitted records and app-owned photo files. Logging back in restores that user's data.
- The supplied Profile mockup uses route `ProfileTab`: initials avatar, authenticated full name/email, app version/login-provider rows and an outlined red Log out button. Reuse the current theme and Profile module; no editable avatar is requested. Read app metadata for the real version rather than hardcoding the mockup's `1.0.0`.
- `safe` is `boolean | null`: `false` is a valid No answer, so required validation must check `safe === null`, not `!safe`.
- New starts blank. Draft opens exactly as last saved. Both allow Save as draft and Submit.
- Only Submit validates nonblank site, a Yes/No selection and at least one photo. Save as draft and Save changes never enforce these required fields.
- Saving/submitting a draft updates its existing ID. Every save updates `updatedAt`, creation time stays unchanged, and `submittedAt` is set only on first Submit.
- Edit submitted allows Save changes, keeps Submitted and preserves the first submittedAt. Unsaved edits must not mutate the saved record or its photo array/files.
- Preview disables text and Yes/No, hides photo add/remove controls, and offers Edit.
- Empty collection and read failure are separate states. Home derives counts/recent rows from the same saved inspection owner used by the list.
- One feature branch and PR per feature, every PR reviewed by a teammate, with clear commit messages. All nine must-haves are now supplied in `docs/reviewer-guidelines.md`; later daily tasks have not been provided.
- Final demo/submission is Wednesday 6 January 2027 (Day 38), replacing Friday 8 January. Android only; verify every screen on emulator and own phone.
- Reviewer-specific requirements include FlashList grouping, gallery multi-select, one Axios client adding the token, named ROUTES including InspectionsTab, domain types in src/types, error red #B91C1C and light red #FEE2E2. Existing foundation differences are recorded in the reviewer guidelines; they are not silently implemented by this review.
- Upload with NetInfo and Redux Toolkit persistence are optional only after all must-haves work. The supplied Redux sentence is truncated; do not infer its missing details.

## 5. Day 22 foundation and reading order

1. `docs/reviewer-guidelines.md`, then `docs/day22-setup.md`: current requirements/progress, followed by the actual Day 22 folder map, palette and sketches.
2. `src/theme/theme.ts`: the task-required filename, using Coffee's named theme shape with SiteCheck-inspired final-project colors and compact card/input radii.
3. `src/preference/{StaticVariables,ConfigSettings}.ts`: routes, storage names, Keychain service and DummyJSON base URL.
4. `src/types/Inspection.ts` and `src/types/User.ts`: current domain contracts and shared validated user whitelist; the Inspection move was completed in the Login feature.
5. `src/services/Navigation/types.ts`: typed tabs/root and a discriminated form route requiring ID outside new mode.
6. `docs/mockups/`: the six supplied reference screenshots, including the later Profile mockup. These are mockups, not screenshots of implemented screens.

The theme was intentionally renamed to `theme.ts` to match the Day 22 task. CoffeeApp still uses `Colors.ts`; references in its learning history above describe that project.

Reserved module/handler/service folders use `.gitkeep` until their feature is implemented. The CLI starter App remains unchanged. No navigation/auth/storage/photo dependency has been installed by this task. Do not say that a reserved folder implements its feature.

## 6. Focused guides to revisit

In CoffeeApp `docs/`: `day11-12.md`, `bottom-tabs.md`, `root-stack-drawer.md`, `notes-sync-and-coffee-ui.md`, `food-menu.md`, `api-and-axios-guide.html`, `day17-storage-login-guide.html`, `day18-lists-and-icons-guide.html`, `day19-profile-photo-learning-guide.html`, `day20-keep-photo-learning-guide.html`, `notesapp-coffeeapp-learning-journey.html` and `manual-test-plan.md`.

Use these to explain what/how/why, then trace current code. Check the guide's revision and verification date before repeating its claims. Update this memory after each implemented final-project feature, recording what changed, what was reused, and what was actually checked.

## 7. Work completed so far and reviewer reconciliation

Published branch: `feature/day22-setup`. Commits: `dfb0254` foundation and learning docs; `db8ecc3` theme.ts documentation correction; `a7a4078` Profile mockup/docs and ProfileTab constant. PR #1: https://github.com/krishna-412web/SiteInspectionApp/pull/1. Review/merge completion has not been checked in this documentation review.

Completed foundation: CoffeeApp-style folders; shared theme.ts; constants/base URL; Inspection/FormMode and initial route types; six reference images covering all five screens; setup/plan/risk/research notes; and startup instructions to consult memory. Earlier static checks passed at their recorded revisions. App.tsx still shows the CLI starter; the reserved handlers/services/modules do not implement their features. No runtime must-have is complete: 0/9.

This follow-up records the reviewer rules in docs/reviewer-guidelines.md, corrects the deadline and planned per-user key example, and lists required code alignment without changing code. Pending differences include #B91C1C error red, src/types, named ROUTES/InspectionsTab and the nested navigation structure. No new app tests, package installs, commits or pushes were performed for this docs-only review.

## 8. Login feature — implemented source, testing deferred

The Day 22 and reviewer-doc work is now merged into main (base 0a74d67). Branch feature/login contains the requested login implementation. App delegates to Navigation; AuthContext restores a token and validated MMKV profile under a logo-and-activity-indicator startup splash and chooses Login or tabs. Login has reviewer field errors, eye toggle, loading lock, wrong-credential/no-signal boxes and public DummyJSON POST. A shared Axios interceptor reads the current token for protected requests.

Keychain's account is `session` and password slot is accessToken under the app service. MMKV stores only User's six profile fields directly at `loggedInUser`; no active-ID pointer or new per-user profile keys are used. save/read both use getUser to reject invalid records and strip extra fields. Login publishes the user only after saving; logout removes only current credential/common profile, preserving all inspection keys/photos. Native storage and real persistence remain unverified until testing.

Named ROUTES, src/types and error red #B91C1C are now implemented. Authenticated tabs and the initial Inspections stack exist; Home/list are minimal shells and Profile has real identity/logout only. Full Home/list/form/inspection storage/photos are later work. No optional upload/Redux was added.

See docs/login-implementation.md for exact file scope and what/how/why; docs/plans/login for the plan/research; docs/login-testing.md for prepared coverage and manual build handoff. Dependencies were installed and source was formatted/reviewed. Per the user, all tests, type/lint checks, app builds and device actions are NOT RUN until they manually build and authorize continuation. Do not turn source completion into a passed must-have or copy old test counts. No commit/push/PR is authorized by this feature request.

## 9. Startup splash and common session names

Latest user clarification: show logo plus ActivityIndicator while the app checks the token/profile, and keep just one common session because only one user signs in at a time. RootStack's existing restore screen now supplies the spinner; it is not a new route and uses no fixed timer. Native/app-launch tests remain deferred.

Current storage: Keychain service siteinspectionapp.auth, account session, token string; MMKV loggedInUser contains the six-field User JSON directly. getToken returns string/null; saveToken takes only the token. AuthContext and Axios use the updated signatures. save order/rollback and session-only logout remain. Earlier user.<id>/pointer descriptions belong to the first login revision and are superseded.

Historical compatibility decision, superseded by section 11: the published development session remained readable: legacy numeric Keychain accounts are read under the same service, and the old active pointer/profile is migrated on restore. Only the referenced legacy user profile is removed. Inspection lists remain inspections.<userId> and photo ownership remains per user. Common session naming must never be copied to inspection data. Prepared tests/docs were synchronized; tests/static checks/builds/device actions were not run. This follow-up is uncommitted/unpushed on feature/login.

Logo detail: Brand now combines the existing clipboard-outline and checkmark icons to match the supplied login mockup. The white tick is shared by Login and the startup splash; theme tokens and the existing icon dependency are reused. This visual change is not device-verified; test execution remains deferred.

Login visual comparison: reviewed the saved mockup against the already-open wrong-credentials screen on the connected SM-G965U. Updated intro positioning/group spacing, semantic brand/title/icon sizes, error icon/text alignment, placeholder hints and full practice-user footer. Actual user-entered text/state was preserved, and the refreshed screen was visually observed. No taps/submissions/builds or formal tests were run. Login behavior/session storage are unchanged; both Login and splash reuse the resized shared Brand. See docs/login-implementation.md for the comparison and evidence path.

## 10. Login review/testing completed

The user authorized continuation and limited native testing to the connected physical Android phone. Full origin/main→feature/login plus staged work was reviewed against AGENTS/reviewer rules.47/47 Jest tests in6 suites, TypeScript, lint with no warnings/errors, formatting and diff whitespace passed.17 phone groups passed, including real two-user auth, offline/400, eye/field errors, loading/startup videos, restart/session/logout, tabs/Back,48dp target bounds and narrow360dp/font1.3 keyboard scrolling. Network/font/density were restored; final state is signed out on empty Login. Earlier deferred/preparation statements are historical. See docs/login-review-results.md for native mock coverage limits and the nonfatal framework cold-start diagnostic. Feature PR creation and local teaching artifact are now explicitly authorized if checks pass; do not merge without a separate request.

## 11. Fresh-app session handlers

The user confirmed this is a fresh app: old token/profile formats need no compatibility support. getSavedUser reads and validates only the six-field profile JSON at loggedInUser; clearUser removes only that key. Removed the numeric-pointer/user.<id> migration and LEGACY_USER_PROFILE_PREFIX. Keychain keeps the same common service/account and token handler; no extra old-account check or migration is needed. Current validation, native error handling, save rollback and per-user inspection/photo retention remain.

Verification for this cleanup:42/42 tests in6 suites, TypeScript, ESLint (zero warnings/errors), Prettier and diff whitespace passed. Five compatibility-only cases were removed because their behavior is no longer required; remaining coverage was retained, with exact common-key cleanup and invalid scalar-profile assertions. The earlier47-test/17-phone-group report belongs to e0c79b3. No native build was performed by the agent. A later basic phone repeat passed4/4 checks; see login-review-results.md.

The user then requested only a basic physical-phone repeat:4/4 checks passed on the Samsung SM-G965U (Android10): logged-out startup, real DummyJSON login with Home/Profile identity, restored login after an actual process restart, and logout remaining effective after another restart. Current Metro Storage source was verified to contain common-key cleanup and no legacy lookup. Settings stayed unchanged; finished signed out. No emulator, native build by the agent or broader offline/layout/two-user rerun. Existing42-test/static results remain valid for the unchanged source. The user authorized committing/pushing these changes, including the staged learning guide, to the existing feature branch.

## 12. Inspection workflow — source complete, verification deferred (17 December 2026)

Login PR3 is merged into main e836e2a. New branch feature/inspection-workflow implements the coupled list/form task: per-user inspections.<id> persistence and shared useInspections; grouped FlashList loaded/empty/error/refresh states; one ChecklistForm with new/draft/edit/preview; Submit-only validation; same-ID saves/timestamps; real Home counts/recent/new entries; hidden form tabs and back prompts. Photo imports copy ALL camera/gallery assets into app documents/inspection-photos/<userId>; selectionLimit0 appends. Saved-photo removal is deferred until a successful save so discarding edits preserves the submitted version/files; unsaved copies can be deleted immediately. No session legacy compatibility, server, optional upload or Redux.

Reused the existing MMKV, domain/route types, theme palette and CoffeeApp permission/filesystem patterns. Added FlashList2.3.3, image-picker8.3.0, permissions5.7.1 and filesystem2.41.0 plus Android CAMERA/optional hardware. Existing dependency versions stayed fixed; pre-existing Navigation peer warnings are recorded. Current profile/token/logout code unchanged. Filesystem cleanup only targets managed current-user copies, never originals or saved photos still referenced by another inspection.

The user requested planning, full dev/source review and test creation ONLY before their manual rebuild. Six new Jest suites and native boundary mocks are prepared; all Jest/type/lint/build/device cases are NOT RUN for this revision. Formatting and source/whitespace review are separate. Earlier Login passes are historical, not evidence for inspections. Read inspections-implementation.md, inspections-testing.md and plans/inspections before continuing; wait for explicit readiness/authorization to execute tests. No new commit/push/PR requested in this task.

## 13. Inspection workflow verified —17 December2026

Final verification:94/94 Jest tests across12 suites, TypeScript, ESLint (zero errors/warnings), Prettier and whitespace checks passed;25 physical-phone check groups passed on Samsung SM-G965U/Android10. The first nested-photo removal tap after editing Site is fixed with keyboardShouldPersistTaps="handled" on the horizontal photo scroller. User-owned settings and all5 original photo files were preserved; temporary external fixtures were removed. Finished signed out. Earlier NOT RUN records describe preparation, not the latest result. New report: docs/inspections-review-results.md. Native camera capture, multi-select append, photo cleanup/cancel, all form modes, Back choices, restart, both users and keyboard/touch bounds were observed. Fault injection/corrupt-storage/first-denial coverage remains automated as documented. Two labelled QA records persist; source code still uses only per-user MMKV/files, unchanged session/token/API contracts. The user now authorized PR creation against main after passing checks and a local non-test teaching guide after PR creation. Do not merge without a separate request.

## 14. Shared inspection array — current source, verification deferred

Latest user instruction changes inspection storage to one common `inspections` JSON array containing all owners. This explicitly overrides the original reviewer's separate-key rule; do not claim reviewer approval. The shared-storage changes continue on feature/inspection-workflow from 4aca7a0, as requested by the user. User will uninstall/rebuild this fresh app: no migration, old-key lookup, dependency/native change or compatibility layer is needed.

handler/Inspection now has private readSavedInspections for full-array parsing/schema/unique-(userId,id) checks. Public readInspections(userId) validates the current owner and filters the array before returning it to Home/list/context/form/photo-reference cleanup. persistInspection rejects an incoming wrong owner, rereads the entire fresh collection, finds both owner and inspection ID, and pushes a new record or splices exactly one existing index. It writes the entire array to inspections, preserving other owners and same-ID records under different owners. Status/timestamps/Submit-only required-field validation stay unchanged. Shared corruption produces Retry without dropping/overwriting bytes.

Profile remains six-field loggedInUser; token remains Keychain under the common service/account. DummyJSON authenticates at login; local shape checks do not authenticate accounts. Session restore remains local. Photo files remain inspection-photos/<userId>, with paths in records and managed current-user deletion. Logout keeps all inspections/files. Screens, context signatures, route modes, theme and native modules are unchanged.

Six existing suites were updated; new regressions cover one-array preservation, same-ID/different-owner edits, forged ownership, guessed edits, shared corruption/duplicate identity, write failures, context copy/remount, integrated form/navigation and session restore/logout. Tests, types/lint, native/device checks and builds are NOT RUN for this changed format. Earlier 94 tests/25 phone groups describe 4aca7a0 only. Formatting/source/whitespace review is separate. Do not uninstall, build or run tests before the user requests continuation after their rebuild.

Approved plan/research/risks: docs/plans/shared-inspection-storage. Current implementation/testing handoff: docs/inspections-implementation.md and docs/inspections-testing.md. Local teaching artifact docs/inspections-learning-guide.html explains the combined array, findIndex/splice/full writes, per-user filtering and the unchanged profile/token/photo boundaries; its original PR4 walkthrough is labelled historical. No commit, push or new PR is requested for this task.

## 15. Home FlatList and focus lifecycle — current source, verification deferred

Continuing on feature/inspection-workflow, the user requested FlatList on Home and fresh data on Home/InspectionList focus, plus an explanation of the request interceptor. Re-read AGENTS/reviewer override/memory/setup and current source. Home's ScrollView/map is now one FlatList with the existing greeting/counts/actions/Recent in its header, four newest inspection rows via renderItem, stable ID keys and the normal empty message in ListEmptyComponent. Read errors hide rows and the normal empty prompt while keeping Retry. Theme/styles and all entry routes remain reused.

Both screens already used useFocusEffect(useCallback(refresh,[refresh])). Verified installed navigation source subscribes to focus/blur and removes listeners on unmount; the current synchronous MMKV read needs no blur cancellation or duplicate listeners. Preserve that approach: refresh when focused, including tab/form return. InspectionList source need not change. Home.test.tsx prepares list/header/routes/empty/error coverage; real navigator tests prepare blur/refocus, saved data changes, owner scoping and repaired-storage retry.

Keep the shared Axios request interceptor because reviewer m6 requires token injection. It reads the current Keychain token for non-login requests, skips login, and is not involved in local inspection persistence. Only login is currently called by app runtime; no protected API feature, response interceptor or refresh-token flow was added. Existing API boundary tests remain.

The staged shared-array work is preserved. Plan/research/risks follow-up is under docs/plans/inspections; implementation/testing/learning notes are updated. No app tests, TypeScript/lint, native build, device actions, commit or push were run/requested. Continue with the user's manual rebuild/readiness boundary; formatting/source/whitespace review is separate from passing tests.

## 16. Axios request interceptor removed — current source, verification deferred

Latest user instruction explicitly removes automatic bearer injection, superseding section15's decision to retain it. Same branch feature/inspection-workflow; preserve staged shared-array/Home work. services/Api now has only shared Axios configuration, login request/validated response and friendly error helpers; getToken import/interceptor registration are removed. Keychain token save/read/logout and MMKV profile/session restoration remain existing behavior. No runtime protected API call exists; inspections/photos stay local.

Verified official DummyJSON auth/docs/products before editing: login needs credentials and returns tokens, public resources need no bearer header, protected auth/me/auth/RESOURCE requests need authentication. Saving a token in Keychain does not attach it to Axios. DummyJSON also supports auth cookies; installed RN XHR defaults credentials on and Axios leaves that default unless configured. This removal stops application-added Authorization headers, not native cookie handling. No cookie policy change, actual device-cookie check, live login or API probe was performed. Reference URLs are recorded in reviewer/implementation notes.

User choice explicitly overrides original reviewer m6 automatic token-injection requirement; do not claim reviewer approval. Api.test keeps login/body/validation/error coverage and prepares no-Keychain/no-automatic-header cases for public/protected URLs plus explicit caller-header passthrough. Mocks inspect request shape, not whether auth/me works anonymously. Tests/type/lint/build/device checks remain NOT RUN pending user rebuild/readiness. Formatting/source/whitespace/artifact checks are preparation only. Learning guide, implementation/testing notes and current requirement override updated; no commit/push/PR action.

## 17. Latest workflow follow-ups verified —17 December2026

User authorized current testing, then commit/push with Codex as co-author on feature/inspection-workflow. 115/115 Jest tests in 13 suites, TypeScript, ESLint with zero warnings/errors, formatting and 14 physical-phone check groups passed for the current shared-array/Home/API follow-ups. The new report docs/inspection-followup-review-results.md supersedes pending results in sections14–16. Home's ListEmptyComponent uses undefined (not null) in the error branch to match installed types; the assertion/guide reflect this. No other new runtime correction was needed.

Final Jest used the verified Windows Node24.12 runtime:115 cases/13 suites passed. Initial Linux mounted-drive run timed out in one existing form case; the single diagnostic Windows rerun passed without changing timeouts or weakening assertions. Native source freshness was proved from the sectioned Metro source map. Physical SM-G965U/API29 checks covered draft round-trip/No/validation, two gallery assets, submission/preview/edit, Home focus/counts, real two-user login/logout/restart, one owner editing while the other's record remains,360dp/font1.3 and original-data preservation. All6 original photo hashes and submitted ddd4 remained. Display size/density/font restored, final Emily InspectionList. Retained only two labelled QA inspections and two new private copies; no inspection-delete UI exists. Metro was preserved.

Bounded native logs retain the known nonfatal ReactNoCrashSoftException at startup; no fatal exception observed. Header/no-Keychain behavior, corruption/fault injection and exact four-row cap are automated assertions; native cookies, camera/offline/settings were not rerun for this focused JS follow-up. The guide's current model, file order, controls and desktop/mobile layouts passed with zero browser JS errors. Evidence/fingerprints and diagnostic retries are recorded in the report. Shared-array and no-interceptor choices remain explicit user overrides to the original reviewer rules; no new PR or merge is requested.

## 18. Reviewer improvements —21 December2026, source/tests prepared

Reviewed session, AGENTS, reviewer rules, memory/setup and current f0c56c7 source on feature/inspection-workflow. Previous115 tests/14 phone groups remain historical. Latest reviewer requires validation on submitted edits too and no totally empty draft. User confirmed: partial drafts remain allowed; native dialogs AND save-success toasts become custom modals. This supersedes earlier Submit-only/edit-unvalidated/blank-draft rules.

validateInspection now accepts optional action(default submit): submit/edit require trimmed nonblank Site, explicit Yes/No and a photo; draft requires any Site/answer/photo, with No counting as content. UI and persistInspection both reuse it. Structural reads still accept schema-valid older incomplete records for repair. Invalid saves cannot write, change timestamps, clean saved files or navigate. Existing shown errors are recomputed by attempted action and clear only when fixed.

New NotificationModal extracts the existing themed camera dialog and supplies scrollable custom confirmations/busy/success/warnings with48dp actions. ChecklistForm owns notification state plus a current ref to consume actions once. Save writes first, updates baseline/photos, then keeps save locked until OK or modal Android Back finishes list/preview/original Back navigation. Confirmation cancel/Back keeps editing; late Back cannot replace active feedback. Native Alert/ToastAndroid calls are removed from app source; OS permission and picker UI remain native. Photo import/discard/reference-safe cleanup stays.

InspectionList removes only outer bottom padding, preserving top/horizontal16dp, safe edges top/left/right and internal floating-button row clearance. Gap cause is static evidence, not a new phone observation. Arrow functions apply to changed/new code only. Domain/form/list/navigation tests and new NotificationModal tests are prepared; Jest/type/lint/build/device checks are NOT RUN for this revision. No dependency/API/session/storage-schema change, commit or push. Plan/research/risks under docs/plans/reviewer-improvements; implementation/testing notes and local inspections-learning-guide.html updated, with a source-ordered current walkthrough and SafeArea/usePreventRemove/old-toast→new-modal lesson.


## 19. Profile, confirmed logout and Login presentation —21 December2026

Re-read AGENTS, reviewer guidelines, historical setup, memory and current sources/mockup06. Inspection workflow PR4 is merged into main f53fc1e; created feature/profile for this task. Existing staged .gitignore personal-folder ignore and Login’s HTTP400 password clearing belong to the user and remain intact; no staging/commit/push requested.

Profile now shows Context identity with circular remote avatar or uppercase initials (also on image load failure); a changed image URI can load again. The APP card displays actual package.json version0.0.1 and dummyjson.com; it uses the existing theme/card/48dp tokens and top/left/right safe edges. No editable avatar/photo persistence was added.

The outlined logout action opens the same NotificationModal used by ChecklistForm/camera explanations. Cancel or modal Android Back keeps the session. Confirmation state renders the dialog while a synchronous ref consumes its result once; busy/mounted guards preserve async failure/retry/unmount behavior. Confirm invokes unchanged signOut -> clearToken -> clearUser -> Context user null -> RootStack Login. Neither Profile nor logout deletes inspection JSON/files. Existing shared owner-filtered reads and user-keyed InspectionsProvider isolate the next account. Native stores are separate: if profile deletion fails after token clear, report failure and keep visible Context identity until retry/restart; do not claim atomic cleanup.

Login removes its practice-user/footer credentials and unused style; Username is its placeholder. Retain the user’s staged invalid-credential password clearing, other errors/loading/masking/field validation and API/session contracts. Changed component/handlers use arrows.

Prepared new Profile.test plus updated Login/App/AuthContext suites cover image fallback, confirmation/cancel/hardware Back, duplicate/stale/unmounted callbacks, pending/error/retry, profile-remove failure, session-only cleanup and a first-user UI-created draft/photo retained through a second-user empty-list check and first-user return. App Jest/type/lint/build/physical-phone checks are NOT RUN for this task; earlier pass counts remain historical. Plan/research/risks are in docs/plans/profile. Updated inspections-learning-guide.html adds a current Profile/Login code walkthrough in Git file order/functions in source order (no test-file walkthrough), interactive logout/owner-isolation/failure flow, prediction questions and the prior-concept recap. Browser artifact checks are separate from Android execution.


## 20. Profile verified —21 December2026; commit/PR authorized

The user requested continued testing and, if successful, commit with Codex co-author, push and PR against main. Current feature/profile source passed153/153 tests across15 suites, semantic TypeScript, ESLint with zero warnings/errors, formatting and whitespace. First run140/153 exposed memoized Pressable type selectors in Profile/App/NotificationModal tests; replaced only selectors with rendered onPress/accessibility predicates already used by ChecklistForm, then fixed a test callback shadow warning. No runtime change or assertion weakening/timeout increase. All14 existing suites retained plus new Profile.

Ten physical-phone groups passed on the existing Samsung SM-G965U/API29 debug app. Current Metro source map matched all4 runtime files. Native checks observed current Login/footer/placeholder, real wrong-credential password clearing, real Profile identity/image/version/provider, custom confirmation/Cancel/Android Back, a draft/photo made through UI, confirmed logout and process restart, Michael empty-list isolation, Emily exact-record/photo return and authenticated restart,360dp/font1.3 usability, original settings and signed-out cleanup. Baseline had no inspection records/photos. Retained one labelled QA2112Profile draft and its one private copy; removed only the external generated fixture and own temporary UI dump. No build/uninstall/data clear, emulator or user-Metro shutdown. Failure injection/avatar failure remain unit coverage, not native claims.

Updated docs/profile-review-results.md records limits, input/evidence harness corrections and native logs. Current local run: /home/bisdev/.codex/test-runs/react-native/SiteInspectionApp/20261221-142641-profile-verification. Nine browser groups passed the guide's current Profile flow/old controls with zero page errors. Learning-guide status now points to executed results. Commit scope includes the already-staged .gitignore personal-folder rule and password clear. The user authorized publication/PR against main after these passing checks; no merge authorized. Earlier preparation-only results remain historical.
