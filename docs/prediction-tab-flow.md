# Match prediction flow

## Purpose

The Predict tab lets an authenticated user submit one final answer for every question in an upcoming match prediction set. The Results tab shows that user's settled sets from the last 24 hours. The app reads available sets from `GET match-predictions/upcoming`, writes one atomic submission with `POST match-predictions/:setId/submit`, and reads graded results from `GET match-predictions/results`.

## User flow

```text
Home match CTA
  -> Prediction tab opens with that room preselected
  -> User selects answers locally
  -> Lock confirmation
  -> One submit request containing every answer
  -> Locked/read-only state
  -> My Predictions share preview
  -> Share & Challenge CTA
  -> Create/reuse server challenge URL
  -> Native share sheet sends exactly that URL

Prediction Results tab
  -> Fetch settled sets ordered by the backend
  -> Select a result card from the carousel
  -> Show per-question awarded points and total
  -> Open the 9:16 result-poster preview
  -> Wait for layout and remote assets, or use deterministic fallbacks
  -> Capture a 1080 x 1920 JPEG
  -> Open the native share sheet with adaptive copy and the app link
  -> For a created/joined challenge, show its Challenge Cohort below the matching card
```

The carousel still exposes every API-eligible set. A single set fills the prediction content width without navigation controls. Multiple sets show centered partial-preview cards with previous/next arrows; boundary arrows remain disabled. If the CTA room is absent, the first set is selected. Unsaved answers stay only in screen memory, are cleared together on Discard, and are never persisted before a successful submit.

## Rules and decisions

- Questions are rendered from the API list and sorted by `displayOrder`; no question count, type, or point value is hardcoded.
- Question illustrations are selected from a local `questionType` registry in `PredictionQuestionCard`: `MATCH_WINNER` uses the trophy, `FIRST_INNINGS_RUNS` uses the innings image, and `TOTAL_MATCH_WICKETS` uses the wicket image. A new visual type needs one registry entry; unknown types remain image-free.
- Each question card keeps its answer options in one horizontal row with equal-width buttons, constrained to the available content column. Long labels remain capped within their own button; no option can overflow the card.
- The DSEG `HH:MM:SS` countdown uses `locksAt`. It is display guidance only; the backend remains authoritative.
- At expiry, the app disables submission and refetches once. Focus and pull-to-refresh also refetch.
- `201` immediately marks the active screen read-only while RTK Query invalidates and refetches the server list. `409` is treated as already locked and refetched. `403` and `404` refetch availability. Other failures preserve drafts for retry.
- Results use `settledAt + 24 hours` only for the display countdown. The backend remains responsible for including/excluding result cards.
- When Results is empty but `GET /match-predictions/pending` returns rows, Results shows the pending-results state and its submitted matches. Pending is API-authoritative because a locked match may have already left Upcoming. If neither source has data, Results shows the first-prediction state.
- `correctOptionKey === null` is the no-result state for abandoned, drawn, cancelled, or otherwise unresolved matches. Show `settlementNote` or the documented fallback; never imply a correct answer exists.
- Challenge cohorts use only `GET match-predictions/challenges/:code/leaderboard`; the game-room leaderboard is never repurposed.
- The legacy perfect-prediction bonus is omitted because the supplied API has no corresponding field.
- Result sharing uses a dedicated, brand-locked dark poster instead of capturing the interactive result card. The visible Results tab remains unchanged.
- The poster mood and caption follow four deterministic outcomes: perfect, mixed, zero correct, and no result. A no-result poster never renders questions as incorrect.
- The poster shows the first three questions by `displayOrder`; a larger dynamic set renders a `+N more picks` indicator. Question count remains API-driven.
- The poster may show the authenticated user's username and profile photo. Initials, team short codes, and local surfaces remain visible under remote images so slow or failed image requests never leave blank content.
- Result-poster sharing stays promotional. Pre-match `Share & Challenge` uses the server-returned recipient-specific `shareUrl`; the client never constructs an invite URL.
- Capture controls are outside the poster. Output is a temporary 1080 x 1920 JPEG and does not request gallery permission.

## Failure handling

```text
Incomplete answers -> Lock disabled
Expired local timer -> submit disabled, refetch
Early backend lock (403) -> safe toast, refetch
Double submit (409) -> read server state, no scary error
Share capture failure -> native text/link share fallback
Share image timeout -> capture visible local fallbacks after 2.5 seconds
Native share cancellation -> keep preview open, do not report failure
Image and text sharing fail -> keep preview open with retry feedback
No-result payload -> show settlement note and zero awarded points
Expired result countdown -> refetch results once
Invalid/deleted challenge -> Challenge unavailable with Home CTA
Challenge board before participation -> do not render a cohort
Challenge link opens without session -> guest auth includes challengeCode
Challenge URL/code -> never log, send to analytics, or persist in the offline API cache
```

## Share and challenge flow

```text
Creator locks prediction
  -> Taps Share & Challenge
  -> POST /match-predictions/:setId/challenge
  -> AsyncStorage remembers setId -> challengeCode
  -> Native share sends API shareUrl

Invitee opens fanithapp://prediction-challenge/:code
  -> Pending code is saved locally before automatic guest auth
  -> GET challenge-targeted prediction (not /upcoming)
  -> Pending code clears once navigation to the challenge screen is ready
  -> POST submit with challengeCode
  -> setId -> challengeCode stays through Results expiry
  -> Result card fetches the matching challenge-only leaderboard
```

The pending invite has a deliberately short lifetime: it survives only long enough
to attach the code to guest auth and navigate to the target screen. Closing the
screen or relaunching the app does not reopen an unsubmitted challenge. The local
association is created only after a creator shares or invitee submits, because the
normal Results contract has `setId` but no challenge code. It is cleared on logout
and when the matching result leaves the 24-hour Results window. The first page
requests 100 participants; later pages are available through Load more. The current
user row receives the cohort highlight.

## Relevant implementation

- `src/service/rtkQuery/endpoints/matchPredictionEndpoints.ts` owns typed upcoming, challenge, submit, results, and leaderboard contracts.
- `App.tsx` captures custom challenge links before automatic navigation; `Applicaton.tsx` hydrates local challenge state and passes a pending code to guest auth.
- `src/screens/main/PredictionScreen.tsx` owns tab state, submission, the post-lock My Predictions preview, challenge sharing, results refresh, expiry, and result-preview visibility.
- `PredictionShareSheet.tsx` renders the post-lock prediction summary. Its CTA delegates invite creation and URL sharing to the screen, so the client never constructs a challenge link.
- `PredictionChallengeLeaderboard.tsx` renders the challenge-only cohort beneath its matching result card.
- `PredictionResultShareModal.tsx` owns poster readiness, capture, native sharing, cleanup, and text fallback.
- `PredictionResultPoster.tsx` owns the fixed-ratio brand visual and remote-image fallbacks.
- `src/utils/matchPrediction.utils.ts` provides tested validation, time, result-outcome, and adaptive share-copy logic.

Dev-only result-share logs contain only stage, outcome variant, format, and question count. Challenge logs never include user identity, team names, URLs, tokens, raw errors, or challenge codes.
