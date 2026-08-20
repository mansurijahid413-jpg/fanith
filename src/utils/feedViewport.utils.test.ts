import { FeedItemLayout, getMostVisibleVideoId } from './feedViewport.utils';

const layout = (
    id: string,
    y: number,
    height: number,
    isVideo = true,
): FeedItemLayout => ({ id, y, height, isVideo });

describe('getMostVisibleVideoId', () => {
    it('returns null when no video is sufficiently visible', () => {
        expect(getMostVisibleVideoId([
            layout('image-post', 0, 240, false),
            layout('offscreen-video', 800, 240),
        ], { offsetY: 0, height: 600 })).toBeNull();
    });

    it('does not activate a video below the 35% visibility threshold', () => {
        expect(getMostVisibleVideoId([
            layout('barely-visible-video', 250, 300),
        ], { offsetY: 0, height: 350 })).toBeNull();
    });

    it('selects the video with the largest viewport overlap', () => {
        expect(getMostVisibleVideoId([
            layout('top-video', 0, 240),
            layout('dominant-video', 220, 240),
        ], { offsetY: 100, height: 400 })).toBe('dominant-video');
    });

    it('uses proximity to the viewport centre to break equal-overlap ties', () => {
        expect(getMostVisibleVideoId([
            layout('upper-video', -100, 300),
            layout('centre-video', 100, 200),
        ], { offsetY: 0, height: 300 })).toBe('centre-video');
    });
});
