# Shared inspection array — risks and decisions

| Risk / edge | Decision and mitigation |
| --- | --- |
| Reviewer explicitly requires per-user keys | User now explicitly requests one shared array. Record the exception without claiming it was reviewer-approved. Per-user visibility and photo folders stay enforced. |
| Saving only the filtered current-user list loses other users | Only private full-collection reads feed writes; findIndex uses both owner and inspection ID, and splice changes one fresh parsed record. Prepared tests assert unchanged other-owner records/order. |
| Identical inspection IDs across owners | Treat (userId,id) as record identity; reject duplicates within one owner, permit the same ID across different owners. |
| A malformed record for one user affects every user | Shared-array integrity is checked before filtering; report Retry and preserve bytes rather than silently dropping data or writing an incomplete collection. |
| Uninstall clears app-local storage/photos/session | User explicitly plans uninstall/rebuild; do not migrate old keys or perform an uninstall automatically. Existing old-format records are not imported by this source. |
| Stale save overwrites another owner's recent changes | Each synchronous save rereads the full persisted array immediately before replacement; no await between read and write. Current app has one JS writer and no background uploader. |
| Historical green results could be mistaken for this revision | Mark new tests/static/native checks NOT RUN; retain old results with source revision. |

No unresolved design question: the user has chosen the combined array and fresh-install boundary. No new dependencies or native code are needed.
