# Risks and implementation notes

| Risk / missing detail | Evidence and consequence | Safer implementation |
| --- | --- | --- |
| Copying global storage keys | Coffee notes/profile photo are global; inspections must be per user | Use inspections.<userId>; retain data and files on logout |
| Copying token-only auth | Coffee context retains token only, profile is static | Persist whitelisted user fields in MMKV, token only in Keychain |
| Copying validation rules | Notes validates every save; final task allows incomplete drafts and edited submitted records | Validate required fields only on Submit; false is a valid No |
| Single-photo replacement | Coffee deletes previous profile image | Track inspection photo arrays and preserve saved files on cancelled edits |
| Silent corrupt-data fallback | Coffee notes can display an empty collection | Final list needs error/Retry without overwriting unreadable storage |
| Native version difference | Final CLI RN 0.89.1 vs Coffee RN 0.88.1 | Verify dependencies/setup when each native feature is added |
| Historical guides differ | Early designs and API docs predate current source | Keep code and supplied final rules authoritative; date verification |
| Later daily tasks and optional Redux detail missing | All nine must-haves are now supplied, but only Day 22 tasks and a truncated Redux sentence are available | Follow reviewer-guidelines.md; do not invent a daily schedule or missing optional details |
| Profile design supplied in follow-up | Saved as `docs/mockups/06-profile.png`; identity, app-info and logout layout are now available | Reuse existing folders/theme; use real user data and app metadata, not sample identity/version |
| Final runtime still absent | Day 22 adds foundation only | Do not mistake reserved folders/types for working login or persistence |

No unresolved product decision prevents the requested foundation. Before authentication implementation, settle how saved-user/token inconsistencies and token expiry affect session restoration. Before inspection implementation, define a save/discard-safe photo lifecycle and corruption recovery without deleting user data. Branch/PR teammate review remains a workflow step; no publication is authorized by this setup.

Latest reviewer rules are recorded in `../../reviewer-guidelines.md`. Deadline is 6 January 2027 (Day 38). Pending code alignment: named ROUTES/InspectionsTab and nested stack, domain types under src/types, and error red #B91C1C. The reviewer-guideline refresh is documentation-only; runtime implementation and Android emulator/phone acceptance remain outstanding.
