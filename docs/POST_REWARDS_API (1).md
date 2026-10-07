# Post Rewards — App API

Tells the composer what a post is worth **before** the user hits send, so the UI can show *"Posting this meme earns you 10 points"* and *"+15 if you tag a player"*.

**Endpoint:** `GET /api/v1/points/post-rewards`
**Service:** engagement-service (routed by the API gateway)
**Auth:** `Authorization: Bearer <JWT>`

Two numbers per post type. Nothing else.

---

## Contents

1. [Why this endpoint exists](#1-why-this-endpoint-exists)
2. [Request](#2-request)
3. [Response](#3-response)
4. [Picking the right row](#4-picking-the-right-row)
5. [Wording the tag bonus](#5-wording-the-tag-bonus)
6. [Rows can disappear](#6-rows-can-disappear)
7. [Caching](#7-caching)
8. [Full sample responses](#8-full-sample-responses)

---

## 1. Why this endpoint exists

The point values are **not constants**. They live in the `fanith_points` table and an admin can change any of them from the admin panel at any time. Hardcoding `10` in the app means the app lies the day someone changes it to `15`.

So: fetch this endpoint, render whatever it returns.

---

## 2. Request

```http
GET /api/v1/points/post-rewards
GET /api/v1/points/post-rewards?context=GAME_ROOM
Authorization: Bearer <JWT>
```

| Query | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `context` | `GENERAL_FEED` \| `GAME_ROOM` | no | `GENERAL_FEED` | Which composer the rules are for |

Use `GENERAL_FEED` for the main feed composer, `GAME_ROOM` for the composer inside a game room. Anything else is a 400.

---

## 3. Response

Wrapped in the standard success envelope:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Post rewards retrieved successfully",
  "data": { "context": "GENERAL_FEED", "posts": [] },
  "timestamp": "2026-08-31T10:14:02.118Z"
}
```

Everything below describes the contents of `data`.

### `data`

| Field | Type | Meaning |
|---|---|---|
| `context` | string | Echo of the context you asked for |
| `posts` | array | One row per kind of post that currently earns points |

### `posts[]`

| Field | Type | Meaning |
|---|---|---|
| `action` | string | Stable id for this row, e.g. `FEED_MEME`. Safe to switch on. Does not change when backend keys are renamed. |
| `postType` | string | `MEME` \| `REGULAR` \| `POLL` \| `TRIVIA` \| `STATS` |
| `label` | string | Human label, e.g. `"Meme post"`. Use it or use your own copy. |
| `requiresMedia` | boolean | Row applies only to posts carrying an image / gif / video |
| `points` | number | Points for creating the post |
| `tagPoints` | number | **Extra** points a tag adds. `0` means tagging adds nothing to this post type. |

`points` and `tagPoints` are separate numbers, not a total. Best case for one post = `points + tagPoints`.

---

## 4. Picking the right row

`postType` alone is **not** enough. A photo post and a text post are both `REGULAR` — they differ only by whether media is attached.

Match on `postType` **and** `requiresMedia`:

```ts
const rowFor = (rows: PostReward[], postType: string, hasMedia: boolean) =>
  rows.find(r => r.postType === postType && r.requiresMedia === hasMedia)
  ?? rows.find(r => r.postType === postType);
```

Or just match on `action` if you already know which composer tab the user is on:

| Composer tab | `action` |
|---|---|
| Feed → meme | `FEED_MEME` |
| Feed → photo / video | `FEED_IMAGE` |
| Feed → text only | `FEED_TEXT` |
| Feed → poll | `FEED_POLL` |
| Feed → trivia | `FEED_TRIVIA` |
| Feed → stats card | `FEED_STATS` |
| Room → meme | `ROOM_MEME` |
| Room → photo / video | `ROOM_MEDIA` |
| Room → poll | `ROOM_POLL` |
| Room → trivia | `ROOM_TRIVIA` |

---

## 5. Wording the tag bonus

`tagPoints` means different things in the two contexts, and the timing is different too. This matters for the copy.

### `GENERAL_FEED` — player / team tag

The user @mentions a player or team in the post. The bonus is **not** credited when the post goes up — an admin has to approve the tag first, and only then do the points land.

So write it as a *maybe*, not a promise:

> ✅ `+15 points when your tag is approved`
> ❌ `+15 points`

If the tag is rejected, only the base `points` stand.

### `GAME_ROOM` — event tag

The user attaches a live event tag (six, wicket, goal…). No approval anywhere — the bonus lands with the post, same instant as the base points.

> ✅ `+5 points with an event tag`

### Rows where `tagPoints` is 0

Text posts, polls, trivia and stats in the feed earn nothing extra for tagging. Hide the bonus line entirely for these — do not render `+0`.

---

## 6. Rows can disappear

A post type is returned **only** when its points are switched on and above zero in the admin panel. If an admin disables meme points, `FEED_MEME` vanishes from the array.

That matches the backend exactly: the award path refuses a disabled or zeroed key, so a missing row genuinely earns nothing.

Two consequences for the UI:

- **Never assume a row exists.** Look it up, and if it is missing, hide the points badge on that composer tab rather than showing `0`.
- **Never render a row you invented.** If it is not in the array, it pays nothing.

The same applies to `tagPoints` — a `0` there can mean either "tagging does nothing here" or "the bonus was switched off". Treat both the same way: no bonus line.

---

## 7. Caching

Values change rarely (only when an admin edits them), so a long cache is fine. Suggested: fetch once on app start or on first open of the composer, keep in memory, refresh on app foreground. No need to call it per post.

Do not persist across app versions without a refresh — a stale cached `10` outliving an admin change is exactly the bug this endpoint exists to prevent.

---

## 8. Full sample responses

### Feed

`GET /api/v1/points/post-rewards`

```json
{
  "context": "GENERAL_FEED",
  "posts": [
    {
      "action": "FEED_MEME",
      "postType": "MEME",
      "label": "Meme post",
      "requiresMedia": true,
      "points": 10,
      "tagPoints": 15
    },
    {
      "action": "FEED_IMAGE",
      "postType": "REGULAR",
      "label": "Photo / video post",
      "requiresMedia": true,
      "points": 10,
      "tagPoints": 10
    },
    {
      "action": "FEED_TEXT",
      "postType": "REGULAR",
      "label": "Text post",
      "requiresMedia": false,
      "points": 5,
      "tagPoints": 0
    },
    {
      "action": "FEED_POLL",
      "postType": "POLL",
      "label": "Poll",
      "requiresMedia": false,
      "points": 10,
      "tagPoints": 0
    },
    {
      "action": "FEED_TRIVIA",
      "postType": "TRIVIA",
      "label": "Trivia",
      "requiresMedia": false,
      "points": 10,
      "tagPoints": 0
    },
    {
      "action": "FEED_STATS",
      "postType": "STATS",
      "label": "Stats post",
      "requiresMedia": false,
      "points": 10,
      "tagPoints": 0
    }
  ]
}
```

### Game room

`GET /api/v1/points/post-rewards?context=GAME_ROOM`

```json
{
  "context": "GAME_ROOM",
  "posts": [
    {
      "action": "ROOM_MEME",
      "postType": "MEME",
      "label": "Meme post",
      "requiresMedia": true,
      "points": 10,
      "tagPoints": 5
    },
    {
      "action": "ROOM_MEDIA",
      "postType": "REGULAR",
      "label": "Photo / video post",
      "requiresMedia": true,
      "points": 5,
      "tagPoints": 5
    },
    {
      "action": "ROOM_POLL",
      "postType": "POLL",
      "label": "Poll",
      "requiresMedia": false,
      "points": 10,
      "tagPoints": 5
    },
    {
      "action": "ROOM_TRIVIA",
      "postType": "TRIVIA",
      "label": "Trivia",
      "requiresMedia": false,
      "points": 10,
      "tagPoints": 5
    }
  ]
}
```

> Numbers above are the current seeded defaults. They are examples, not a contract — read them from the response.

### TypeScript types

```ts
export type EarningContext = 'GENERAL_FEED' | 'GAME_ROOM';

export interface PostReward {
  action: string;
  postType: 'MEME' | 'REGULAR' | 'POLL' | 'TRIVIA' | 'STATS';
  label: string;
  requiresMedia: boolean;
  points: number;
  tagPoints: number;
}

export interface PostRewardsResponse {
  context: EarningContext;
  posts: PostReward[];
}
```

---

## Related

- `GET /api/v1/points/balance` — the user's current balance
- `GET /api/v1/points/history` — what they actually earned, after the fact
- `GET /api/v1/points/config` — the raw key/value dump of every point config (admin-ish, not for the composer)
