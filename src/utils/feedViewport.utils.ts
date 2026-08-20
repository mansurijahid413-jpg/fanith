export interface FeedItemLayout {
    id: string;
    isVideo: boolean;
    y: number;
    height: number;
}

interface FeedViewport {
    offsetY: number;
    height: number;
}

const MIN_ACTIVE_VIDEO_VISIBLE_RATIO = 0.35;

/**
 * Returns the video occupying the largest visible area of the feed viewport.
 * A video must have at least 35% of its own height visible before autoplaying.
 */
export const getMostVisibleVideoId = (
    layouts: Iterable<FeedItemLayout>,
    viewport: FeedViewport,
): string | null => {
    if (viewport.height <= 0) return null;

    const viewportTop = Math.max(0, viewport.offsetY);
    const viewportBottom = viewportTop + viewport.height;
    const viewportCenter = viewportTop + viewport.height / 2;
    let selected: { id: string; overlap: number; centerDistance: number; y: number } | null = null;

    for (const layout of layouts) {
        if (!layout.isVideo || layout.height <= 0) continue;

        const overlap = Math.max(
            0,
            Math.min(layout.y + layout.height, viewportBottom) - Math.max(layout.y, viewportTop),
        );
        if (overlap / layout.height < MIN_ACTIVE_VIDEO_VISIBLE_RATIO) continue;

        const candidate = {
            id: layout.id,
            overlap,
            centerDistance: Math.abs(layout.y + layout.height / 2 - viewportCenter),
            y: layout.y,
        };

        if (
            !selected ||
            candidate.overlap > selected.overlap ||
            (candidate.overlap === selected.overlap && candidate.centerDistance < selected.centerDistance) ||
            (candidate.overlap === selected.overlap &&
                candidate.centerDistance === selected.centerDistance &&
                candidate.y < selected.y)
        ) {
            selected = candidate;
        }
    }

    return selected?.id ?? null;
};
