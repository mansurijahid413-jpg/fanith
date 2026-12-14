# Fanith onboarding and authentication — backend implementation plan

## Expected behavior

Fanith opens on Hub with or without a session. Public Hub reads work without credentials. Mobile OTP, Google, and Apple each return a registered session after identity verification. A first sign-in creates or promotes one account and assigns a unique username in the same transaction. Existing accounts keep their IDs, usernames, and related data. The app collects neither full name nor username during onboarding. Users can change their username through Edit Profile.

The [React Native plan](ONBOARDING_APP_IMPLEMENTATION_PLAN.md) defines screen behavior, navigation, and guard entry points. This document defines the backend handoff. Existing routes below were verified against the React Native caller or checked-in API documentation. Backend source, database constraints, and deployed behavior still require verification in the backend repository and staging.

## API inventory

Paths in this document are relative to `/api/v1`. Existing client contracts come from [`config.ts`](../src/service/config.ts), [`authEndpoints.ts`](../src/service/rtkQuery/endpoints/authEndpoints.ts), [`userEndpoints.tsx`](../src/service/rtkQuery/endpoints/userEndpoints.tsx), and the [challenge flow documentation](SHARE_AND_CHALLENGE.md#3-guest-auth-and-referral-handoff).

| Status | Routes | Backend action |
| --- | --- | --- |
| Existing, modify | `POST auth/google-signin`, `POST auth/apple-signin` | Resolve or create a user after provider proof, then return the common registered session. Preserve older client payload compatibility during rollout. |
| Existing, verify or modify permissions | `GET rooms`, `GET posts/feed`, `GET posts/search`, `GET stats/teams/leaderboard`, `GET players/leaderboard`, `GET points/leaderboard`, public Fan Pedia, and eligible prediction previews | Accept anonymous requests. Filter by publication and visibility. Strip viewer-specific fields and protect private or personalized reads. |
| Existing, keep with scoped behavior | `POST auth/guest` | Keep compatible guest device and challenge attribution behavior. A guest credential grants guest capabilities only. Hub does not depend on this call. |
| Existing, modify | `PATCH users/:id`, `POST users/send-contact-otp`, `POST users/verify-contact-otp` | Enforce self-only updates and database-backed username uniqueness. Bind mobile contact verification to the account and purpose before changing its sign-in identity. |
| Existing, keep or extend | `GET users/me`, `DELETE users/me`, `POST auth/logout`, `GET public/policies/terms`, `GET public/policies/privacy` | Return the current user, revoke appropriate sessions and device associations, and expose policy versions through auth configuration. Preserve in-app account deletion. |
| Existing, retire after cutover | `POST auth/register`, `auth/login`, `auth/verify-otp`, `auth/send-login-otp`, `auth/verify-login-otp`, the password and username recovery routes, and `users/reset-password` | Keep old supported clients working during migration. Review callers before retiring `users/set-username` and `auth/suggest-username`. Keep profile editing and contact verification. |
| Proposed new | `GET auth/config`, `POST auth/mobile/otp/request`, `/resend`, `/verify`, `POST auth/apple/challenge`, `POST auth/refresh`, `POST auth/referrals/validate`, `POST users/me/auth-identities/:provider` | Confirm whether equivalent server routes already exist. Publish the final staging OpenAPI contract before integration and reuse underlying services where available. |

## Request and response contracts

Successful JSON responses use `{ "success": true, "data": … }`. Return UTC ISO 8601 timestamps and machine-readable errors. Auth and credential responses use `Cache-Control: no-store`. For state-changing auth calls, use an `Idempotency-Key` scoped to the operation and request fingerprint. Keep the same key on a transport retry. An explicit new operation uses a new key.

| Route | Request body and authorization | Success `data` |
| --- | --- | --- |
| `GET auth/config` | Public GET | `{ enabledPhoneCountries, termsVersion, privacyVersion }`. Countries are ISO 3166-1 alpha-2 codes. |
| `POST auth/mobile/otp/request` | `{ phone, installationId }`, with `phone` in E.164 | `{ challengeId, maskedDestination, expiresAt, resendAvailableAt, serverTime }`. Same shape for new and existing numbers. |
| `POST auth/mobile/otp/resend` | `{ challengeId, installationId }` | Same challenge response with a new challenge ID and timestamps. |
| `POST auth/mobile/otp/verify` | `{ challengeId, code, installationId, acceptance, referralCode?, guestToken?, fcmToken? }`, with `code` as a six-character string | Registered session. |
| `POST auth/google-signin` | `{ token, installationId, acceptance, referralCode?, guestToken?, fcmToken? }`, with `token` as the Google ID token | Registered session. |
| `POST auth/apple/challenge` | `{ installationId }` | `{ challengeId, nonce, expiresAt }`. |
| `POST auth/apple-signin` | `{ token, authorizationCode, challengeId, installationId, acceptance, deviceType, fullName?, referralCode?, guestToken?, fcmToken? }`, with `token` as the Apple identity token | Registered session. |
| `POST auth/refresh` | `{ refreshToken, installationId }` | `{ accessToken, accessTokenExpiresAt, refreshToken, refreshTokenExpiresAt }`, rotated together. |
| `POST auth/logout` | `{ refreshToken }` for new clients. Accept valid legacy bearer logout during rollout. | `204 No Content`, idempotent. |
| `POST auth/referrals/validate` | `{ referralCode }` | `{ valid }`. Do not expose referrer identity or reserve a reward. |
| `PATCH users/:id` | Registered bearer, path ID matching the principal, and profile fields such as `{ username }` | Updated user profile with the canonical username. |
| `POST users/me/auth-identities/:provider` | Recent registered session. Google takes `{ token }`. Apple takes `{ token, authorizationCode, challengeId, installationId }`. | `{ provider, linked: true }`. A repeat for the same user succeeds. Mobile linking uses the existing contact OTP routes. |

`acceptance` contains `{ termsVersion, privacyVersion }`. Record acceptance with a server timestamp. For new accounts where the provider supplies no name, return a nullable `fullName`. When a referral code was supplied, return `referralApplied` as a separate outcome so an invalid or ineligible code does not block a verified sign-in.

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user-id",
      "username": "user_k72p9x4m",
      "fullName": null
    },
    "isNewUser": true,
    "accessToken": "<access-token>",
    "accessTokenExpiresAt": "2026-12-05T10:15:00Z",
    "refreshToken": "<refresh-token>",
    "refreshTokenExpiresAt": "2027-01-04T10:00:00Z"
  }
}
```

```json
{
  "success": false,
  "code": "USERNAME_TAKEN",
  "message": "That username is already taken.",
  "fieldErrors": {
    "username": "Choose a different username."
  }
}
```

| Status | Codes and handling |
| --- | --- |
| `400` or `422` | `INVALID_PHONE`, `COUNTRY_UNSUPPORTED`, `OTP_INVALID`, `USERNAME_INVALID`, `POLICY_ACCEPTANCE_REQUIRED`. Return field details when the user can correct the request. |
| `401` | `PROVIDER_TOKEN_INVALID`, `SESSION_EXPIRED`, `REFRESH_REVOKED`, or `AUTH_REQUIRED` when a protected request has no credential. |
| `403` | `AUTH_REQUIRED` for a valid guest credential on a registered action. `FORBIDDEN` for ownership or visibility failure. |
| `409` | `USERNAME_TAKEN`, `ACCOUNT_LINK_REQUIRED`, or `IDEMPOTENCY_CONFLICT` for the same key with a different request. Keep other-account details private. |
| `410` | `OTP_EXPIRED`. Start a fresh challenge when the current flow cannot be resent. |
| `429` | `OTP_RATE_LIMITED`. Return `Retry-After` and a retry timestamp. Use the same shape regardless of whether a user already exists. |
| `503` | `SMS_UNAVAILABLE` for retryable delivery failures. Preserve the prior valid challenge if replacement delivery fails. |

## Implementation

### Public access and guest identity

- Apply explicit public, guest-scoped, and registered policies at the gateway and in the owning services. Permit public Hub reads without a bearer. Keep posts, profiles, rooms, and previews visibility-filtered. Continue serving eligible public challenge previews with fields appropriate to an anonymous user.
- Require a registered principal for personal profile queries, notifications, DMs, engagement writes, room membership and participation, uploads, rewards, personal rankings, prediction submission and results, and challenge creation. Enforce equivalent checks at Socket.IO connection, subscription, and event boundaries. Keep any app-tracked sharing consistent with the app guard.
- Continue `auth/guest` for eligible guest attribution and existing device identity. A new account can promote an eligible guest in place only with valid guest proof and verified new identity. Resolve an already registered identity to its existing account without transferring another guest's history. Keep referral attribution and reward credits idempotent.

### Verify identity, resolve users, and generate usernames

1. **Mobile.** Parse and normalize to E.164. Enforce the SMS country allowlist. Issue a verification challenge even when no user exists. Look up the uniquely verified number only after the code succeeds, then sign in the existing account or create the new account transactionally. Bind challenges to installation, destination, and purpose so sign-in challenges cannot authorize contact changes.
2. **Google.** Verify signature, issuer, audience, expiry, and subject on the backend with a supported verifier. Resolve by issuer and `sub`. Import a provider display name if available when creating an account. Preserve existing profile data on subsequent logins. [Google ID token verification](https://developers.google.com/identity/sign-in/web/backend-auth)
3. **Apple.** Issue a short-lived, installation-bound, single-use nonce challenge. Verify the Apple token signature, issuer, audience, expiry, nonce, and subject. Validate and exchange the authorization code with Apple. Accept first-use name fields as optional profile data and allow them to be absent on later sign-ins. Encrypt any Apple credential needed for server-side revocation and revoke it on account deletion. [Apple verification](https://developer.apple.com/documentation/signinwithapple/verifying-a-user) · [Apple revocation guidance](https://developer.apple.com/documentation/technotes/tn3194-handling-account-deletions-and-revoking-tokens-for-sign-in-with-apple)
4. **Existing accounts.** Backfill uniquely verified mobile identities and confirmed provider subjects. Allow same-email Google migration for a legacy account only where the existing email was verified, the verified Google claim is authoritative for that email, and one eligible account matches. Preserve the user ID. For ambiguous, unverified, or non-authoritative matches, require another established proof or route to account support. Never merge based on a display name, raw device ID, relay address similarity, or unverified client data. [Google email claim guidance](https://developers.google.com/identity/sign-in/web/backend-auth)
5. **New accounts.** Generate `user_` plus eight random lowercase alphanumeric characters. Reserve the normalized username in the same transaction as account and identity creation. Retry on a username collision. If concurrent requests prove the same identity, re-read the winning user and use that account. Keep registration and referral outcomes idempotent in retries.
6. **Explicit links.** Require a recent registered session and fresh proof of the identity being added. A username, contact email, or submitted provider user ID is insufficient proof. Use contact OTP for mobile and the provider-link route for Google or Apple. Reject identities owned by another user and retain both records. Keep contact email separate from sign-in identities unless explicitly linked through a provider.

### Username changes and data model

- **User/profile.** Retain existing IDs and foreign keys for posts, relationships, challenges, referrals, rewards, and standings. Allow `fullName` to be null. Add or verify a case-insensitive unique username key. Backfill only genuinely missing usernames. Audit case-folded collisions and resolve them before enforcing the constraint. Preserve unchanged legacy spelling and length on sign-in and unrelated edits.
- **Edit Profile.** Normalize changed usernames with trim and lowercase, then require 3–15 ASCII letters, digits, or underscores. Authorize the owner, claim the username under the same unique index used by account creation, and return `409 USERNAME_TAKEN` when the index catches a concurrent conflict. Return the updated profile. Refresh search and display projections using the immutable user ID. A username-only patch works when `fullName` is null.
- **Identity and session records.** One user can have multiple verified identities and device sessions. Enforce unique `(issuer, subject)` for provider identities and a unique verified E.164 mobile mapping. Persist credential verification time, session family, hashed refresh token, expiration, rotation, and revocation. Keep provider revocation credentials separate and encrypted.
- **Verification and consent records.** Track challenge purpose, destination, installation, expiry, send state, attempts, and consumption. Track consent versions and server timestamps. Keep proof and challenge retention bounded. Separate verified contact data from pending changes.

### Security and operational defaults

- Generate six digits with a cryptographic random source. Start with a five-minute expiry, a 30-second resend cooldown, and at most five failed attempts per verification flow. Retain cumulative failure limits across resends. Apply rolling phone, installation, IP, and global delivery limits. Store a keyed digest, consume proofs atomically, and replace the previous challenge only after a successful resend. Monitor provider health and SMS spend. [NIST SMS authentication threat guidance](https://pages.nist.gov/800-63-4/sp800-63b/security/)
- Use the same pre-verification response and send policy for eligible new and existing numbers. Protect token, challenge, and referral routes from abuse. Re-evaluate referral eligibility at account creation and preserve existing reward ledger records.
- Start with 15-minute access tokens and a 30-day maximum refresh-family lifetime. Rotate refresh tokens atomically. Support bounded recovery for an identical retry when the response is lost, and revoke the family on detected reuse outside that recovery path. Revoke the device session and detach its private push association on logout. Revoke all sessions on account deletion. Keep valid legacy access tokens usable until expiry during migration. [OAuth refresh token replay guidance](https://www.rfc-editor.org/rfc/rfc9700.html)
- Use TLS throughout. Add structured development-only diagnostics across the gateway, auth, and database paths. Log event names, statuses, and latency without credential bodies, OTPs, phone numbers, names, raw device identifiers, or referral codes. Use aggregate operational metrics for failures, throttling, and cutover tracking.

## Rollout and testing

1. Inventory backend handlers, gateway policies, migration dependencies, current social claims, and existing legacy session behavior. Audit account collisions before backfill. Set up test SMS, Apple, Google, and staging policy versions.
2. Deploy schema and API changes additively, then make the public views available. Publish staging OpenAPI and validate the flows with both old and new app clients before enabling the redesign.
3. Monitor Hub success rates, delivery failures, token refresh, identity collisions, duplicate username conflicts, and legacy sign-in traffic. Retire manual and password-based routes after the supported app rollout and legacy account migration are confirmed. Keep additive schema during rollback so accounts created by the new flow remain valid.

- [ ] Contract-test every new or modified auth route, the response envelopes, and every public/private access boundary with anonymous, guest, and registered callers.
- [ ] Verify mobile, Google, and Apple each create exactly one user and one unique username. Check concurrent registration, guest promotion, existing username preservation, same-email Google migration, and blocked unsafe links.
- [ ] Test wrong and expired codes, simultaneous verification, resend races, provider failures, lost responses, country allowlist, per-number throttles, and enumeration resistance.
- [ ] Test bad provider signatures, audiences, expired tokens, Apple nonce and authorization-code replay, and return sign-in without first-use profile data.
- [ ] Test competing username changes, normalization, unavailable names, null full names, preserved legacy usernames, and display projection updates.
- [ ] Test refresh races, lost rotation responses, revoked credentials, logout, account deletion, push association, and socket enforcement.
- [ ] Verify anonymous Hub when guest onboarding or auth is unavailable. Recheck old clients and guest challenge/referral history before the cutover gates are removed.

## Changed files

- **Gateway and auth service** — Route handlers, OpenAPI, permission middleware, OTP delivery, provider verification, guest identity, session refresh, and logout.
- **User service and database** — Identity and username migrations, account identity resolution and links, profile updates, deletion, and consent storage.
- **Feature services and tests** — Public projections, registered guards in HTTP and sockets, cache and push association, migration verification, and contract tests. Exact server file paths depend on the backend checkout.

## Unresolved questions

- **Deployed contracts.** Does staging already expose a compatible refresh, OTP lifecycle, or referral validation API? For example, reuse an existing route only after checking its request, permissions, and response in OpenAPI and staging.
- **Legacy account collisions.** Which existing rows conflict after normalization, and who handles ownership proof? For example, audit `Fan123` and `fan123` before enabling a case-insensitive unique constraint.
- **Release configuration.** Which SMS countries, provider credentials, policy versions, and legacy retirement date are approved? For example, keep a market disabled until SMS delivery and resend pass on a physical device.
