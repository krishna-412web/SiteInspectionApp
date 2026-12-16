# Day 22 — SiteInspectionApp foundation

Revision 1 — APPROVED for the requested foundation. Implementation branch: `feature/day22-setup`. Authorization: the original implementation request and the follow-up “please continue i have given full permission”. Scope authorized by the user's request to review prior apps and set up the CLI project with CoffeeApp folders, reused theme, supplied Inspection type and mockups. This is an Android training project under E:/Android/Projects, not the BIS application; BIS ticket/database/design-system workflows do not apply.

## Existing work and remaining setup

SiteInspectionApp starts at commit 3e67032 with the CLI starter and React Native 0.89.1. CoffeeApp supplies verified folder/theme conventions. SiteCheck supplies the blue inspection palette. NotesApp/CoffeeApp source supplies the learning history. No final auth, inspection storage or screens exist yet.

1. Review relevant docs/source/history of all three reference apps without modifying them.
2. Save docs/memory.md with evidence, practiced concepts, code ownership, reuse and differences from the final task; add AGENTS.md so future work reads it first.
3. Add src/theme/theme.ts following Coffee's theme shape and SiteCheck-inspired mockup palette. Add preference constants/config.
4. Add src/models/Inspection.ts with the exact supplied fields and src/services/Navigation/types.ts with form-mode/ID contracts.
5. Reserve only needed Coffee-style handler/service/module folders with .gitkeep. Keep starter App, dependencies and native configuration unchanged.
6. Save the six supplied mockups (including the later Profile reference) and docs/day22-setup.md with folder map, wireframes, palette, final rules and remaining work.
7. Run existing TypeScript/ESLint/format checks when available and inspect the resulting file scope; record results honestly.

## File scope and reuse

New paths only: AGENTS.md; docs/memory.md; docs/day22-setup.md; docs/mockups/*.png; these three planning artifacts; src/theme/theme.ts; src/preference/{StaticVariables,ConfigSettings}.ts; src/models/Inspection.ts; src/services/Navigation/types.ts; .gitkeep in reserved folders. No existing function/caller changes; no new runtime functions. No database, environment, API implementation, UI implementation, native permission, package or data migration changes.

## Acceptance

Memory explains the reviewed concepts and source evidence; future startup instruction points to it. Folder boundaries and named theme import match CoffeeApp. Theme represents supplied mockups. Inspection type matches the task and non-new form routes require ID. Only scoped additions exist. Static checks report actual results. Login, persisted inspections, native photos and device testing remain later milestones.

## Profile reference follow-up

Added `docs/mockups/06-profile.png` and updated setup/memory/research/risk notes with the supplied identity card, app-info rows and logout layout. Existing Profile/Context/Navigation/Token folders and palette cover it; no new UI files or theme tokens are required now. Aligned `src/preference/StaticVariables.ts` PAGE_PROFILE with the mockup's `ProfileTab`; the existing computed tab type follows it without another change. No runtime navigation is implemented yet.

## Reviewer-guideline refresh — documentation only

Reviewed the published foundation at a7a4078 against the supplied introduction, navigation diagram, rules and nine must-haves. Saved the current requirements and progress in docs/reviewer-guidelines.md, updated startup/memory/setup/risk notes, and replaced the old demo date with 6 January 2027 (Day 38). Required code alignment is recorded as pending, not implemented: src/types, named ROUTES/InspectionsTab, nested inspection stack and #B91C1C. All runtime features remain incomplete. No implementation, dependency, commit or push is part of this refresh.
