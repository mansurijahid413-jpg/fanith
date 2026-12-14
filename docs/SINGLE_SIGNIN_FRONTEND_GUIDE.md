# Single Sign-in Screen – Frontend Guide

This guide explains the new login/sign-up flow for the app and which APIs to call.

## What changed

Before, a new user went through: register (username) → OTP → set password → login.

Now there is **one screen** for everyone (new and old users):

1. User types mobile number (+ optional referral code), ticks Terms, taps **Continue**
2. User enters the **OTP**
3. Done – user is logged in

No username screen. No password screen. The backend creates a username automatically.

The other buttons on the screen:

| Button | What to call | Changed? |
|---|---|---|
| Continue (mobile) | `POST /api/v1/auth/mobile/send-otp` then `POST /api/v1/auth/mobile/verify-otp` | **New** |
| Continue with Google | `POST /api/v1/auth/google-signin` | No change |
| Continue with Apple | `POST /api/v1/auth/apple-signin` | No change |
| Continue as Guest | `POST /api/v1/auth/guest` | No change |

**Terms & Conditions checkbox** is handled only in the app. Keep **Continue** disabled until it is ticked. Nothing is sent to the backend for it.

---

## Step 1 – Send OTP (Continue button)

`POST /api/v1/auth/mobile/send-otp`

### Request

```json
{
  "mobile": "9876543210",
  "referralCode": "ABCD1234"
}
```

| Field | Required | Notes |
|---|---|---|
| `mobile` | Yes | 10-digit Indian number. `9876543210`, `919876543210` and `+919876543210` all work. Must start with 6, 7, 8 or 9. |
| `referralCode` | No | Send only if the user typed one. Leave it out (or empty) otherwise. **Send it only here – not in verify-otp.** |

No token needed. (Sending the guest token here does nothing – send it in Step 2.)

### Success response (200)

```json
{
  "success": true,
  "statusCode": 200,
  "message": "OTP sent to your mobile number",
  "data": {
    "isNewUser": true,
    "resendAfterSeconds": 30,
    "expiresInSeconds": 300,
    "message": "OTP sent to your mobile number"
  },
  "timestamp": "2026-12-05T10:00:00.000Z"
}
```

| Field | Use it for |
|---|---|
| `isNewUser` | `true` = this number has no account yet (sign-up). `false` = existing user (login). Optional – use only if you want different text on the OTP screen. |
| `resendAfterSeconds` | Start the "Resend OTP" countdown with this value (30 sec). |
| `expiresInSeconds` | OTP is valid for this long (5 min). |

### Errors

| Status | `message` | What to show |
|---|---|---|
| 400 | `Please enter a valid 10-digit Indian mobile number` | Show under the mobile field |
| 400 | `Invalid referral code` | Show under the referral field. User stays on this screen. |
| 401 | `Account has been deactivated` | Show as an alert |
| 429 | `Please wait 30 seconds before requesting a new OTP` | User tapped too fast. Keep the timer running. |
| 429 | `Too many OTP requests for this number. Please try again after 24 hours.` | Max 10 OTPs per number per day. Show as an alert. |

