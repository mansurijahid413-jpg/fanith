# Match Prediction — Share & Challenge Frontend Guide

## Scope

Yeh guide Android aur iOS mobile team ke liye hai. User prediction submit karne
ke baad permanent, match-specific challenge link share karega. Friend link
open karke same match prediction screen par jayega. Friend submit karta hai to
dono usi challenge ke leaderboard me honge.

## Deployment precondition

Backend deployment me yeh public core-service origin set hona chahiye:

```text
MATCH_PREDICTION_CHALLENGE_LINK_BASE_URL=https://<public-core-api-host>
```

Example shared URL:

```text
https://api.fanith.example/prediction-challenge/mpc_ab12cd34ef56gh78
```

Mobile app ka existing API configuration use karo. Agar production API gateway
ek hi public origin expose karta hai, sirf existing `API_BASE_URL` use hoga:

```text
API_BASE_URL = https://<public-api-gateway>
```

Repository architecture me deeplink/guest auth core service aur match prediction
engagement service me hain. Separate public hosts sirf tab use honge jab current
mobile networking layer already unhe separately route karti ho. Is feature ke
liye naya mobile base URL add karna mandatory nahi hai.

Neeche `{API_BASE_URL}` existing mobile API base ko mean karta hai. Protected
engagement calls me existing access token bhejo:

```http
Authorization: Bearer <accessToken>
Content-Type: application/json
```

## Complete flow

```text
User normal match prediction submit karta hai
              |
              v
Success screen -> My Predictions preview -> Create/reuse challenge API -> native share sheet
              |
              v
Friend public URL open karta hai
              |
              +-- Installed app -----> fanithapp://prediction-challenge/:code
              |
              +-- No app -----------> Store -> install -> original link dobara open
                                                   |
                                                   v
                                     Guest auth with challengeCode
                                                   |
                                                   v
                                     Same match prediction screen
                                                   |
                                                   v
                                     Submit with challengeCode
                                                   |
                                                   v
                                     Challenge-only leaderboard
```

App Store redirect ke baad browser original state reliably retain nahi karta,
especially iOS. Product-approved flow hai: install ke baad original shared link
dobara open hoga.

## Required screens

```text
1. Prediction success
   - Successful lock ke immediately baad "My Predictions" preview dikhao.
   - Preview CTA tap: create challenge API call, then returned shareUrl native share sheet me do.

2. Deep-link bootstrap
   - fanithapp://prediction-challenge/:challengeCode parse karo.
   - Code ko temporary secure/local state me save karo.
   - Token absent ho to guest auth payload me code bhejo.
   - Session ready hote hi Challenge Match Prediction screen kholo.

3. Challenge Match Prediction
   - Target GET API se render karo; upcoming-list endpoint use mat karo.
   - canSubmit=true: normal answer + submit UI.
   - canSubmit=false + hasSubmitted=true: existing locked prediction.
   - canSubmit=false + hasSubmitted=false: prediction closed state.

4. Challenge leaderboard
   - Friend submit ke baad fetch/refresh karo.
   - Creator pehle se participant hai. Friend submit se pehle board access nahi kar sakta.
```

## API contract

### 1. Create/reuse challenge link

Creator ki us match me submitted prediction mandatory hai.

```http
POST {API_BASE_URL}/api/v1/match-predictions/:setId/challenge
Authorization: Bearer <accessToken>
```

Request body nahi hai.

```json
{
  "success": true,
  "data": {
    "challengeCode": "mpc_ab12cd34ef56gh78",
    "setId": "f61c0c00-5e67-4d4d-bb0d-f5e802cf1130",
    "roomId": "123456",
    "shareUrl": "https://api.fanith.example/prediction-challenge/mpc_ab12cd34ef56gh78"
  }
}
```

- Same `creator + setId` repeat call same URL/code return karta hai.
- Har naya match/set ka alag link aur leaderboard hota hai.
- `403`: creator ki prediction absent hai; success state ke bahar CTA hide/disable rakho.
- `data.shareUrl` hi share karo. Code/referral URL client side construct mat karo.

### 2. Public deeplink

```http
GET {API_BASE_URL}/prediction-challenge/:challengeCode
```

Yeh browser URL hai, JSON API nahi. Installed app ke liye custom URL launch hota hai:

