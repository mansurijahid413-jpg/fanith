# Live match prediction CTA

## Business behavior

The Home live-match carousel pre-renders the prediction call-to-action for the focused upcoming-match card and its immediate neighbors. This keeps card height and CTA placement stable while swiping. The CTA is available only when the match start time is after now and no more than 24 hours away. Upcoming cards display a calendar/date and clock/time row, plus a dimmed locked countdown. Live, past, invalid-date, more-than-24-hour-away, and upcoming cards outside the immediate carousel range do not show the prediction CTA.

## Implementation

`src/components/layout/liveMatchLayout/MatchCard.tsx` derives visibility from `!isLive && isPredictionCtaVisible && isUpcomingWithinPredictionWindow`. `LiveMatches.tsx` marks the focused card plus one neighbor on each side as CTA-visible, before carousel momentum ends. The carousel uses a card-width snap interval and matching side padding, keeping the settled card centered.

## Motion behavior

The initially focused CTA expands with a 260ms ease-out. Pre-rendered neighbor CTAs render immediately at their final size and opacity, so they are already present before reaching center. A CTA remains mounted through its 180ms exit animation when it leaves the immediate carousel range.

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
