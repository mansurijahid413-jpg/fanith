# Live match prediction CTA

## Business behavior

The Home live-match carousel shows the prediction call-to-action only for the focused upcoming-match card. Upcoming cards display a calendar/date and clock/time row, plus a dimmed locked countdown. Live cards and off-screen upcoming cards do not show the prediction CTA.

## Implementation

`src/components/layout/liveMatchLayout/MatchCard.tsx` derives visibility from `!isLive && isActive`. `LiveMatches.tsx` updates `isActive` only after carousel momentum ends. The carousel uses a card-width snap interval and matching side padding, keeping the settled card centered.

## Motion behavior

The CTA expands with a 260ms ease-out and collapses with a 180ms ease-in. It remains mounted until the exit animation ends, preventing an abrupt removal while users swipe between cards. The animation begins only after the card has snapped into position.

## Prediction entry flow

```text
Focused upcoming match
  |
  v
Predict CTA
  |
  v
PredictionScreen
  |
  +-- Predict / Results visual tab state
  |
  +-- Select Match to Predict information tooltip
```

The CTA passes the selected match ID, league/start time, and both teams' IDs, names, short names, colors, and logo URLs. This preserves the selected-match context for the upcoming selector and API without persisting data locally.

## Current boundary

`PredictionScreen` intentionally contains only the top tab UI and the selector heading/tooltip. Tabs change visual state only. It makes no API request, stores no prediction, and renders no match carousel, questions, countdown, scoring, lock, or submit action.

The existing `AllPredictionScreen` remains a separate, read-only history view and is not used as the CTA destination. A missing match ID prevents navigation and emits only a dev-only reason code; logs never include team names, URLs, or user data.
