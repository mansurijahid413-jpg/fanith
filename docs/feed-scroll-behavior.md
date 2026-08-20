# Feed Scroll Behavior

## Business rule

The feed must make text-only posts compact and continuously scrollable. A post may only occupy the height its content needs; users must never need to swipe past a viewport-sized blank area to reach the next post.

## User flow

Open Fanboard
-> See compact text and media posts
-> Scroll with normal native momentum
-> Open a post, comment, like, share, or refresh
-> Load the next cursor page near the end of the list

## Implemented logic

- `FeedScreen.tsx` renders a vertical, variable-height `FlatList` with no snap interval or paging.
- `FeedPostComponent.tsx` uses a thin divider between natural-height posts. Feed media uses a 16:9 rounded frame; post-detail media remains unchanged.
- `feedViewport.utils.ts` selects the video with the largest visible viewport overlap. It must be at least 35% visible, then it autoplays muted; all other feed videos pause.
- Native video controls are disabled. A transparent press layer above focused video media reliably toggles pause/resume; each tap briefly shows a pause/play icon, and the play icon remains while manually paused.
- Video selection happens after a drag or momentum scroll settles, preventing playback state updates during an active scroll.
- Feed views are recorded once after a post is at least 50% visible for 250 ms, then sent in one 350 ms batched request. Scroll-depth analytics still emit at 25%, 50%, and 75%.

## Technical decisions

- Removed fixed item height and `getItemLayout`: posts now have variable height, so fixed offsets would be wrong.
- Retained clipping and a 0.5 viewport pagination threshold. FlatList uses short render batches every frame interval so mounting content does not monopolise the JS thread.
- Video selection uses measured row layout rather than snap position, because the feed can show multiple posts at once.
- Feed callbacks are memoized so an analytics or video-state update does not rerender unchanged visible posts.

## Edge cases

- No video, an off-screen video, or a video under 35% visible: no video plays.
- Equal video overlap: select the one closest to the viewport centre; if still tied, select the earlier post.
- A manual pause persists while the video remains focused. Once it loses focus, it resets so the video autoplays when focused again.
- Filter changes and pull-to-refresh clear stale video measurements before the refreshed list renders.
- A failed batched view request logs only a dev-only count; it never logs post or user data.
- Long text remains readable through the existing post-detail flow; the feed has no nested vertical scroller.

## Temporarily disabled

- Affiliate-card insertion/rendering is disabled in `FeedScreen.tsx`.
- Feed banner-ad sizing/rendering is disabled in `FeedPostComponent.tsx`.
- Affiliate API data remains untouched so either feature can be re-enabled without an API change.