Error body format (same as other APIs):

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Invalid referral code",
  "timestamp": "..."
}
```

### Things to know

- Calling send-otp again for the same number is fine. It sends a fresh OTP and the **old OTP stops working**. No "user already exists" error.
- If the user goes back and changes/removes the referral code, just call send-otp again with the new value. The latest call wins.
- A referral code typed by an **existing** user is ignored silently (no error).

---

## Step 2 – Verify OTP (OTP screen)

`POST /api/v1/auth/mobile/verify-otp`

### Headers

| Header | When |
|---|---|
| `Authorization: Bearer <guest accessToken>` | **Only if the user is currently a guest.** This upgrades the same guest account, so the user keeps their points, profile and history. If not a guest, don't send any token. |

### Request

```json
{
  "mobile": "9876543210",
  "code": "123456",
  "fcmToken": "fcm-device-token",
  "deviceId": "device-uuid",
  "deviceType": "android"
}
```

| Field | Required | Notes |
|---|---|---|
| `mobile` | Yes | Same number used in Step 1 |
| `code` | Yes | 6 digits |
| `fcmToken` | No | For push notifications – please send it |
| `deviceId` | No | Device identifier |
| `deviceType` | No | `android` or `ios` |

No `referralCode` here – the backend already has it from Step 1.

### Success response (200)

Same shape as Google / Apple sign-in, so you can reuse the same handling code.

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Account created successfully",
  "data": {
    "accessToken": "eyJhbGciOi...",
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "username": "user_123456789",
      "fullName": null,
      "email": null,
      "mobile": "+919876543210",
      "profilePhoto": null,
      "dob": null,
      "isOnboarded": false,
      "onboardingStep": 0,
      "createdAt": "2026-12-05T10:00:00.000Z"
    },
    "isNewUser": true,
    "message": "Account created successfully"
  },
  "timestamp": "..."
}
```

Message is `Login successful` for existing users and `Account created successfully` for new ones.

### Where to send the user after login

Use `isOnboarded` and `onboardingStep` (same as today):

| Value | Next screen |
|---|---|
| `onboardingStep = 0` | Primary sport selection |
| `onboardingStep = 1` | Team selection |
| `isOnboarded = true` / `onboardingStep = 2` | Home |

New users get an auto username like `user_123456789` and no full name. They can change these later from Edit Profile.

### Errors

| Status | `message` | What to show |
|---|---|---|
| 400 | `Invalid OTP` | "Wrong OTP" under the OTP boxes. User can try again. |
| 400 | `Too many wrong attempts. Please request a new OTP.` | After 5 wrong tries the OTP is dead. Ask user to tap Resend. |
| 400 | `OTP expired. Please request a new OTP.` | OTP is older than 5 min (or send-otp was never called). Ask user to tap Resend. |
| 400 | `OTP already used. Please request a new OTP.` | Double tap / sent twice. Ask user to tap Resend. |
| 401 | `Account has been deactivated` | Alert |
| 401 | `This account is restricted to admin panel access only...` | Alert |

---

## Resend OTP

Just call **Step 1 (send-otp)** again with the same `mobile` and `referralCode`.

- Show the Resend button only after `resendAfterSeconds` (30 sec) countdown finishes.
- Clear the OTP boxes after resend – the old OTP won't work anymore.

---

## Guest users

- "Continue as Guest" works exactly as before (`POST /api/v1/auth/guest`).
- When a guest later signs in with a mobile number, send their guest `accessToken` as `Authorization: Bearer ...` **in verify-otp** (Step 2). Their guest account becomes a full account with the same points.
- If that number already belongs to another existing account, the user simply logs into that existing account (guest data stays on the guest account, not merged). Same rule as Google/Apple today.
- After verify-otp, replace the stored guest token with the new `accessToken`.

---

## Google / Apple

No API change. They already accept an optional `referralCode` in the body – pass the value from the referral field if the user typed one. Guest token as Bearer works the same way as above.

---

## Old endpoints

These still work for older app versions, but the **new app should not use them** for this screen:

- `POST /auth/register`
- `POST /auth/verify-otp`
- `POST /auth/set-password`
- `POST /auth/send-login-otp`
- `POST /auth/verify-login-otp`
- `POST /auth/suggest-username`

---

## Testing

On the DEV / TEST server (`APP_MODE=TEST`) no SMS is sent and the OTP is always **`123456`**.

Quick test checklist:

1. New number → send-otp (`isNewUser: true`) → verify with `123456` → lands on sport selection
2. Same number again → send-otp (`isNewUser: false`) → verify → logged in, goes to Home if onboarded
3. Type number, close app, reopen, type same number again → works, no error
4. Wrong referral code → error on first screen
5. Wrong OTP 5 times → "Too many wrong attempts" → Resend → works
6. Tap Resend before 30 sec → 429 error
7. Guest → mobile sign-in with guest token → points still there
