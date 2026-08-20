import { useCallback } from 'react';
import {
    useLikePostMutation,
    useUnlikePostMutation,
    useViewPostMutation,
    useCommentPostMutation
} from '@/service/rtkQuery/endpoints/feedEndpoints';

export const useFeedActions = () => {
    const [likePostApi] = useLikePostMutation();
    const [unlikePostApi] = useUnlikePostMutation();
    const [viewPostApi] = useViewPostMutation();
    const [commentPostApi] = useCommentPostMutation();

    const toggleLike = useCallback(async (postId: string, isLiked: boolean) => {
        try {
            if (isLiked) {
                const result = await unlikePostApi(postId).unwrap();
                console.log("result", result);
            } else {
                await likePostApi(postId).unwrap();
            }
        } catch (error) {
            console.error('Error toggling like:', error);
        }
    }, [likePostApi, unlikePostApi]);

    const recordViews = useCallback(async (postIds: string[]) => {
        if (postIds.length === 0) return;

        try {
            await viewPostApi({ postIds }).unwrap();
        } catch {
            if (__DEV__) {
                console.error('[FeedActions] record_post_views_failed', { count: postIds.length });
            }
        }
    }, [viewPostApi]);

    const recordView = useCallback((postId: string) => recordViews([postId]), [recordViews]);

    const addComment = useCallback(async (postId: string, content: string) => {
        try {
            await commentPostApi({ postId, content }).unwrap();
        } catch (error) {
            console.error('Error adding comment:', error);
        }
    }, [commentPostApi]);

    return {
        toggleLike,
        recordView,
        recordViews,
        addComment,
    };
};
