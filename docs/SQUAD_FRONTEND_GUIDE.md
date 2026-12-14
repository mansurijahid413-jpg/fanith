# Match Squad – Frontend Guide (Mobile App)

This guide explains how to build the **Squad** tab inside **Match Center** in a game room (design: `GameRoomScoreboard.png`).

The backend code is written and tested. The API will work on DEV once the backend change is deployed there.

---

## How it works

One API gives you both teams' players for the match. For each player it tells you:

- name and photo
- captain (C) and wicketkeeper (WK)
- role: batsman, bowler, all-rounder or wicketkeeper
- **global rank**: the player's position on the all-players Fanith leaderboard
- **Fanith points (FP)**
- whether the logged-in user **follows** the player

| What | How |
|---|---|
| Load the squad | `GET /api/v1/rooms/{roomId}/squad` |
| Follow a player | `POST /api/v1/follow/entity` (existing API) |
| Unfollow a player | `DELETE /api/v1/follow/entity` (existing API) |

There is no socket for this tab. Call the API when the tab opens.

---

## Before the toss vs after the toss

SportMonks gives the real playing XI only around the toss, usually about 30 minutes before the match starts.

| `source` | When | What `players` holds | Captain / WK |
|---|---|---|---|
| `"SQUAD"` | Lineup not announced yet | The team's **full current squad** (can be 20+ players), sorted by name | Always `false` (not known yet) |
| `"LINEUP"` | Lineup announced (toss onwards, and for finished matches) | The **playing XI** | Real values |

`isLineupAnnounced` is just `source === "LINEUP"`, for convenience.

**Tip:** while `source` is `"SQUAD"`, you can show a small note such as "Playing XI not announced yet".

---

## The API

### Request

```
GET /api/v1/rooms/{roomId}/squad
Authorization: Bearer <token>      (optional)
```

| Param | Where | Required | Notes |
|---|---|---|---|
| `roomId` | path | yes | Same room id you use everywhere else (the SportMonks match id), e.g. `68519` |
| `Authorization` | header | no | Send it when the user is logged in (guest accounts too). Without it, `isFollowing` is always `false`. |

### Response `200 OK`

```json
{
  "roomId": "68519",
  "sport": "CRICKET",
  "source": "LINEUP",
  "isLineupAnnounced": true,
  "teams": [
    {
      "teamId": "8",
      "name": "Royal Challengers Bengaluru",
      "shortCode": "RCB",
      "logo": "https://cdn.sportmonks.com/images/cricket/teams/8/8.png",
      "isHome": true,
      "players": [
        {
          "playerId": "3f0c6a8e-1b5f-4c1e-9d7a-2a4f1b9e7c11",
          "externalPlayerId": "54",
          "name": "Virat Kohli",
          "imageUrl": "https://cdn.sportmonks.com/images/cricket/players/54/54.png",
          "role": "BATSMAN",
          "isCaptain": true,
          "isWicketKeeper": false,
          "isSubstitute": false,
          "globalRank": 150,
          "fanithPoints": 2209,
          "isFollowing": false
        },
        {
          "playerId": "9a1d2c33-7e4b-4f8a-b1c2-5d6e7f8a9b00",
          "externalPlayerId": "71",
          "name": "Dinesh Karthik",
          "imageUrl": "https://cdn.sportmonks.com/images/cricket/players/71/71.png",
          "role": "WICKET_KEEPER",
          "isCaptain": false,
          "isWicketKeeper": true,
          "isSubstitute": false,
          "globalRank": 212,
          "fanithPoints": 1830,
          "isFollowing": true
        }
      ],
      "substitutes": [
        {
          "playerId": null,
          "externalPlayerId": "90412",
          "name": "New Player",
          "imageUrl": null,
          "role": null,
          "isCaptain": false,
          "isWicketKeeper": false,
          "isSubstitute": true,
          "globalRank": null,
          "fanithPoints": 0,
          "isFollowing": false
        }
      ]
    },
    {
      "teamId": "6",
      "name": "Mumbai Indians",
      "shortCode": "MI",
      "logo": "https://cdn.sportmonks.com/images/cricket/teams/6/6.png",
      "isHome": false,
      "players": [ "... same shape ..." ],
      "substitutes": []
    }
  ]
}
```

`teams` always has **2 items**: home team first (`isHome: true`), away team second. They match the two team buttons (RCB / MI) at the top of the tab.

### Top-level fields

| Field | Type | Meaning |
|---|---|---|
| `roomId` | string | The room id you asked for |
| `sport` | string | `"CRICKET"` (football rooms also work, but only ever with `source: "SQUAD"`) |
| `source` | `"LINEUP"` \| `"SQUAD"` | See "Before the toss vs after the toss" above |
| `isLineupAnnounced` | boolean | `true` when `source` is `"LINEUP"` |
| `teams` | array (2) | Home team, then away team |

### Team fields

