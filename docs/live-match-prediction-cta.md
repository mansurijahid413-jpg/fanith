# Home match cards and prediction entry

## Home match cards

Home shows ongoing fixtures in the Live Match carousel and upcoming fixtures in Matchday. Both sections use the same frame. The home team color appears on the left and the away team color appears on the right. Missing or invalid colors use red and blue, respectively.

Live cards show the match status, team names, and available scores with overs. The status reason takes precedence, followed by the status, match note, and matchup title. Tapping the card or **Enter Fan Room** opens the fan room for users with a supported team. Other users choose a team first.

## Matchday

The five tabs cover today and the following four days in the device’s time zone. Today is selected by default. Each tab shows only its date’s upcoming fixtures, ordered by kickoff. An empty date shows **No upcoming matches on this day**. A fixture needs a valid future kickoff to appear on a date tab. Active sponsors retain a link below their fixture.

**Predict** appears when the fixture’s room has an unsubmitted prediction set with questions and a future lock time. Tapping it opens that fixture in the existing prediction flow. Fixtures remain visible when predictions are unavailable, already submitted, or locked. Matchday checks the deadline again on tap.

## Implementation

`HomeScreen.tsx` loads the ongoing and scheduled match feeds and the existing upcoming-predictions query. Home refreshes those feeds on focus and pull-to-refresh. `LiveMatches.tsx` filters legacy cache entries to live fixtures. A successful empty live response clears the carousel.

`Matchday.tsx` renders the date tabs, fixture cards, and Predict button. `matchday.utils.ts` handles date filtering and matches prediction availability to room IDs. `GameRoomComponentSvg.tsx` provides the shared frame.