```text
fanithapp://prediction-challenge/:challengeCode
```

Mobile requirements:

- Android intent filter aur iOS URL scheme me `fanithapp` register rakho.
- Cold start aur already-open app dono cases me path parse karo.
- Unknown code par target match GET `404` dega; "Challenge unavailable" UI dikhao.

### 3. Guest auth and referral handoff

Sirf valid app session absent ho tab existing guest auth call karo.

```http
POST {API_BASE_URL}/api/v1/auth/guest
Content-Type: application/json
```

```json
{
  "deviceId": "existing-device-id",
  "platform": "ios",
  "deviceModel": "iPhone 15",
  "fcmToken": "optional-existing-fcm-token",
  "challengeCode": "mpc_ab12cd34ef56gh78"
}
```

Core response envelope `SuccessResponseDto` hai:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Guest account created. You can upgrade anytime by adding email or phone.",
  "data": {
    "accessToken": "<access-token>",
    "isNewUser": true,
    "referralApplied": true,
    "user": {
      "id": "user-uuid",
      "username": "guest_1234567890",
      "isOnboarded": false,
      "onboardingStep": 0
    }
  },
  "timestamp": "2026-08-24T10:00:00.000Z"
}
```

`data.referralApplied` rules:

```text
true   -> Challenge creator ka referral reward apply hua.
false  -> Normal expected outcome: existing registered user, self-open,
          ya guest ko pehle referral mil chuka hai.
