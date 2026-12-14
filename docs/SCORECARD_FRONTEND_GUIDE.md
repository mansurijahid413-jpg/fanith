# Cricket Scorecard – Frontend Guide (Mobile App)

This guide explains how to build the **Scorecard** tab inside **Match Center** in a game room (design: `FanRoomScorecard.png`), and how to keep it live with the socket.

The backend code is written and tested, and its database table exists on DEV. The APIs below will work on DEV once the backend change is deployed there.

---

## How it works

The backend builds the full scorecard and gives it to you ready to show. You don't calculate anything: strike rate, economy, run rate, "c Bumrah b Pandya" text, fall of wickets and partnerships all come ready.

| What | How |
|---|---|
| First load | `GET /api/v1/rooms/{roomId}/scorecard` |
| Live changes | Socket event `scorecard:updated`, only after you send `scorecard:subscribe` |
| Stop live changes | Send `scorecard:unsubscribe` |

You get a new scorecard about once per ball (every 20–40 seconds during play). Each push is the **whole scorecard** (about 15 KB), not a diff. Just replace what you have.

Only users who have the Scorecard tab open get these pushes. So subscribe when the tab opens and unsubscribe when it closes.

---

## Step by step

### When the Scorecard tab opens

1. Send `scorecard:subscribe` with `{ roomId }` on the socket.
2. Call `GET /api/v1/rooms/{roomId}/scorecard`.
3. Show what you get.

Subscribe **first**, then call the API. If you do it the other way round, you can miss an update that happens in between.

Because you subscribe first, a socket push can arrive **before** the API answer. Always keep the **newer** one by comparing `updatedAt` (see "Keeping the newest data" below).

### While the tab is open

