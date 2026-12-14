# Match Center "Info" tab — App API

The Info tab (Match, Series, Venue, Date/time, Status, Toss, Umpires, Weather) reads one new block, `matchInfo`, on an endpoint the app already calls. No new endpoint, no new socket event.

**Endpoint:** `GET /api/v1/rooms/match/:matchId` (same call that opens the room)
**Service:** engagement-service
**Auth:** optional (`Authorization: Bearer <JWT>` if logged in, works without)

---

## 1. The one rule

**Any field that is `null` → show `-` in that row.**

`null` means "not known yet" or "the data provider does not send it". The backend never sends placeholder text like "TBA" or "-", so the app decides how the dash looks.

Some values only arrive later in the match day:

| Row | When it fills in |
|---|---|
| Match, Series, Venue, Date / time | Always there (venue city can be `null` on older rooms) |
| Toss | About 30 minutes before start |
| Status line ("RCB batting") | Once the match is live |
| Umpires | Around match start (the provider has none for upcoming matches) |
| Weather | Rarely. The provider sends it on almost no matches, so expect `-` |
| Pitch report | **Not available.** No provider data. Remove "pitch" from the row label, or show `-` |

---

## 2. Request

```
GET /api/v1/rooms/match/71033
Authorization: Bearer <JWT>      (optional)
```

## 3. Response

Wrapped in the usual envelope (`{ success, statusCode, message, data, timestamp }`). Shown below is `data`, trimmed to the new part. All the existing room fields are unchanged.

### Live match, everything known

```json
{
  "id": "71033",
  "status": "1st Innings",
  "liveScore": { "...": "unchanged" },

  "matchInfo": {
    "matchTitle": "RCB vs MI",
    "series": "IPL 2027",
    "venue": "M.Chinnaswamy Stadium",
    "venueCity": "Bangalore",
    "startTime": "2027-11-21T14:00:00.000Z",
    "state": "LIVE",
    "statusText": "RCB batting",
    "toss": {
      "wonTeamId": "6",
      "wonTeamName": "Mumbai Indians",
      "wonTeamShortName": "MI",
      "decision": "bowling",
      "text": "MI won, chose to bowl"
    },
    "officials": {
      "onFieldUmpires": ["Nitin Menon", "Anil Chaudhary"],
      "tvUmpire": "Virender Sharma",
      "matchReferee": "Javagal Srinath"
    },
    "weather": null
  }
}
```

### Upcoming match (tomorrow)

```json
"matchInfo": {
  "matchTitle": "CSK vs KKR",
  "series": "IPL 2027",
  "venue": "MA Chidambaram Stadium",
  "venueCity": "Chennai",
  "startTime": "2027-11-22T14:00:00.000Z",
  "state": "UPCOMING",
  "statusText": null,
  "toss": null,
  "officials": null,
  "weather": null
}
```

### Finished match

```json
"matchInfo": {
  "...": "same as above",
  "state": "COMPLETED",
  "statusText": "Mumbai Indians won by 5 runs",
  "toss": { "...": "..." },
  "officials": { "...": "..." },
  "weather": null
}
```

---

## 4. Field reference

| Field | Type | Show in row | Notes |
|---|---|---|---|
| `matchTitle` | string | Match | Short codes, e.g. "RCB vs MI". Never null |
| `series` | string \| null | Series | Season name, else league name |
| `venue` | string \| null | Venue (line 1) | Stadium name |
| `venueCity` | string \| null | Venue (line 2) | Show "Venue, City" when both exist; just venue if city is null |
| `startTime` | ISO string \| null | Date / time | UTC. Format in the user's local time, e.g. "21 Nov, 7:30 PM" |
| `state` | `UPCOMING` \| `LIVE` \| `DELAYED` \| `COMPLETED` \| `ABANDONED` | Status (badge) | Never null. Green "LIVE" dot when `LIVE` |
| `statusText` | string \| null | Status (text after the badge) | "RCB batting" while live, result when finished, reason when delayed. Null → show just the badge |
| `toss` | object \| null | Toss | Show `toss.text`. Null → `-` |
| `toss.decision` | `batting` \| `bowling` \| null | – | Only if you want your own wording |
| `officials` | object \| null | Umpires | Null → `-` |
| `officials.onFieldUmpires` | string[] | Umpires | Join with ", ". Can be empty |
| `officials.tvUmpire` | string \| null | (optional extra line) | |
| `officials.matchReferee` | string \| null | (optional extra line) | |
| `weather` | string \| null | Weather | Plain text. Null → `-` |

---

## 5. Keeping it fresh

`matchInfo` is not pushed by socket. Fetch it again:

- when the user opens the Info tab,
- when a `flash:update` socket event with type `TOSS_RESULT` arrives (the toss came in), and
- when the `room:status` socket event arrives (match start, delay, match end).

Umpires usually land around match start, so the `room:status` refetch picks them up. No polling needed.

---

## 6. Football rooms

The block is there for football too. `toss` and `officials` are always `null` (no toss; referees not wired yet), so hide those two rows for football.