| Field | Type | Meaning |
|---|---|---|
| `teamId` | string | Provider team id (same as the room's `homeTeamId` / `awayTeamId`) |
| `name` | string | Full team name |
| `shortCode` | string \| null | e.g. `"RCB"`. Use it for the team switch buttons. |
| `logo` | string \| null | Team logo URL |
| `isHome` | boolean | `true` for the first team |
| `players` | Player[] | Playing XI (LINEUP) or full squad (SQUAD) |
| `substitutes` | Player[] | Bench / impact players. Always empty when `source` is `"SQUAD"`. Show them under a "Substitutes" heading, or hide them. Your choice. |

### Player fields

| Field | Type | Meaning / how to show it |
|---|---|---|
| `playerId` | string (UUID) \| null | **Our** player id. Use it for follow / unfollow and to open the player profile. `null` means the player isn't in our database yet. Then hide the follow button and don't make the row tappable. |
| `externalPlayerId` | string | SportMonks player id. Use it as the list key if `playerId` is null. |
| `name` | string | Full name |
| `imageUrl` | string \| null | Photo. Show a placeholder when null. |
| `role` | string \| null | `"BATSMAN"`, `"BOWLER"`, `"ALL_ROUNDER"`, `"WICKET_KEEPER"`, or `null` if not known. (Football: `"GOALKEEPER"`, `"DEFENDER"`, `"MIDFIELDER"`, `"FORWARD"`.) |
| `isCaptain` | boolean | Show the yellow **C** badge |
| `isWicketKeeper` | boolean | Show the blue **WK** badge (keeper **in this match**) |
| `isSubstitute` | boolean | `true` only for items in `substitutes` |
| `globalRank` | number \| null | The **Rank** column. Same number as the player's position on the all-players leaderboard. `null` (show "-") when the player isn't on the leaderboard. |
| `fanithPoints` | number | The **FP** column. Format it with commas, e.g. `2,209`. |
| `isFollowing` | boolean | `false` → show the follow (person +) icon. `true` → hide it (or show a "following" state). |

### Which icon to show next to the name

| `role` | Icon |
|---|---|
| `BATSMAN` | bat |
| `BOWLER` | ball |
| `ALL_ROUNDER` | bat + ball |
| `WICKET_KEEPER` | bat (the WK badge comes from `isWicketKeeper`, not from `role`) |
| `null` | no icon |

Show the **C** badge from `isCaptain` and the **WK** badge from `isWicketKeeper`. These are true only for this match. A player whose `role` is `WICKET_KEEPER` may not be keeping in this match.

### Order

- `source: "LINEUP"`: the order SportMonks gives (usually close to the batting order). Show it as is.
- `source: "SQUAD"`: sorted by name.

If you want the captain at the top, move the player with `isCaptain: true` to the top yourself.

### Errors

| Status | When |
|---|---|
| `404` | No room with that `roomId` |
| `500` | Something went wrong on our side. Show a retry button. |

If SportMonks is down, the API doesn't fail. It returns `source: "SQUAD"` (team squads from our database) and tries SportMonks again a minute later.

---

## Follow / unfollow (existing APIs)

The user must be logged in (token required).

**Follow**
```
POST /api/v1/follow/entity
Authorization: Bearer <token>
Content-Type: application/json

{ "type": "PLAYER", "entityId": "<playerId>" }
```

**Unfollow**
```
DELETE /api/v1/follow/entity
Authorization: Bearer <token>
Content-Type: application/json

{ "type": "PLAYER", "entityId": "<playerId>" }
```

- `entityId` is the squad API's **`playerId`** (UUID). **Not** `externalPlayerId`.
- After a successful call, flip `isFollowing` on that row yourself. You don't need to reload the squad.

---

## When to call the API

| Moment | What to do |
|---|---|
| Squad tab opens | Call the API |
| User switches RCB ↔ MI | **Don't** call again. Both teams are already in the response. Just show the other item of `teams`. |
| Tab is open and `source` is `"SQUAD"` while the match is about to start | Optional: call again every 2–3 minutes (or on pull-to-refresh), so the playing XI shows up soon after the toss |
| Pull-to-refresh | Call the API |

How fresh the data is:

- The squad / lineup is cached for **5 minutes** before the toss and **10 minutes** during the match (to catch impact-player changes).
- Rank and FP are cached for **1 minute**.
- `isFollowing` is always live.

---

## Quick checklist

- [ ] Send the token when logged in, otherwise `isFollowing` is always false
- [ ] Home team first, away team second
- [ ] Rank column = `globalRank` (show "-" for null)
- [ ] FP column = `fanithPoints` with commas
- [ ] C badge = `isCaptain`, WK badge = `isWicketKeeper`
- [ ] Role icon from `role`
- [ ] Follow button only when `playerId` is not null and `isFollowing` is false
- [ ] Follow API uses `playerId`, not `externalPlayerId`
- [ ] Note "Playing XI not announced yet" while `source` is `"SQUAD"`
