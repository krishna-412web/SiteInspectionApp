# Reviewer improvements — risks and resolved decisions

- Earlier reviewer text explicitly permitted empty edit saves and blank drafts. Latest reviewer/user request supersedes those rules. User confirmed partial drafts remain allowed and success toasts become custom modals.
- Applying full-required validation during reads would strand old incomplete submissions. Keep structural read validation; enforce action rules for new writes/UI only.
- A success modal owned by the form disappears if navigation happens immediately. Commit data first, display feedback, then resume the saved navigation action on a single guarded acknowledgement.
- Removing all bottom spacing could hide the last FlashList row behind its floating button. Remove only outer bottom padding; keep internal scroll clearance. SafeArea edges already exclude bottom on tab screens.
- Native dialog callbacks are now application callbacks: guard double taps, busy operations and unmount; cancellation/hardware Back must preserve unsaved fields/files. Keep saved-photo deletion after successful persistence only.
- Arrow functions are not hoisted. Keep declarations before their use and preserve exports/signatures; do not refactor unrelated app functions.
- Preparation is not executed verification. Existing115-test/14-phone results belong to f0c56c7; new tests/static/native checks stay NOT RUN until requested.

No unresolved business choice remains after the two explicit user answers. No dependency install, native config, storage migration or global notification framework is needed.
