# Fanith onboarding and authentication — React Native implementation plan

## Expected behavior

| User journey | App behavior |
| --- | --- |
| Fresh install or returning guest | Open Hub with the Hub tab selected. Public content loads without sign-in or a guest token. |
| Active registered session | Open Hub and restore the session. Enable personal requests and actions after session validation. |
| Guest chooses sign-in or attempts a restricted action | Open the same auth flow from any entry point. Offer mobile OTP and Google, plus Apple on supported iOS devices. |
| First successful mobile, Google, or Apple sign-in | Use the account and username returned by the backend. Land on Hub with no name, username, photo, or team-selection step. |
| Existing user signs in | Keep the existing account ID and username. Land on Hub. |
| User cancels auth | Return to the previous guest screen. No pending action runs automatically. |
| User logs out or the session is revoked | Clear the registered session and return to guest Hub. |

Manual email and password signup, sign-in, recovery, and password changes leave the new app. Contact verification from Edit Profile remains available separately from sign-in.

## Current app and implementation changes

### Navigation and guest access

Hub already maps to `HomeScreen`, the initial route in [`TabStack.tsx`](../src/screens/main/tabs/TabStack.tsx). The root navigator currently waits for `POST auth/guest` on a fresh install and falls back to auth if it fails. The guest sheet clears credentials before opening auth. Logout opens the auth stack, and some deep links use token presence as a navigation condition.

1. Mount `MainStack → DrawerStack → TabStack → HomeScreen` from local state. Let guest users see public Hub data while a stored registered session is being checked or a scoped guest session is being restored. An offline device or failed guest bootstrap still opens Hub. Keep `auth/guest` for existing guest identity and challenge attribution where needed.
2. Use one auth entry point for guest prompts, drawer sign-in, and protected routes. Open auth over the current screen. Preserve guest credentials and the previous screen until sign-in succeeds. On success, reset to Hub explicitly so back navigation cannot reopen auth and the original restricted action cannot be replayed automatically.
3. Route links after navigation is ready. Open public posts, eligible room previews, and eligible challenge previews over Hub when a user follows an explicit link. Capture referral codes for the next voluntary sign-in. Gate protected destinations using registered session state. Preserve notification routing and verify both cold and warm link handling.
4. Check access at the route and action. Guests can browse Hub, public Fanboard content, public search and Fan Pedia, Fan Room listings and eligible previews, global F Points rankings, and upcoming predictions or eligible challenge previews. Require sign-in for posting, uploads, reactions, comments, app-tracked sharing, scoped votes, follows, live room participation, DMs, notifications, personal rankings, submitting predictions, creating challenges, rewards, referral history, and account settings.
5. Skip private requests for guests, including `users/me`, unread counts, near-me rankings, and personal prediction results. Keep global rankings visible. Update pull-to-refresh to refetch only active queries. Use the backend public-read path for room previews that currently depend on a join or authenticated socket subscription.

### Sign-in and OTP screens

The attached references show the empty and filled sign-in states plus the six-digit OTP screen. Keep the dark Fanith layout, Poppins typography, rounded fields, burgundy primary button, provider buttons, and the guest link.

- **Update `MainAuthScreen`.** Show one mobile input with a country picker, an optional referral field, linked Terms and Privacy text, the acceptance checkbox, Continue, Google, native Apple where supported, and Continue as Guest. Use the countries from `GET auth/config` and select `+91` initially when enabled. Replace the fixed ten-digit cap with country-specific validation and normalize to E.164. Open policy pages without losing input state. Gate auth submission on policy acceptance and leave guest browsing available.
- **Update and rename `VerifyOtpSCreen` to `VerifyOtpScreen`.** Render a single accessible input as six digit cells, support paste and OS autofill, and show the masked destination. Submit once when six digits are entered. Give the user a way to change the number. Read expiry and resend timestamps from the server, use the server time to calculate the countdown, and replace the active challenge only after a successful resend. Catch wrong codes, expired codes, provider failures, and rate limits separately. Keep challenge state through background and foreground transitions during the same auth attempt.
- **Handle optional referrals.** Prefill from a referral link. Debounce the proposed validation call and show the green check only for a matching server-confirmed value. A user can clear an invalid code and proceed. Final eligibility is determined by the backend during registration.
- **Consolidate Google and Apple integration.** Configure the existing Google SDK once per environment and exchange its ID token with Fanith. Use the existing native Apple integration on supported iOS devices with a server-issued nonce challenge, identity token, and authorization code. Apple profile fields can be absent on return sign-ins. Provider cancellation returns to the chooser. Verify native credentials on production-signed builds and keep guest browsing available during provider outages.
- **Retire old onboarding routes.** Remove the startup welcome flow, separate login and signup screens, username setup, password setup and recovery, and the old onboarding-only profile photo step after their callers are migrated. Keep profile photo, team and player preferences, contact verification, policy pages, and account deletion available from the appropriate app areas.
- **Handle interruptions.** Keep errors local to the relevant field or provider. Use per-operation loading state, prevent concurrent submissions, and ignore responses from canceled attempts. Preserve guest browsing when offline. Check keyboard layout, touch targets, focus order, large text, and screen reader announcements.

### Edit Profile and username changes

[`UpdateProfileScreen.tsx`](../src/screens/main/drawer/profileScreens/UpdateProfileScreen.tsx) already has a username input and sends it through `PATCH users/:id`. It currently lowercases the initial value and requires a full name.

