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

    const recordView = useCallback(async (postId: string) => {
        try {
            await viewPostApi({ postIds: [postId] }).unwrap();
        } catch (error) {
            console.error('Error recording view:', error);
        }
    }, [viewPostApi]);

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
        addComment,
    };
};