Listen for `scorecard:updated`. When it arrives, replace your scorecard with it (if it's newer).

### When the tab closes (or the user leaves the room)

Send `scorecard:unsubscribe` with `{ roomId }`.

### When the socket reconnects

After a reconnect the server forgets your subscription. If the Scorecard tab is still open:

1. Send `scorecard:subscribe` again.
2. Call the GET API again (you may have missed updates while offline).

---

## 1. REST API

`GET /api/v1/rooms/{roomId}/scorecard`

- `roomId` is the same room id you already use for `room:join` (the SportMonks match id, e.g. `72065`).
- Login token is optional. Send `Authorization: Bearer <token>` like other room APIs; it also works without one.

### Response (200)

```json
{
  "roomId": "72065",
  "scorecard": { ...see "Scorecard object" below... }
}
```

`scorecard` is **`null`** when:

- the match hasn't started yet (no ball bowled), or
- the room is not cricket (for example football).

When it's `null`, show an empty state like "Scorecard will appear once the match starts".

### Errors

| Code | When |
|---|---|
| 404 | Room id doesn't exist |

The first open of an **old** finished match can take 1–2 seconds, because the server fetches it once from the data provider and saves it. After that it's instant.

---

## 2. Socket

Use the **same socket connection** you already use for the room (namespace `/rooms`, token in `auth.token`). Nothing new to set up.

### Events you send

| Event | Data | Reply (ack) |
|---|---|---|
| `scorecard:subscribe` | `{ "roomId": "72065" }` | `{ "subscribed": true }` |
| `scorecard:unsubscribe` | `{ "roomId": "72065" }` | `{ "subscribed": false }` |

### Event you receive

| Event | Data |
|---|---|
| `scorecard:updated` | The **scorecard object** directly (same as `scorecard` in the GET response, not wrapped) |

### Example (socket.io-client)

```ts
// tab opened
socket.emit('scorecard:subscribe', { roomId });
const res = await api.get(`/api/v1/rooms/${roomId}/scorecard`);
setScorecardIfNewer(res.data.scorecard);

socket.on('scorecard:updated', setScorecardIfNewer);

// socket reconnected while tab is open
socket.on('connect', async () => {
  if (!scorecardTabOpen) return;
  socket.emit('scorecard:subscribe', { roomId });
  const res = await api.get(`/api/v1/rooms/${roomId}/scorecard`);
  setScorecardIfNewer(res.data.scorecard);
});

// tab closed / left room
socket.emit('scorecard:unsubscribe', { roomId });
socket.off('scorecard:updated', setScorecardIfNewer);
```

### Keeping the newest data

```ts
function setScorecardIfNewer(next) {
  if (!next) return;
  if (current && new Date(next.updatedAt) < new Date(current.updatedAt)) return; // older, ignore
  current = next;
  render();
}
```

The live score in the top header (`RCB 165/5 (18.2)`) does **not** change. It still comes from the existing `score:updated` event.

---

## 3. Scorecard object

### Top level

| Field | Type | Meaning |
|---|---|---|
| `matchId` | string | Same as roomId |
| `status` | string | Match status from provider, e.g. `"1st Innings"`, `"Innings Break"`, `"Finished"` |
| `note` | string | e.g. `"Target 203 runs"`, `"Warriors won by 36 runs"`. Can be empty |
| `innings` | array | One entry per innings, in order (see below) |
| `isFinal` | boolean | `true` = match is over and this scorecard won't change any more |
| `updatedAt` | string (ISO time) | When this version was made. Use it to keep the newest |

### Each item in `innings`

| Field | Type | Meaning |
|---|---|---|
| `inningsNumber` | number | 1, 2 (and 3, 4 in Test matches or super overs) |
| `isSuperOver` | boolean | `true` for a super over innings |
| `isCurrent` | boolean | `true` for the innings being played right now. All `false` once the match is over |
| `battingTeam` | `{ id, name, code }` or null | e.g. `{ "id": "63", "name": "Royal Challengers", "code": "RCB" }` |
| `bowlingTeam` | `{ id, name, code }` or null | The other team |
| `total` | object | `{ runs, wickets, overs, runRate }` → show as `142/3 (14.2 ov)` |
| `extras` | object | `{ total, byes, legByes, wides, noBalls, penalty }` |
| `batting` | array | Batters in batting order (see below) |
| `yetToBat` | array | Players who haven't batted. While the innings is on, show as "Yet to bat"; after it ends, as "Did not bat" |
| `bowling` | array | Bowlers in bowling order (see below) |
| `fallOfWickets` | array | In the order wickets fell |
| `partnerships` | array | In order, 1st wicket first |

### Each item in `batting`

| Field | Type | Show as |
|---|---|---|
| `id`, `name`, `shortName` | string | Design uses `shortName` (e.g. "Kohli") |
| `imageUrl` | string or null | Player photo (see "Things to handle") |
| `isCaptain` | boolean | Show the **C** badge |
| `isWicketKeeper` | boolean | Show a **WK** badge or † (optional) |
| `runs` | number | **R** column |
| `balls` | number | **B** column |
| `fours` | number | **4s** column |
| `sixes` | number | **6s** column |
| `strikeRate` | number | **S/R** column (already rounded to 2 decimals) |
| `dismissal` | string | Grey line under the name: `"c Bumrah b Pandya"`, `"lbw b Pandya"`, `"run out (Jadeja)"`, `"not out"`, or `"batting"` |
| `isOut` | boolean | |
| `isBatting` | boolean | `true` = at the crease right now. You can highlight these rows |
| `battingOrder` | number | Already sorted, just for reference |

### Each item in `bowling`

| Field | Show as |
|---|---|
| `shortName`, `imageUrl`, `id`, `name` | Name + photo |
| `overs` | **O** (e.g. `3.4`) |
| `maidens` | **M** |
| `runs` | **R** |
| `wickets` | **W** |
| `economy` | **Econ** (2 decimals) |
| `wides`, `noBalls` | Optional |
| `isBowling` | `true` = bowling the current over. You can highlight it |

### Each item in `fallOfWickets`

| Field | Show as |
|---|---|
| `wicket` | **Wkt** (1, 2, 3…) |
| `score` | **Score** (team score when the wicket fell, e.g. `45`) |
| `player.shortName` + `playerRuns` | **Batsman (Runs)** → `Kohli (64)` |
| `overs` | **Overs** (e.g. `5.2`) |

### Each item in `partnerships`

| Field | Show as |
|---|---|
| `wicket` | Which wicket (1 = openers) |
| `runs` | **Runs** |
| `balls` | Balls in the partnership (optional) |
| `batters` | Usually 2 items: `{ id, name, shortName, runs, balls }` → `Kohli (24) & Plessis (11)`. These are runs **made in this partnership**, not the batter's total |
| `endedAtOvers` | **Overs** when it ended. `null` if still going |
| `isUnbroken` | `true` = still batting together. Show with a `*` or "(not out)" |

Partnership `runs` includes extras, so the two batters' runs can add up to a bit less than the partnership total. That's correct.

---

## 4. Matching the design

| Design part | Data |
|---|---|
| Team tabs (RCB / MI) | One tab per item in `innings` (see "Tabs" below) |
| Batting table | `batting[]` |
| "Extras 12 (lb4 w6 nb2)" | `extras.total` + only the non-zero parts: `b` = byes, `lb` = legByes, `w` = wides, `nb` = noBalls, `p` = penalty |
| "Total 142/3 (14.2 ov)" | `total.runs` / `total.wickets` (`total.overs` ov) |
| Bowling table | `bowling[]` |
| "Fall of Wickets (3)" | `fallOfWickets.length` + rows |
| "Partnerships (2)" | `partnerships.length` + rows |

**Notes for the designer:**

- The last column in Fall of Wickets and Partnerships is **overs**, so label it "Overs", not "Score".
- The design has no "Yet to bat / Did not bat" row. We send `yetToBat`, so please add a small line under the batting table, e.g. "Yet to bat: Bumrah, Siraj".

### Tabs

- **T20 / ODI:** two innings, so two tabs labelled with `battingTeam.code` (RCB, MI).
- **Super over:** extra innings with `isSuperOver: true`. Show as an extra tab like "Super Over (MI)", or a section at the bottom.
- **Test match:** up to 4 innings and each team bats twice. Label tabs like "IND 1st Inn", "AUS 1st Inn", "IND 2nd Inn"…
- **Which tab to open first:** the one with `isCurrent: true`; if none (match over), the first tab.
- **Before the 2nd innings starts:** there is only 1 item in `innings`. Show the second team's tab as disabled, or hide it.

---

## 5. Things to handle

- **`scorecard: null`:** show the empty state (match not started / not cricket).
- **Photo missing:** `imageUrl` can be `null`, and some players get a provider placeholder picture (URL ends with `placeholder.png`). In both cases show your own default avatar.
- **Long names:** use `shortName` in tables and `name` on tap / in a player sheet.
- **During breaks** (innings break, drinks, rain): no new pushes come. That's normal; keep showing the last one.
- **`isFinal: true`:** the match is over. You can unsubscribe right away; it won't change any more.
- **Don't poll the API on a timer.** The socket push is enough. Only call the GET when the tab opens or after a reconnect.

---

## 6. Full example response

Shortened from a real match (only a few rows kept in each list):

```json
{
  "roomId": "72065",
  "scorecard": {
    "matchId": "72065",
    "status": "2nd Innings",
    "note": "Lions need 37 runs from 12 balls",
    "innings": [
      {
        "inningsNumber": 1,
        "isSuperOver": false,
        "isCurrent": false,
        "battingTeam": { "id": "63", "name": "Warriors", "code": "WAR" },
        "bowlingTeam": { "id": "64", "name": "Lions", "code": "HL" },
        "total": { "runs": 219, "wickets": 4, "overs": 20, "runRate": 10.95 },
        "extras": { "total": 4, "byes": 0, "legByes": 1, "wides": 3, "noBalls": 0, "penalty": 0 },
        "batting": [
          {
            "id": "43328",
            "name": "Jordan Hermann",
            "shortName": "Hermann",
            "imageUrl": "https://cdn.sportmonks.com/images/cricket/players/0/43328.png",
            "isCaptain": false,
            "isWicketKeeper": true,
            "battingOrder": 1,
            "runs": 24,
            "balls": 10,
            "fours": 3,
            "sixes": 1,
            "strikeRate": 240,
            "dismissal": "c Fortuin b Manack",
            "dismissalType": "Catch Out",
            "isOut": true,
            "isBatting": false
          },
          {
            "id": "57391",
            "name": "Matthew De Villiers",
            "shortName": "De Villiers",
            "imageUrl": "https://cdn.sportmonks.com/images/cricket/placeholder.png",
            "isCaptain": false,
            "isWicketKeeper": false,
            "battingOrder": 4,
            "runs": 71,
            "balls": 39,
            "fours": 8,
            "sixes": 3,
            "strikeRate": 182.05,
            "dismissal": "not out",
            "dismissalType": null,
            "isOut": false,
            "isBatting": false
          }
        ],
        "yetToBat": [
          {
            "id": "657",
            "name": "Beuran Hendricks",
            "shortName": "Hendricks",
            "imageUrl": "https://cdn.sportmonks.com/images/cricket/players/17/657.png",
            "isCaptain": false,
            "isWicketKeeper": false
          }
        ],
        "bowling": [
          {
            "id": "6463",
            "name": "Gerald Coetzee",
            "shortName": "Coetzee",
            "imageUrl": "https://cdn.sportmonks.com/images/cricket/players/31/6463.png",
            "isCaptain": false,
            "isWicketKeeper": false,
            "overs": 4,
            "maidens": 0,
            "runs": 47,
            "wickets": 0,
            "economy": 11.75,
            "wides": 2,
            "noBalls": 0,
            "isBowling": false
          }
        ],
        "fallOfWickets": [
          {
            "wicket": 1,
            "score": 36,
            "overs": 2.4,
            "player": { "id": "43328", "name": "Jordan Hermann", "shortName": "Hermann" },
            "playerRuns": 24
          }
        ],
        "partnerships": [
          {
            "wicket": 1,
            "runs": 36,
            "balls": 16,
            "batters": [
              { "id": "43328", "name": "Jordan Hermann", "shortName": "Hermann", "runs": 24, "balls": 10 },
              { "id": "642", "name": "Sibonelo Makhanya", "shortName": "Makhanya", "runs": 11, "balls": 6 }
            ],
            "endedAtOvers": 2.4,
            "isUnbroken": false
          },
          {
            "wicket": 5,
            "runs": 39,
            "balls": 17,
            "batters": [
              { "id": "57391", "name": "Matthew De Villiers", "shortName": "De Villiers", "runs": 10, "balls": 6 },
              { "id": "686", "name": "Patrick Kruger", "shortName": "Kruger", "runs": 29, "balls": 11 }
            ],
            "endedAtOvers": null,
            "isUnbroken": true
          }
        ]
      }
    ],
    "isFinal": false,
    "updatedAt": "2026-12-10T14:32:05.120Z"
  }
}
```

---

## 7. Testing on DEV

- **Finished match:** call the GET with any completed cricket room id. You should get the full scorecard with `isFinal: true` (first call may take 1–2 seconds).
- **Not-started match:** call it with an upcoming room. You should get `"scorecard": null`.
- **Live match:** open the Scorecard tab during a live cricket match. Within about a minute of a run being scored, a `scorecard:updated` event should arrive.

---

## Checklist

- [ ] Scorecard tab subscribes first, then calls the GET
- [ ] Listens to `scorecard:updated` and keeps the newest by `updatedAt`
- [ ] Unsubscribes when the tab closes or the user leaves the room
- [ ] Re-subscribes and re-fetches after a socket reconnect
- [ ] Empty state when `scorecard` is `null`
- [ ] One tab per innings; super over and Test innings labelled clearly
- [ ] Default avatar when `imageUrl` is null or a placeholder
- [ ] Captain **C** badge from `isCaptain`
- [ ] "Yet to bat" / "Did not bat" line from `yetToBat`
