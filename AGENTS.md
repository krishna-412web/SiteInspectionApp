# SiteInspectionApp working reference

Before planning or changing this app, read `docs/reviewer-guidelines.md`, `docs/memory.md` and `docs/day22-setup.md`. The latest reviewer guidelines take precedence over older setup notes. Verify their statements against current code and update them when this app's implementation changes.

Use CoffeeApp's Week 4 structure and the shared theme in `src/theme/theme.ts`. Keep changes within the requested training day or feature. Route names and storage keys belong in `src/preference/StaticVariables.ts`.

The final-project rules are recorded in `docs/reviewer-guidelines.md`: MMKV data per user, tokens only in Keychain, persistent photo files, and one ChecklistForm with four route modes. Do not introduce a custom server, json-server or db.json.

Keep each feature on its own branch and PR for teammate review. Never claim a test or device check passed unless it was executed for the current changes.
