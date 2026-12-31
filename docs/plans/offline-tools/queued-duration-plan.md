# Queued feedback and optional inspection time taken

Authorized: current user asks full plan/development/review and sync-and-run with react-native-app-test; routine duration UI design delegated. Continue feature/offline-tools preserving current index and unrelated work. This explicitly advances earlier create-only test preparation to execution. Run evidence: /home/bisdev/.codex/test-runs/react-native/SiteInspectionApp/20261224-181444-queued-duration. Initial complete source/test fingerprint recorded there. No commit/push/PR requested.

## Review and scope

Reviewed AGENTS, latest memory/reviewer/current-stopwatch/optional-tools docs, app manifests/Jest config, handler/Inspection, ChecklistForm, NotificationModal, shared owner/history/current models and existing tests. Latest source has common owner-filtered inspection/history/current arrays, durable Redux writes/current progress, upload queue, four forms, row tags, More and Stopwatch. Earlier static/browser passes are not current Jest/native evidence. No new package/native config is needed. Existing phone preference is physical Android only; verify installed NetInfo and bundle freshness before native claims.

## Chosen design

- Add blue information icon variant to existing NotificationModal. Draft save stays success; submitted/edit saves communicate local save and upload queue (offline/unknown explicitly queued; online explains background upload status). Cleanup warnings retain warning priority. No false claim of server backup or immediate upload. Existing OK/Back acknowledgment navigation stays.
- Time taken is optional, shown only in ChecklistForm and its preview. Hours/minutes/seconds numeric fields; both minutes and seconds range0..59. Completely blank means absent;0 seconds is valid. Invalid supplied fields block any save; omission does not add a required answer. Time alone does not bypass the existing completely-empty-draft rule.
- Store only timeTakenSeconds?:number (finite nonnegative safe integer) in Inspection. Old records without it stay readable. Reuse formatter, copy selected saved stopwatch elapsedMs to whole seconds; do not attach/modify a stopwatch or import another owner. Clear removes the optional property. Preview shows a read-only formatted value/Not recorded without manual/picker controls.
- Use saved stopwatch action opens the existing app-styled notification dialog with own saved titles/durations and Cancel. Optional stable action keys permit duplicate visible titles. Empty/error history offers friendly info/retry and never prevents manual input or changes data. No route navigation/new dependency.
- Working form keeps local duration input strings. A parser creates seconds or an invalid local number, validated before persistence. Dirty checks include duration. Saving/submit/edit preserve same record/history rules; API summary includes optional seconds only when provided. Home/list row rendering unchanged.
- Dialog callbacks capture identity so a dismissed picker/older question cannot consume later save feedback. Busy/read-only/unmount guards and existing photo ownership cleanup remain.

## Minimum file map and steps

1. types/Inspection + handler/Inspection: optional field/shape/action validation/whitelisted persistence; NEW handler/Duration for field parse/split; no duplicate stopwatch formatter.
2. NotificationModal index/tests: info variant and optional action key; bounded matching-parent subagent scope.
3. InspectionsContext exposes current connectivity; sync typed mocks. ChecklistForm index/style: numeric optional card, owner-only stopwatch picker/copy/clear, errors/dirty/preview, identity guards, queued info feedback.
4. Api upload body: include timeTakenSeconds when present, never paths/tokens.
5. Extend domain/form/API/modal coverage plus duration helper tests; preserve prior tests and fix only evidenced stale expectations/actual in-scope defects. Full Jest/types/lint/format/whitespace; record failures and source revisions.
6. Native prerequisites then disposable cases on verified phone; preserve existing records/settings, no uninstall/data clear. If native build stale, respect manual-build preference and ask for rebuild/readiness while independent automated checks continue.
7. Update memory/reviewer/implementation/testing and learning guide with duration/queue flow; separate artifact browser results from app results.

## Acceptance

Offline Submit/edit safely persist and display informative queue message with info icon. Existing field validation/cleanup warnings unaffected. Blank/manual/copied/cleared duration persists through draft/Submit/edit/preview and remains absent from Home/list; only own stopwatch values copied. Malformed supplied duration cannot write or navigate. Real native input/keyboard/readonly and icon appearance are checked independently of mocks. Results are PASS/FAIL/BLOCKED/NOT RUN with automated/native verdicts separate.


Execution-discovered test setup: installed Immer/react-redux react-native exports are ESM and were excluded by the old Jest transform whitelist. Minimal implementation-support configuration extends only those two package transforms; no package upgrade, expectation weakening, timeout increase or warnings suppression. Previously unrun InspectionRow tests need behavior selectors instead of memoized Pressable type lookup. Initial failing evidence retained in the run directory.

Latest continuation supersedes the original alert-based picker and no-publication scope: see saved-time-picker-plan.md and ../../offline-tools-review-results.md for the dedicated FlashList, full executed checks, native limitations and authorized publication. InspectionsContext ultimately exposes its existing API plus an awaited refresh promise; connectivity is read by UploadSync, not added to the form facade.