- Load the username exactly as returned. Omit the field from a patch when it was not changed. Validate a changed username as 3–15 ASCII letters, digits, or underscores after trimming and lowercasing, matching the proposed backend contract.
- Allow users with a blank full name to save a username change. Allow the existing name to be edited independently. Use `fullName` when present and fall back to `username` in presentation. Keep display identity tied to the immutable user ID.
- Surface `409 USERNAME_TAKEN` inline and preserve the rest of the form. Treat Save as the authoritative availability check. Use the returned profile to update Redux and refresh relevant profile, feed, room, and leaderboard queries.
- For account linking, reuse verified contact OTP for mobile. Expose Google or Apple linking to signed-in users through the proposed provider-link contract. For a link conflict, offer the existing verified sign-in method or the support path rather than creating another account through the link action.

### Session and API integration

- Replace the auth booleans with explicit session states for restoration, guest, and registered use. A guest token never enables registered actions. Make the HTTP client and room, flash, and DM sockets consume credentials from the same session service, with reconnect on credential changes where required.
- Move persistent credentials to device-backed secure storage. `react-native-keychain` is the proposed dependency. Migrate legacy Redux and `ACCESS_TOKEN` storage once, confirm the legacy bearer with the server, and remove plaintext copies after successful secure migration. Continue a valid legacy bearer until expiry. Re-enter the new auth flow when credentials cannot be restored or have definitively expired.
- Use single-flight refresh with a stable idempotency key on transport retry. Retry protected reads at most once after rotation. Retry writes only when they are idempotent or when the server confirms the original request was rejected before processing. Preserve the stored session during transient outages and suspend protected operations until it can be revalidated.
- Make public responses the only shared offline cache entries. Exclude auth, OTP, session, and token responses from cache and purge previously cached auth data. Keep any retained personalized cache isolated per user and clear it at the account boundary. Keep the guest session separate from registered credentials.
- On logout, invalidate in-flight auth work, disconnect private sockets, clear account-scoped state, and return to guest Hub. Attempt server revocation with a bounded timeout. Local logout completes offline. Sign out of the device provider session where appropriate and keep unlinking separate. Bind FCM tokens only to the correct active account when permission allows it. Use structured development-only diagnostics without tokens, OTPs, names, or raw identifiers.

| API status | App integration |
| --- | --- |
| Existing, reuse or adapt | `POST auth/guest`, `auth/google-signin`, `auth/apple-signin`, `auth/logout`, `GET/DELETE users/me`, `PATCH users/:id`, contact OTP and policy reads. Use the updated session envelope and profile error codes. |
| Existing, retire from new app | Manual signup and login, legacy login and signup OTP, password flows, and onboarding username setup. Keep client removal coordinated with backend retirement. |
| Proposed new | `GET auth/config`, mobile OTP request/resend/verify, Apple challenge, session refresh, referral validation, and provider identity linking. Implement hooks against the published staging contract. |

The [backend plan](ONBOARDING_BACKEND_IMPLEMENTATION_PLAN.md) defines route paths, request bodies, response fields, and errors. The mobile app has verified callers for the existing routes. Server deployment behavior requires staging verification.

## Implementation order and testing

1. Agree on the staging contract and enable anonymous Hub reads. Implement session restoration, secure storage, and Hub-first navigation.
2. Implement the shared auth entry, OTP, provider flows, and logout. Apply the guard and query skips across entry points before enabling the new flow.
3. Update Edit Profile and linking, migrate deep links and notifications, then remove obsolete screens and callers. Run Jest and lint before native device checks.

- [ ] Verify fresh install, offline startup, expired or revoked credentials, legacy upgrades, restart with an active session, and logout. Hub is selected in every ordinary launch and successful-auth case.
- [ ] Test new and returning users for all three methods. Confirm account ID and username are preserved for returning users and that onboarding has zero name or username prompts.
- [ ] Test wrong, expired, replayed, pasted, and autofilled OTPs, resend and rate limiting, duplicate taps, number changes, backgrounding, and lost responses in every enabled SMS market.
- [ ] Test provider cancellation, unavailable Google Play Services, missing Apple first-use data, account conflicts, denied push permission, and stale referral results.
- [ ] Test guest reads and protected actions across all tabs, direct routes, notifications, and cold/warm links. Verify no protected requests or private socket events run as a guest.
- [ ] Test username-only saves with a blank name, unchanged legacy usernames, invalid input, duplicates, successful renames, and refreshed downstream display.
- [ ] Test concurrent refresh, request retries, stale auth responses after logout, second-user sign-in, and disk cache isolation.
- [ ] Smoke-test physical Android and iOS devices with real provider configuration, a small screen, large text, and TalkBack or VoiceOver. Follow the repo's [mobile device workflow](mobile-development.md).

## Changed files

- **Navigation and access** — `App.tsx`, `src/navigations/{Applicaton,AuthStack,MainStack}.tsx`, `src/interface/navigation.type.ts`, guest prompt, Hub/header callers, feature entry points, and notification routing.
- **Auth and profile** — `src/screens/auth/`, `UpdateProfileScreen.tsx`, settings and drawer actions, shared phone input, and validation.
- **Sessions and APIs** — `src/store/`, `src/service/rtkQuery/`, `src/service/socket/`, logout helpers, secure storage, and provider configuration. Update native dependency manifests during implementation if required.

## Unresolved questions

- **SMS markets.** Which countries have validated provider delivery? For example, keep a country hidden until staging sends and resends work there.
- **Release credentials.** Which Android signing fingerprints and iOS app identifiers correspond to each environment? A debug build can pass while a production-signed build fails.
- **Staging contract.** Which proposed routes already have server equivalents? For example, use a verified refresh route if the backend already exposes one with compatible semantics.
