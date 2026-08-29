# Match Predictions — App API

Pre-match predictions. A user answers a small set of questions about an upcoming match before it starts, and earns Fanith points for each correct answer once the match is graded.

**Base path:** `/api/v1/match-predictions`
**Service:** engagement-service (routed by the API gateway)
**Auth:** `Authorization: Bearer <JWT>` on every endpoint

Four core user endpoints. Two screens: **Upcoming** and **Results**.

---

## Contents

1. [Conventions](#1-conventions)
2. [Screen model](#2-screen-model)
3. [`GET /upcoming`](#3-get-apiv1match-predictionsupcoming)
4. Pending Results — `GET /pending`
5. [`GET /results`](#5-get-apiv1match-predictionsresults)
6. [`POST /:setId/submit`](#6-post-apiv1match-predictionssetidsubmit)
7. [Push notification](#7-push-notification)
8. [Rules the UI must respect](#8-rules-the-ui-must-respect)
9. [Error reference](#9-error-reference)
10. [Admin endpoints (CMS only)](#10-admin-endpoints-cms-only)

---

## 1. Conventions

**Success envelope.** Every 2xx response is wrapped:

```json
{ "success": true, "data": ... }
```

The rest of this doc shows the contents of `data`.

**Error envelope.** Standard NestJS shape:

```json
{ "statusCode": 403, "message": "The match has already started", "error": "Forbidden" }
```

`message` is a string for most errors, but an **array of strings** for validation failures (400 from class-validator). Handle both.

**Timestamps** are ISO 8601 UTC strings, e.g. `"2026-08-20T14:30:00.000Z"`. Convert to local time for display.

**Absent vs null.** Optional fields that have no value are **omitted from the JSON entirely** — the key is missing, not set to `null`. Fields backed by a nullable database column (`correctOptionKey`, `settlementNote`) do come back as explicit `null`. Write your models so both mean "no value": check `!= null` rather than `=== null`, and don't rely on a key being present.

**Vocabulary**

| Term | Meaning |
|---|---|
| **set** | One match's prediction bundle. `setId` is what you submit against. |
| **question** | One question inside a set. Has its own `id`, `options` and `points`. |
| **option** | One answer choice. You submit its `key`. |

---

## 2. Screen model

**Upcoming tab** → `GET /upcoming`. Matches starting within the next 24 hours that have not started yet. Each item is either un-played (show the picker) or already played (show the user's locked-in picks, read-only).

**Pending Results state** → `GET /pending`. Submitted matches that are locked or otherwise awaiting grading. Use this endpoint for the pending-results UI; do not infer pending status from Upcoming or client timestamps.

**Results tab** → `GET /results`. Matches the user predicted that have been graded in the last 24 hours. Disappears after that.

A match moves from Upcoming to Pending to Results by itself. Refresh on tab focus and pull-to-refresh is enough.

> Currently there is **one question per match** (`MATCH_WINNER`). The API is built for more, so **always render `questions` as a list** and never index into it as a fixed array of 1. More question types are coming and will appear in the same payload with no API change.

---

## 3. `GET /api/v1/match-predictions/upcoming`

Matches open for prediction. Includes the caller's own submission inline, so one call renders the whole tab — do **not** call submit-status per match.

### Request

No query parameters.

```http
GET /api/v1/match-predictions/upcoming
Authorization: Bearer <JWT>
```

### Response `200`

`data` is an **array**, sorted by `scheduledStartTime` ascending, capped at 100. Empty array is normal and means "no matches in the next 24 hours" — show an empty state, not an error.

```json
{
  "success": true,
  "data": [
    {
      "setId": "9f1c8b2e-4d3a-4c5e-9a7b-1e2f3a4b5c6d",
      "roomId": "68519",
      "sport": "CRICKET",
      "matchFormat": "T20",
      "leagueName": "Indian Premier League",
      "leagueLogo": "https://cdn.sportmonks.com/images/leagues/ipl.png",
      "homeTeamName": "Mumbai Indians",
      "homeTeamLogo": "https://cdn.sportmonks.com/images/teams/mi.png",
      "homeTeamShortCode": "MI",
      "awayTeamName": "Chennai Super Kings",
      "awayTeamLogo": "https://cdn.sportmonks.com/images/teams/csk.png",
      "awayTeamShortCode": "CSK",
      "scheduledStartTime": "2026-08-20T14:00:00.000Z",
      "locksAt": "2026-08-20T14:00:00.000Z",
      "hasSubmitted": false,
      "questions": [
        {
          "id": "3a7d5f10-88bc-4e21-9f0a-2b6c8d1e4f77",
          "questionType": "MATCH_WINNER",
          "questionText": "Who will win the match?",
          "points": 50,
          "displayOrder": 0,
          "options": [
            {
              "key": "1979",
              "label": "Mumbai Indians",
              "meta": { "side": "HOME", "logo": "https://cdn.sportmonks.com/images/teams/mi.png", "shortCode": "MI" }
            },
            {
              "key": "1976",
              "label": "Chennai Super Kings",
              "meta": { "side": "AWAY", "logo": "https://cdn.sportmonks.com/images/teams/csk.png", "shortCode": "CSK" }
            }
          ]
        }
      ]
    }
  ]
}
```

### Fields

| Field | Type | Notes |
|---|---|---|
| `setId` | `string` (uuid) | Pass to the submit endpoint. |
| `roomId` | `string` | Also the provider match id. Use it to deep-link into the game room. |
| `sport` | `string` | `CRICKET`, `FOOTBALL`, … |
| `matchFormat` | `string` | `T20`, `ODI`, `TEST`, `T10`, or `DEFAULT` for sports without formats. |
| `leagueName` / `leagueLogo` | `string` | May be absent or null on older rooms — guard the image. |
| `homeTeam*` / `awayTeam*` | `string` | Name, logo, short code. May be absent or null. |
| `scheduledStartTime` | ISO string | Match start. |
| `locksAt` | ISO string | **Predictions close at this moment.** Drive the countdown from it. |
| `hasSubmitted` | `boolean` | `true` → render read-only, submit button disabled. Always present. |
| `submittedAt` | ISO string | **Key omitted** unless `hasSubmitted` is true. |
| `questions[]` | array | See below. |

**`questions[]`**

| Field | Type | Notes |
|---|---|---|
| `id` | `string` (uuid) | Send back as `questionId`. |
| `questionType` | `string` | Currently only `MATCH_WINNER`. Do not hardcode UI on this — use `questionText`. |
| `questionText` | `string` | Display as-is. Admin-editable. |
| `points` | `number` | Fanith points for getting this one right. Show it. |
| `displayOrder` | `number` | Already sorted; use it if you re-sort. |
| `selectedOptionKey` | `string` | The user's pick. **Key omitted** when not yet submitted. |
| `options[]` | array | `key` (submit this), `label` (display), `meta` (optional display extras). |

`meta` is **display only** — never grade or branch business logic on it. Treat it as optional and possibly containing new fields later.

> On this endpoint `correctOptionKey`, `outcome` and `pointsAwarded` are **never returned**, even for a submitted match. They only exist on `/results`.

---

## Pending Results — `GET /api/v1/match-predictions/pending`

Submitted predictions that are awaiting grading. The caller is derived from the JWT; no query parameters or request body are accepted.

```http
GET /api/v1/match-predictions/pending
Authorization: Bearer <JWT>
```

`data` is an array of submitted match sets. Empty data is normal:

```json
{ "success": true, "data": [] }
```

Each row contains the match-summary fields, `locksAt`, `submittedAt`, submitted `questions` (including `selectedOptionKey`), and backend status fields `setStatus` and `roomStatus`.

Business rule: render the Results tab's pending state from this endpoint when `/results` is empty. Do not infer pending state from `/upcoming`, timestamps, or client-side match status because a locked set may already have left Upcoming.

---

## 5. `GET /api/v1/match-predictions/results`

Graded predictions from the last 24 hours.

### Request

No query parameters.

```http
GET /api/v1/match-predictions/results
Authorization: Bearer <JWT>
```

### Response `200`

Array sorted by `settledAt` descending, capped at 100. Empty array is normal.

```json
{
  "success": true,
  "data": [
    {
      "setId": "9f1c8b2e-4d3a-4c5e-9a7b-1e2f3a4b5c6d",
      "roomId": "68519",
      "sport": "CRICKET",
      "matchFormat": "T20",
      "leagueName": "Indian Premier League",
      "leagueLogo": "https://cdn.sportmonks.com/images/leagues/ipl.png",
      "homeTeamName": "Mumbai Indians",
      "homeTeamLogo": "https://cdn.sportmonks.com/images/teams/mi.png",
      "homeTeamShortCode": "MI",
      "awayTeamName": "Chennai Super Kings",
      "awayTeamLogo": "https://cdn.sportmonks.com/images/teams/csk.png",
      "awayTeamShortCode": "CSK",
      "scheduledStartTime": "2026-08-20T14:00:00.000Z",
      "correctCount": 1,
      "incorrectCount": 0,
      "pointsEarned": 50,
      "settledAt": "2026-08-20T18:12:04.000Z",
      "settlementNote": null,
      "questions": [
        {
          "id": "3a7d5f10-88bc-4e21-9f0a-2b6c8d1e4f77",
          "questionType": "MATCH_WINNER",
          "questionText": "Who will win the match?",
          "points": 50,
          "displayOrder": 0,
          "selectedOptionKey": "1979",
          "correctOptionKey": "1979",
          "outcome": "CORRECT",
          "pointsAwarded": 50,
          "options": [
            { "key": "1979", "label": "Mumbai Indians", "meta": { "side": "HOME", "shortCode": "MI" } },
            { "key": "1976", "label": "Chennai Super Kings", "meta": { "side": "AWAY", "shortCode": "CSK" } }
          ]
        }
      ]
    }
  ]
}
```

### Result-specific fields

| Field | Type | Notes |
|---|---|---|
| `correctCount` | `number` | Questions answered correctly. |
| `incorrectCount` | `number` | Questions answered wrongly. |
| `pointsEarned` | `number` | Total credited for this match. |
| `settledAt` | ISO string | When the result was declared. **The 24h visibility window runs from here, not from match end.** |
| `settlementNote` | `string \| null` | Non-null when something unusual happened — see below. |
| `questions[].correctOptionKey` | `string \| null` | The winning option. **Null when the match produced no result.** |
| `questions[].outcome` | `"CORRECT" \| "INCORRECT"` | There is no third state. |
| `questions[].pointsAwarded` | `number` | Points actually credited for this answer. `0` when incorrect. |

### The no-result case — handle this explicitly

If a match is **abandoned, drawn, or never produces a winner**, every answer is graded `INCORRECT` and `correctOptionKey` is `null`. That is intended behaviour, not a bug.

Detect it as: `correctOptionKey === null` on a settled question.

Do **not** render "the correct answer was —" in that case. Render `settlementNote` instead, or a fallback like *"This match had no result. No points were awarded."* Showing a user "you got it wrong" next to a blank correct answer reads as a broken screen.

`settlementNote` examples:
- `"MATCH_WINNER: Provider reported no winner (draw, tie, or abandoned)"`
- `"Match did not complete within 48h of its scheduled start"`

### Race between the two tabs

`pointsEarned` is credited a moment **after** the result is written. In a narrow window (typically under a second, longer if the points service is retrying) a result can appear with `pointsEarned: 0` while `outcome` is `CORRECT`. Rather than special-casing it, prefer `pointsAwarded` per question for the "you earned X" line, and re-fetch on pull-to-refresh. The push notification is only sent after points land, so a notification-driven open always shows the final number.

---

## 6. `POST /api/v1/match-predictions/:setId/submit`

Record the user's picks. **One shot — every question in one call, no edits afterwards.**

### Request

```http
POST /api/v1/match-predictions/9f1c8b2e-4d3a-4c5e-9a7b-1e2f3a4b5c6d/submit
Authorization: Bearer <JWT>
Content-Type: application/json
```

```json
{
  "answers": [
    { "questionId": "3a7d5f10-88bc-4e21-9f0a-2b6c8d1e4f77", "selectedOptionKey": "1979" }
  ]
}
```

| Field | Type | Rules |
|---|---|---|
| `answers` | array | 1–20 items. **Must contain every question in the set, exactly once.** |
| `answers[].questionId` | `string` (uuid) | Must belong to this set. |
| `answers[].selectedOptionKey` | `string` | Must match one of that question's `options[].key`. Max 100 chars. |

`setId` must be a valid UUID or the request fails with `400` before reaching any logic.

### Response `201`

```json
{
  "success": true,
  "data": {
    "submissionId": "b4e1d9c7-2f8a-4b16-9c3d-5e7f8a9b0c1d",
    "submittedAt": "2026-08-20T09:41:22.318Z"
  }
}
```

On success: flip that match to read-only immediately. Don't wait for a refetch.

### Failures

| Status | When | Suggested UI |
|---|---|---|
| `400` | Not all questions answered, a duplicate `questionId`, an option key that doesn't exist, malformed body | Inline validation. Should be unreachable if you gate the button correctly. |
| `403` | Match already started, or start time already passed | Toast + move the card out of the picker state, then refetch. |
| `403` | Match starts more than 24h out | Refetch — your list is stale. |
| `403` | Account is a simulated (bot) account | Not reachable for real users. |
| `404` | `setId` unknown, or user not found | Refetch the list. |
| `409` | **Already submitted for this match** | Treat as success-ish: show the existing prediction, refetch. Do not surface a scary error. |

### Why `409` matters

The server enforces one submission per user per match with a database uniqueness constraint. A double-tapped button, a retried request on a flaky network, or two devices at once will produce a `409` on the second attempt — the first submission stands and is unchanged.

**Treat `409` as "already done", not as a failure.** Refetch `/upcoming` and render the locked-in state. Also disable the submit button on first tap so the common case never reaches this path.

---

## 7. Push notification

Sent once per user, after their prediction is graded and points are credited.

- **type:** `MATCH_PREDICTION_RESULT`
- **Audience:** only users who submitted a prediction for that match.
- **Cannot be turned off.** It is a locked notification type — it ignores the user's notification preferences and cannot be disabled from the CMS, because it is the only signal that points landed.

**Title:** `Your prediction paid off! 🎯` (when points > 0) or `Prediction result`
**Body:** `1/1 correct on Mumbai Indians vs Chennai Super Kings. You earned 50 points.`

### Data payload

⚠️ **FCM data values are all strings.** Numbers arrive as `"50"`, not `50`. Parse before doing arithmetic or comparisons.

```json
{
  "type": "MATCH_PREDICTION_RESULT",
  "setId": "9f1c8b2e-4d3a-4c5e-9a7b-1e2f3a4b5c6d",
  "matchId": "68519",
  "roomId": "b7c2a1d4-...",
  "homeTeamName": "Mumbai Indians",
  "awayTeamName": "Chennai Super Kings",
  "correctCount": "1",
  "incorrectCount": "0",
  "pointsEarned": "50"
}
```

Note `matchId` (provider match id, same as `roomId` in the REST responses) and `roomId` (the room's internal UUID) are **different values** here. For deep-linking into the Results tab, key off `setId`.

Tapping should open the **Results** tab, ideally scrolled to that `setId`. If the user opens it more than 24h after settlement the result is gone — fall back to the tab's empty state rather than an error.

### Known duplicate

A user who predicted also receives the existing `MATCH_RESULT` broadcast for the same match, so they may get **two pushes within a short window**. This is a known backend issue, not a client bug — don't build client-side dedupe around it, it will be fixed server-side.

---

## 8. Rules the UI must respect

1. **Submit is all-or-nothing.** Keep the button disabled until every question has a selection. A partial submit is rejected.
2. **Submissions are final.** No edit, no delete, no re-submit. Once `hasSubmitted` is true the card is read-only forever.
3. **The countdown is display only.** Drive it from `locksAt`, but the server re-checks live match state at submit — a match can start early. Always be ready for a `403` even while your timer still shows time remaining.
4. **Never compute the window client-side.** Don't filter by `scheduledStartTime` yourself; the server already returns only what's eligible. Client-side filtering will disagree with the server on clock skew.
5. **Render `questions` as a list.** One question today, more later.
6. **Points are per question.** With multiple questions, `points` can differ per question. Show `points` from each question, not a match-level total.
7. **Empty arrays are normal.** No matches in the window, or no recent results — both return `[]` with `200`.
8. **Guests can predict.** Any authenticated user, including device/guest accounts. No extra gating needed.
9. **Results expire.** 24h after `settledAt` an item vanishes from `/results` permanently. Points stay in the user's balance and transaction history regardless — only the card expires.

### Suggested submit flow

```
user taps option        → local state only, no network
all questions answered  → enable submit
user taps submit        → disable button, POST
  201                   → mark read-only, show submittedAt
  409                   → mark read-only (already submitted), refetch quietly
  403                   → toast "predictions closed", refetch list
  400                   → toast generic error, re-enable button
  network error         → re-enable button, allow retry (a retry that
                          actually landed will come back 409, handled above)
```

---

## 9. Error reference

| Status | `message` | Cause |
|---|---|---|
| 400 | `All N question(s) must be answered before submitting` | Incomplete `answers` |
| 400 | `Question <id> answered more than once` | Duplicate `questionId` |
| 400 | `Question <id> does not belong to this match` | Wrong `setId`/`questionId` pairing |
| 400 | `"<key>" is not a valid option for question <id>` | Bad `selectedOptionKey` |
| 400 | `This match has no prediction questions` | Data issue — report it |
| 400 | *(array of strings)* | Body failed validation (bad uuid, missing field, wrong type) |
| 401 | — | Missing/expired JWT. Refresh and retry. |
| 403 | `The match has already started` | Window closed |
| 403 | `Predictions open 24h before the match starts` | Stale list |
| 403 | `Predictions are closed for this match` | Set no longer accepting |
| 403 | `Simulated accounts cannot submit predictions` | Bot account |
| 404 | `Prediction set not found` | Bad/stale `setId` |
| 404 | `Match not found` | Room missing — report it |
| 409 | `You have already submitted a prediction for this match` | Duplicate submit — treat as already done |

---

## 10. Admin endpoints (CMS only)

Not for the app. Listed for completeness — all require `Authorization: Bearer <JWT>` plus the `match_prediction_management` permission, and are already wired into the admin panel.

**Base path:** `/api/v1/admin/match-predictions`

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/templates` | List question templates (`?sport=`, `?format=`) |
| `POST` | `/templates` | Create a template |
| `PATCH` | `/templates/:id` | Update text, points, params, active state |
| `DELETE` | `/templates/:id` | Delete an unused template (`409` once used) |
| `GET` | `/sets` | List prediction sets (`?status=`, `?sport=`, `?page=`, `?limit=`) |
| `GET` | `/sets/summary` | Set counts by status |
| `GET` | `/sets/:setId/questions` | Frozen questions for one match |
| `POST` | `/sets/:setId/settle` | Manually settle a stuck `LOCKED` set |

---

## Appendix — how a prediction set reaches the app

Useful when a match you expect isn't showing up.

1. A background job creates a prediction set for eligible matches up to **48h** ahead. Eligible = real game room (not demo), visible in app, sport active, and a template exists for that `(sport, format)` pair.
2. The set becomes visible to users once the match is within **24h** — this is what `/upcoming` returns.
3. At the scheduled start (or the moment the match goes live, whichever is first) the set locks. Submissions stop.
4. When the match finishes, the result is fetched from the sports provider and every answer is graded. Points are credited per correct answer.
5. The result appears on `/results` and stays for **24h from settlement**.
6. If a match never finishes, the set is force-settled 48h after its scheduled start — all answers `INCORRECT`, with a `settlementNote` explaining why.

**A match with no predictions** most often means no template exists for its format (only cricket **T20** is configured today — ODI, Test and football matches get nothing), or the room predates the feature. That is expected, not a bug.
