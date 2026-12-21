# Reviewer improvements — validation, modal feedback and list spacing

Status: APPROVED for plan/dev/review/test creation/artifact by the user's current request. Draft rule explicitly confirmed: block only completely empty drafts; partial drafts stay valid. Modal scope explicitly confirmed: replace native dialogs AND save-success toasts with custom modals. Same feature/inspection-workflow branch per the user's established preference. Source baseline f0c56c7, clean at start. App tests/build/device checks remain deferred to the user's next testing/rebuild instruction; no commit/push requested for this new task.

## Reviewed work

Persistent DummyJSON login/splash, Keychain token/common six-field profile, shared inspections array with owner-filtered reads and owner+inspection-ID updates, Home FlatList/focus refresh, grouped FlashList, four form modes and persistent per-user photo copies exist. Last revision passed115 tests/14 phone groups; this is history, not verification for the new feedback. User previously removed automatic bearer injection; retain that decision.

## Current requirements → minimum changes

| Request | Current behavior | Planned change |
| --- | --- | --- |
| Validate submitted edits | Only Submit checks required answers | Both Submit and Save changes require trimmed nonblank site, explicit Yes/No (false valid) and at least one photo |
| Reject empty drafts | New blank form can save | Block site blank/whitespace AND safe null AND no photos; allow any one answer/photo as a partial draft |
| Normal Submit check | Existing three checks | Reuse one action-aware validateInspection function, strengthen edge tests and enforce the same rule in persistence before writing |
| No strip above tabs | InspectionList root adds16 padding on every side | Keep top/horizontal16; remove outer bottom padding. Keep content clearance for the floating New inspection button to avoid covering rows. Bottom safe-area already belongs to tab navigator |
| Arrow functions | Touched handlers/screens use declarations | Use arrows in changed/new code only; preserve exports/call signatures except optional validation action |
| Custom notifications | Native Alert confirmations and ToastAndroid save feedback; camera modal is already custom | One themed NotificationModal component reused for camera/confirmation/wait/success/warning. Success writes first, then waits for acknowledgement before navigating; hardware Back acknowledges success too. Atomic close/action guard prevents double navigation |
| Learning | Existing historical and current walkthrough | Add current reviewer lesson, file changes in Git order/functions in source order, state/validation table, gap explanation and SafeArea/usePreventRemove/old-toast→new-modal explanation; exclude test files |

## File-level order / reuse

1. src/handler/Inspection/index.ts: action-aware validateInspection default submit with form-level empty-draft problem; reuse for persistence guard as well as UI. Keep schema reads permissive enough to open/repair older incomplete submissions, and retain owner isolation/status/timestamps/full-array writes. Convert this touched handler's functions to arrows in existing order.
2. NEW src/components/NotificationModal/index.tsx and style.ts: extract/reuse existing form modal appearance and theme,48dp actions, title/message/icon, cancel/hardware-back and multiple actions. Single presentation component, no global provider or new package.
3. src/modules/ChecklistForm/index.tsx/style.ts: reuse local working copy/resource lifecycle; action-aware errors cleared only after their actual fix; one notification state/ref and guarded dismissal/action. Replace Alert/ToastAndroid/camera modal. Save-success acknowledgement completes the existing list/preview/original-back-action navigation. Photo cleanup warnings stay attached to a successful save. Change only touched functions to arrows. Remove modal-only styles moved to component.
4. src/modules/InspectionList/index.tsx/style.ts: arrows and root bottom-padding fix; keep FlashList/getItemType/focus/refresh/floating action and its row clearance.
5. Update Inspection, ChecklistForm, InspectionList and InspectionNavigation suites. NEW NotificationModal.test.tsx covers real custom component actions/dismissal/accessibility/48dp. Preserve existing coverage, replace obsolete empty-save expectations because requirements changed. Include domain rejection without writes/cleanup, partial drafts including No-only, edit validation, success acknowledgement/double taps, Back/cancel/discard/save-draft and settings failure.
6. Update reviewer-guidelines.md, memory.md and implementation/testing notes; extend local inspections-learning-guide.html with current source/diff/lesson. Historical earlier rules/results remain clearly superseded. Format touched files, review source/callers/whitespace and capture final fingerprint.

No API/session/storage-format/native/config/dependency or migration changes. No changes to unrelated Login/Profile/Home functions. Schema-valid older records can be read; only new saves must satisfy the new action rules. No new business rules for site length, file existence or photo upload.

## Prepared acceptance (NOT RUN)

- Empty/whitespace draft blocked; site-only, No-only and photo-only drafts accepted. Clearing an existing draft to totally blank cannot overwrite it, including Save as draft from Back prompt.
- Submit and edit enforce all three fields; No is valid; each shown field error clears only when fixed; preview stays immutable. Invalid saves do not write MMKV, alter timestamps, delete files or navigate.
- Valid save preserves same ID/status/timestamps/other users, displays custom success modal, blocks duplicate saves and navigates only once after OK or hardware-back acknowledgement. Cleanup failure reports saved+warning, not a failed write.
- Every confirmation/error/wait/camera/save feedback path uses custom modal. Cancel/back keeps editing; saved-photo discard and unsaved-copy cleanup remain correct.
- List fills to tab boundary without outer bottom padding; floating action still has reserved scroll clearance. Native phone check after readiness; do not claim visual fix from static inspection.
- After user testing authorization: npm test -- --runInBand (Windows Node in this WSL/mounted project); tsc --noEmit; ESLint --max-warnings0; formatting/whitespace; physical Android only. User owns native build if needed (no new native dependencies here).
