# Login risks and limits

- Native dependencies must be rebuilt into Android; Metro reload alone is insufficient. User owns the manual build; compatibility is based on declared peers/source until that build.
- Session data spans asynchronous Keychain and synchronous MMKV. Save the common MMKV profile after Keychain; roll back failed writes and never publish a user to context before persistence. Accept bootstrap only with a token and validated profile. Revision 2 removes the separate token user-ID/pointer contract.
- Restore failures show Login only after restoration completes, with a friendly message. Missing/mismatched halves must not expose another user's profile. Clear only session data, never all MMKV or photo files.
- UI disabled state is asynchronous; use a synchronous ref lock as in CoffeeApp. Handle late completions after unmount and avoid request/response logging.
- Authenticated Home/Inspections are navigation shells, not implemented inspection features. Do not mark the nine-item checklist complete from source alone.
- Token expiry/refresh is not specified by this task; restore the local matching pair offline. Do not add refreshToken persistence or /auth/me startup network dependency.
- User requests tests to be created, not executed. All automated/static/native results remain NOT RUN pending manual build and explicit continuation.

- Revision 2 retains development-session compatibility under the unchanged Keychain service and migrates a legacy pointer/profile into the common MMKV slot. Only the referenced legacy profile is cleaned, preserving inspections/photos. Native write/delete failures can still prevent migration/cleanup; test those failures before claiming persistence acceptance.
- The splash reflects the real session-check duration; no forced delay guarantees a minimum visible time. Its logo/activity indicator and disappearance need actual Android observation after testing is authorized.