```

`referralApplied=false` par navigation block/retry mat karo. Token store karke
same challenge match screen kholo. Guest later email/mobile/Google/Apple login
kare to existing backend same `userId` preserve karti hai; referral aur
leaderboard history automatic carry hoti hai.

### 4. Load challenge-targeted match prediction

```http
GET {API_BASE_URL}/api/v1/match-predictions/challenges/:challengeCode
Authorization: Bearer <accessToken>
```

```json
{
  "success": true,
  "data": {
    "challengeCode": "mpc_ab12cd34ef56gh78",
    "setId": "f61c0c00-5e67-4d4d-bb0d-f5e802cf1130",
    "roomId": "123456",
    "sport": "CRICKET",
    "matchFormat": "T20",
    "leagueName": "IPL",
    "homeTeamName": "Mumbai Indians",
    "awayTeamName": "Chennai Super Kings",
    "scheduledStartTime": "2026-08-24T14:00:00.000Z",
    "locksAt": "2026-08-24T14:00:00.000Z",
    "status": "OPEN",
    "canSubmit": true,
    "hasSubmitted": false,
    "questions": [
      {
        "id": "question-uuid",
        "questionType": "MATCH_WINNER",
        "questionText": "Who will win the match?",
        "points": 50,
        "displayOrder": 0,
        "options": [
          { "key": "home", "label": "Mumbai Indians" },
          { "key": "away", "label": "Chennai Super Kings" }
        ]
      }
    ]
  }
}
```

Screen rules:

- Countdown `locksAt` se render karo; final submit authority `canSubmit` aur submit API hai.
- `hasSubmitted=true`: `selectedOptionKey` se existing locked choice dikhao.
- `status=SETTLED` aur caller submitted hai to `correctOptionKey`, `outcome`, `pointsAwarded` milte hain.
- Link permanent hai. Match start ke baad bhi isi endpoint ko call karo.

### Challenge match field reference

```text
Field                         Use
----------------------------  ----------------------------------------------------
setId                         Submit API identifier
roomId                        Existing match/room identifier
leagueName, leagueLogo        League header; optional
homeTeamName, homeTeamLogo    Home team display; logo optional
awayTeamName, awayTeamLogo    Away team display; logo optional
scheduledStartTime, locksAt   Server-provided match/countdown time
status                        OPEN | LOCKED | SETTLED
canSubmit                     Submit CTA ka authoritative flag
hasSubmitted, submittedAt     Existing user prediction state
questions[].id                answers[].questionId me bhejna hai
questions[].options[].key     answers[].selectedOptionKey me bhejna hai
selectedOptionKey             Caller ka submitted answer
correctOptionKey/outcome      Sirf settled caller prediction result ke liye
pointsAwarded                 Per-question earned points; settled result me
```

### 5. Submit prediction and join challenge

Normal submit API use karo. Deep-link flow me `challengeCode` add hota hai.

```http
POST {API_BASE_URL}/api/v1/match-predictions/:setId/submit
Authorization: Bearer <accessToken>
Content-Type: application/json
```

```json
{
  "challengeCode": "mpc_ab12cd34ef56gh78",
  "answers": [
    {
      "questionId": "question-uuid",
      "selectedOptionKey": "home"
    }
  ]
}
```

```json
{
  "success": true,
  "data": {
    "submissionId": "submission-uuid",
    "submittedAt": "2026-08-24T13:30:00.000Z",
    "challengeCode": "mpc_ab12cd34ef56gh78"
  }
}
```

Success ke baad pending code clear karo aur leaderboard fetch karo. Backend same
transaction me prediction aur challenge participation save karti hai.

### 6. Challenge leaderboard

```http
GET {API_BASE_URL}/api/v1/match-predictions/challenges/:challengeCode/leaderboard?page=1&limit=50
Authorization: Bearer <accessToken>
```

`page` default `1`; `limit` default `50`, max `100`.

```json
{
  "success": true,
  "data": {
    "challengeCode": "mpc_ab12cd34ef56gh78",
    "setId": "f61c0c00-5e67-4d4d-bb0d-f5e802cf1130",
    "roomId": "123456",
    "isSettled": true,
    "total": 3,
    "leaderboard": [
      {
        "rank": 1,
        "userId": "creator-uuid",
        "username": "creator",
        "profilePhoto": "https://...",
        "pointsEarned": 50,
        "correctCount": 1,
        "isCurrentUser": false
      },
      {
        "rank": 2,
        "userId": "friend-uuid",
        "username": "friend",
        "pointsEarned": 0,
        "correctCount": 0,
        "isCurrentUser": true
      }
    ]
  }
}
```

- Rank lifetime points par nahi, sirf is match ke `pointsEarned` par hai.
- Settlement se pehle points `0` ho sakte hain, phir bhi participants dikhenge.
- Tie par same dense rank aa sakta hai.
- Creator aur successfully submitted friends hi board access kar sakte hain.

## Error handling

```text
HTTP  Meaning                                      Frontend action
----  -------------------------------------------  -------------------------------------------
400   Invalid answers/challenge wrong match        Inline error; selected answers preserve karo
401   Token missing/expired                        Existing refresh/login flow; route retain karo
403   Match closed OR board before submit           Closed prediction state / submit CTA hatao
404   Invalid/deleted challenge                    "Challenge unavailable" + home CTA
409   Already predicted match                      Target challenge GET se locked state reload karo
```

User-facing message ke liye backend `message` use karo. Raw exception,
access token, device ID, referral code ya challenge code log mat karo.

## Recommended temporary state

```ts
type PendingPredictionChallenge = {
  challengeCode: string;
  receivedAt: string;
};
```

```text
Save:   Deeplink parse hote hi
Use:    Guest auth aur prediction submit request me
Clear:  Successful challenge prediction submit ke baad, ya explicit close par
Keep:   Guest auth / token refresh ke beech
```

Existing authenticated Fanith user ke liye guest auth repeat nahi karna hai;
direct challenge GET call karo.

## Acceptance checklist

- [ ] Submitted creator ko Share & Challenge CTA dikhta hai.
- [ ] Same match repeat CTA same URL share karta hai.
- [ ] Installed app link se exact match prediction screen kholti hai.
- [ ] Fresh install ke baad link dobara open hone par guest auth me code jata hai.
- [ ] Friend submit body me exact `challengeCode` jata hai.
- [ ] Creator aur friend same match leaderboard me dikhte hain.
- [ ] Next match ka CTA alag link aur alag leaderboard deta hai.
- [ ] Match start ke baad submit CTA hide; existing prediction visible hai.
- [ ] Login upgrade ke baad same leaderboard identity/history dikhti hai.

## Security and observability

- `challengeCode` invite capability hai; analytics, crash logs aur console logs me mat bhejo.
- Prediction close client device clock se decide mat karo.
- `referralApplied=false` expected state hai, error/retry loop nahi.
- Dev logs me sirf event/state log karo; token, device ID, referral code aur challenge code nahi.
