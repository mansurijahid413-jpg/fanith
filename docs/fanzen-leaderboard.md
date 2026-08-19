# FanZen Leaderboard

## Business behavior

The Home leaderboard has two views:

- Near You: five rank-adjacent users returned by `points/leaderboard/near-me`.
- Global: the first global users returned by `points/leaderboard`; the current user is kept visible in the fifth preview row when they are outside the first five but fewer than 999 ranks away from the global leader.

Both Home views use the `overall` period. The full Fanith screen continues to expose Today and Overall.

## Current-user and delta rules

- The backend marks the current user with `isCurrentUser` or returns them as `currentUser`.
- Home marks the current row using the current-user ID and displays its name as `You`.
- The green delta is calculated as `row.points - currentUser.points`.
- Positive Near You deltas render as `▲{delta}`. Global does not render delta badges.
- The current user and non-positive deltas do not render a badge.

## API flow

```text
Home
  |
  +-- GET points/leaderboard/near-me?period=overall&window=5
  |
  +-- GET points/leaderboard?period=overall&page=1&limit=20
  |
  v
Compact preview normalization
  |
  v
Near You / Global tab UI
```

The API response uses `data.users`, `data.currentUser`, and `data.currentUserRank`. Global pagination metadata remains available for the full-screen flow.

## Edge cases

- Missing profile images use the standard placeholder image.
- Missing or empty users render an empty-state message.
- A missing current user prevents delta badges from rendering.
- Near You and Global load independently, so a failed or delayed inactive tab does not block the active tab after its data is available.
