import { StyleSheet, Text, View, Image, TouchableOpacity, Alert, TextInput, Modal, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import React, { useMemo } from 'react';
import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { useSelector } from 'react-redux';
import { ProfilePost } from '@/utils/content.utils';
import { FEEDICONS } from '@/assets/svg/FeedSvg';
import Video from 'react-native-video';
import moment from 'moment';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useFeedActions } from '@/hooks/useFeedActions';
import { useDeletePostMutation, useUpdatePostMutation, useFlagPostMutation, useVotePollMutation, useVoteTriviaMutation } from '@/service/rtkQuery/endpoints/feedEndpoints';
import { useToastMessage } from '@/hooks/useToastMessage';
import PollOption, { PollOptionsGrid } from '../liveChatComponent/PollOption';
import TriviaOption from '../liveChatComponent/TriviaOption';
import CustomBottomSheet from '@/components/modals/CustomBottomSheet';
import BottomSheet from '@gorhom/bottom-sheet';
import { FlagReason } from '@Interface/feed.type';
import { fontSizes, useSharePost } from '@/utils/helper.utils';
import FastImage from '@d11/react-native-fast-image';
import { fontFamily } from '@/utils/fontIcon.utils';
import { IMAGES } from '@/assets';
import LikesBottomSheet from '../../modals/LikesBottomSheet';

interface PostCardProps {
  post: ProfilePost;
  onCommentPress?: (postId: string) => void;
  onGuestAction?: () => void;
  isGuest?: boolean;
  onPress?: () => void;
  onLikesCountPress?: (postId: string) => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, onCommentPress, onGuestAction, isGuest, onPress, onLikesCountPress }) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const { user } = useSelector((state: RootState) => state.AuthManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);
  const { toggleLike } = useFeedActions();
  const { sharePost } = useSharePost();

  const formatNumber = (num: number): string => {
    if (!num) return '0';
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}k`;
    }
    return num.toString();
  };

  const author: any = post.author || {};
  const caption = post.caption || '';
  const createdAt = post.createdAt || '';
  const mediaUrl = post.mediaUrl || '';
  const mediaType = post.mediaType || (post.type === 'photo' ? 'IMAGE' : post.type === 'video' ? 'VIDEO' : null);

  const likes = post.likeCount !== undefined ? post.likeCount : 0;
  const comments = post.commentCount !== undefined ? post.commentCount : 0;
  const views = post.viewCount !== undefined ? post.viewCount : 0;
  const shares = post.shareCount !== undefined ? post.shareCount : 0;

  const [localLikeCount, setLocalLikeCount] = useState(Number(likes));
  const [localIsLiked, setLocalIsLiked] = useState(!!post.isLikedByUser);

  useEffect(() => {
    setLocalLikeCount(Number(likes));
    setLocalIsLiked(!!post.isLikedByUser);
  }, [likes, post.isLikedByUser]);

  const [votePoll] = useVotePollMutation();
  const [voteTrivia] = useVoteTriviaMutation();
  const [deletePost] = useDeletePostMutation();
  const [flagPost] = useFlagPostMutation();
  const [updatePost, { isLoading: isUpdating }] = useUpdatePostMutation();
  const { showError, showSuccess } = useToastMessage();
  const [showMenu, setShowMenu] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editCaption, setEditCaption] = useState('');
  const bottomSheetRef = useRef<BottomSheet>(null);
  const likesBottomSheetRef = useRef<BottomSheet>(null);

  const isOwner = user?.id === author?.id;

  const handleVotePoll = useCallback(async (optionNumber: 1 | 2 | 3 | 4) => {
    if (isGuest) {
      onGuestAction?.();
      return;
    }
    try {
      await votePoll({ postId: post.id, optionNumber }).unwrap();
      showSuccess('Vote recorded successfully');
    } catch (error: any) {
      console.error('Error voting in poll:', error);
      showError(error?.data?.message || 'Failed to record vote');
    }
  }, [post.id, votePoll, showSuccess, showError, isGuest, onGuestAction]);

  const handleVoteTrivia = useCallback(async (optionNumber: 1 | 2 | 3 | 4) => {
    if (isGuest) {
      onGuestAction?.();
      return;
    }
    if (user?.id && author?.id && user.id === author.id) {
      showError('You cannot answer your own trivia question');
      return;
    }
    try {
      await voteTrivia({ postId: post.id, optionNumber }).unwrap();
      showSuccess('Answer submitted successfully');
    } catch (error: any) {
      console.error('Error voting in trivia:', error);
      showError(error?.data?.message || 'Failed to submit answer');
    }
  }, [post.id, author?.id, user?.id, voteTrivia, showSuccess, showError, isGuest, onGuestAction]);

  const handleLike = () => {
    if (isGuest) {
      onGuestAction?.();
      return;
    }
    const newIsLiked = !localIsLiked;
    setLocalIsLiked(newIsLiked);
    setLocalLikeCount(prev => newIsLiked ? prev + 1 : Math.max(0, prev - 1));
    toggleLike(post.id, localIsLiked);
  };

  const handleReportPress = useCallback(() => {
    setShowMenu(false);
    bottomSheetRef.current?.expand();
  }, []);

  const handleDeletePress = useCallback(() => {
    setShowMenu(false);
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deletePost(post.id).unwrap();
              showSuccess('Post deleted successfully');
            } catch (error: any) {
              console.error('Error deleting post:', error);
              showError(error?.data?.message || 'Failed to delete post');
            }
          }
        }
      ]
    );
  }, [post.id, deletePost, showSuccess, showError]);

  const handleEditPress = useCallback(() => {
    setShowMenu(false);
    setEditCaption(post.caption || '');
    setIsEditModalVisible(true);
  }, [post.caption]);

  const handleUpdatePost = async () => {
    try {
      await updatePost({ postId: post.id, caption: editCaption }).unwrap();
      setIsEditModalVisible(false);
      showSuccess('Post updated successfully');
    } catch (error: any) {
      console.error('Error updating post:', error);
      showError(error?.data?.message || 'Failed to update post');
    }
  };

  const handleFlagPost = useCallback(async (reason: FlagReason) => {
    try {
      const res = await flagPost({ postId: post.id, reason, details: '' }).unwrap();
      bottomSheetRef.current?.close();
      showSuccess(res?.message || 'Post reported successfully');
    } catch (error: any) {
      console.error('Error flagging post:', error);
      showError(error?.data?.message || 'Failed to report post');
    }
  }, [post.id, flagPost, showSuccess, showError]);

  const reportReasons = useMemo(() => Object.values(FlagReason), []);

  const profilePhoto = author?.profilePhoto
    ? typeof author.profilePhoto === 'string'
      ? { uri: author.profilePhoto }
      : author.profilePhoto
    : author?.avatar;

  return (
    <TouchableOpacity style={styles.container} activeOpacity={0.9} onPress={onPress}>
      {/* User Info Header */}
      <View style={styles.header}>
        {profilePhoto ? (
          <FastImage source={profilePhoto} style={styles.avatar} />
        ) : (
          <FastImage source={IMAGES.normalUser} style={styles.avatar} />
        )}
        <View style={styles.userInfo}>
          <View style={styles.nameRow}>
            {/* <Text style={styles.userName}>{author?.fullName || author?.name}</Text> */}
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {/* <Text style={styles.username}>@{author?.username}</Text> */}
              <Text style={styles.userName}>{author?.fullName || author?.name}</Text>

              <Text style={styles.timestamp}>· {moment(createdAt).fromNow()}</Text>
            </View>
          </View>
        </View>
        <View style={{ position: 'relative' }}>
          {isOwner && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setShowMenu(!showMenu)}
            >
              <FEEDICONS.ThreeDotIcon width={24} height={24} fill={themeColor.text} />
            </TouchableOpacity>
          )}
          {/* <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setShowMenu(!showMenu)}
          >
            <FEEDICONS.ThreeDotIcon width={24} height={24} fill={themeColor.text} />
          </TouchableOpacity> */}
          {showMenu && (
            <View style={styles.menuButton}>
              {isOwner ? (
                <>
                  <TouchableOpacity
                    onPress={handleEditPress}
                    style={{ paddingVertical: 4 }}
                  >
                    <Text style={styles.reportText}>Edit</Text>
                  </TouchableOpacity>
                  <View style={{ height: 1, backgroundColor: themeColor.lightBlack + '33', marginVertical: 4 }} />
                  <TouchableOpacity
                    onPress={handleDeletePress}
                    style={{ paddingVertical: 4 }}
                  >
                    <Text style={styles.deleteText}>Delete</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity
                  onPress={handleReportPress}
                >
                  <Text style={styles.reportText}>Report</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </View>

      {/* Post Content */}
      {caption && <Text style={styles.postText}>{caption}</Text>}

      {/* Hashtags */}


      {/* Media Content */}
      {mediaType === 'IMAGE' && mediaUrl && (
        <Image
          source={typeof mediaUrl === 'string' ? { uri: mediaUrl } : mediaUrl}
          style={styles.postImage}
          resizeMode="cover"
        />
      )}
      {mediaType === 'GIF' && mediaUrl && (
        <FastImage
          source={typeof mediaUrl === 'string' ? { uri: mediaUrl } : mediaUrl}
          style={styles.postImage}
          resizeMode="cover"
        />
      )}

      {mediaType === 'VIDEO' && mediaUrl && (
        <Video
          source={typeof mediaUrl === 'string' ? { uri: mediaUrl } : mediaUrl}
          style={styles.postVideo}
          resizeMode="contain"
          controls={true}
          paused={true}
        />
      )}

      {/* Poll Content */}
      {post.postType === 'POLL' && post.poll && (
          <View style={styles.pollContainer}>
            <View style={styles.pollOptionsContainer}>
              <PollOptionsGrid>
                {[
                  { label: post.poll.option1, votes: post.poll.option1Votes, number: 1 },
                  { label: post.poll.option2, votes: post.poll.option2Votes, number: 2 },
                  { label: post.poll.option3, votes: post.poll.option3Votes, number: 3 },
                  { label: post.poll.option4, votes: post.poll.option4Votes, number: 4 },
                ]
                  .filter(opt => opt.label !== null && opt.label !== '')
                  .map((opt) => {
                    const totalVotes = post.poll?.totalVotes || 0;
                    const percentage = totalVotes > 0 ? (opt.votes / totalVotes) * 100 : 0;
                    const isExpired = post.poll?.expiresAt ? (new Date(post.poll.expiresAt).getTime() <= new Date().getTime() || post.poll?.isClosed) : post.poll?.isClosed;
                    const revealed: boolean = !!(post.poll?.hasVoted || isExpired);

                    return (
                      <PollOption
                        key={opt.number}
                        label={opt.label!}
                        percent={percentage}
                        votes={opt.votes}
                        revealed={revealed}
                        onPress={() => {
                          if (!post.poll?.hasVoted && !isExpired) {
                            handleVotePoll(opt.number as 1 | 2 | 3 | 4);
                          }
                        }}
                      />
                    );
                  })}
              </PollOptionsGrid>
            </View>
          <View style={styles.pollFooter}>
            <Text style={styles.pollMeta}>
              {post.poll.totalVotes || 0} {post.poll.totalVotes === 1 ? 'vote' : 'votes'}
              {(post.poll.expiresAt ? (new Date(post.poll.expiresAt).getTime() <= new Date().getTime() || post.poll.isClosed) : post.poll.isClosed) ? ' • Poll Closed' : ''}
            </Text>
          </View>
        </View>
      )}

      {/* Trivia Content */}
      {post.postType === 'TRIVIA' && post.trivia && (
        <View style={styles.triviaContainer}>
          <View style={styles.triviaHeader}>
            <Text style={styles.triviaTitle}>🔥 Trivia Time!   <Text style={styles.triviaSubtitle}>Answer to earn coins</Text></Text>
          </View>
          <Text style={styles.triviaQuestion}>{post.trivia.question}</Text>

          {(() => {
            const timeLeft = post.trivia?.expiresAt ? Math.max(0, Math.floor((new Date(post.trivia.expiresAt).getTime() - new Date().getTime()) / 1000)) : 0;
            const isExpired = post.trivia?.expiresAt ? timeLeft <= 0 || post.trivia?.isClosed : post.trivia?.isClosed;
            const revealed = !!(post.trivia?.hasVoted || isExpired);

            return (
              <>
                <View style={styles.pollOptionsContainer}>
                  {[
                    { label: post.trivia.option1, votes: post.trivia.option1Votes, number: 1 },
                    { label: post.trivia.option2, votes: post.trivia.option2Votes, number: 2 },
                    { label: post.trivia.option3, votes: post.trivia.option3Votes, number: 3 },
                    { label: post.trivia.option4, votes: post.trivia.option4Votes, number: 4 },
                  ]
                    .filter(opt => opt.label !== null && opt.label !== '')
                    .map((opt) => {
                      const totalVotes = post.trivia?.totalVotes || 0;
                      const percentage = totalVotes > 0 ? (opt.votes / totalVotes) * 100 : 0;

                      const isCorrect = opt.number === post.trivia?.correctOption;
                      const isUserAnswer = opt.number === post.trivia?.userVote;

                      return (
                        <TriviaOption
                          key={opt.number}
                          label={opt.label!}
                          percent={percentage}
                          votes={opt.votes}
                          revealed={revealed}
                          isCorrect={isCorrect}
                          isUserAnswer={isUserAnswer}
                          onPress={() => {
                            if (!post.trivia?.hasVoted && !isExpired && !isOwner) {
                              handleVoteTrivia(opt.number as 1 | 2 | 3 | 4);
                            }
                          }}
                        />
                      );
                    })}
                </View>
                <View style={styles.triviaFooter}>
                  <Text style={styles.triviaMeta}>
                    {post.trivia.totalVotes || 0} {post.trivia.totalVotes === 1 ? 'answer' : 'answers'}
                    {post.trivia.expiresAt && !isExpired ? (
                      ` • Ends in: ${moment.utc(timeLeft * 1000).format('HH:mm:ss')}`
                    ) : ''}
                    {isExpired ? ' • Trivia Closed' : ''}
                  </Text>
                  {post.trivia.hasVoted && post.trivia.userVote !== undefined && (
                    <Text style={[styles.triviaResult, post.trivia.userVote === post.trivia.correctOption ? styles.triviaCorrect : styles.triviaIncorrect]}>
                      {post.trivia.userVote === post.trivia.correctOption ? 'Correct!' : 'Wrong answer'}
                    </Text>
                  )}
                </View>
              </>
            );
          })()}
        </View>
      )}

      {/* Stats/Engagement Row */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <TouchableOpacity onPress={handleLike}>
            <FEEDICONS.FireIcon
              width={20}
              height={20}
              fill={localIsLiked ? '#C51A1A' : undefined}
              stroke={localIsLiked ? '#C51A1A' : themeColor.text}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={onLikesCountPress ? () => onLikesCountPress(post.id) : () => likesBottomSheetRef.current?.expand()}>
            <Text style={[styles.statText, localIsLiked ? { color: '#C51A1A' } : {}]}>
              {formatNumber(localLikeCount)}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.statItem}
          onPress={() => {
            if (isGuest) {
              onGuestAction?.();
            } else {
              onCommentPress?.(post.id);
            }
          }}
        >
          <FEEDICONS.CommentIcon width={20} height={20} />
          <Text style={styles.statText}>{formatNumber(comments)}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.statItem}>
          <FEEDICONS.ViewIcon width={20} height={20} />
          <Text style={styles.statText}>{formatNumber(views)}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.statItem}
          onPress={() => {
            if (isGuest) {
              onGuestAction?.();
            } else {
              sharePost(post.id, post.caption || post.poll?.question || post.trivia?.question || '');
            }
          }}
        >
          <FEEDICONS.ShareIcon width={20} height={20} />
          <Text style={styles.statText}>{formatNumber(shares)}</Text>
        </TouchableOpacity>
      </View>

      {!onLikesCountPress && (
        <LikesBottomSheet
          ref={likesBottomSheetRef}
          postId={post.id}
        />
      )}

      <CustomBottomSheet
        ref={bottomSheetRef}
        title="Report Post"
        snapPoints={['100%']}
      >
        <View style={styles.reportContainer}>
          <Text style={styles.reportTitle}>Why are you reporting this post?</Text>
          <Text style={styles.reportSubtitle}>
            Your report is anonymous. If someone is in immediate danger, call local emergency services.
          </Text>
          <View style={styles.reasonsContainer}>
            {reportReasons.map((reason) => (
              <TouchableOpacity
                key={reason}
                style={styles.reasonItem}
                onPress={() => handleFlagPost(reason)}
                activeOpacity={0.7}
              >
                <View style={styles.reasonContent}>
                  <FEEDICONS.DotIcon width={20} height={20} fill={themeColor.text} />
                  <Text style={styles.reasonText}>
                    {reason.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
                  </Text>
                </View>
                <FEEDICONS.RightIcon width={20} height={20} fill={themeColor.lightBlack} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </CustomBottomSheet>

      <Modal
        visible={isEditModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsEditModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Caption</Text>
              <TouchableOpacity onPress={() => setIsEditModalVisible(false)}>
                <FEEDICONS.CrossIcon width={24} height={24} fill={themeColor.text} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.captionInput}
              multiline
              value={editCaption}
              onChangeText={setEditCaption}
              placeholder="Write a caption..."
              placeholderTextColor={themeColor.lightBlack}
              maxLength={2000}
            />
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setIsEditModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleUpdatePost}
                disabled={isUpdating}
              >
                {isUpdating ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Text style={styles.saveButtonText}>Save</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </TouchableOpacity >
  );
};

export default PostCard;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      backgroundColor: themeColor.primary,
      borderBottomWidth: 0.5,
      borderBottomColor: themeColor.lightBlack,
      paddingVertical: 12,
      paddingHorizontal: 16,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      marginRight: 12,
    },
    userInfo: {
      flex: 1,
    },
    nameRow: {
      // flexDirection: 'row',
      // alignItems: 'center',
      // flexWrap: 'wrap',
    },
    userName: {
      fontSize: 15,
      fontWeight: '600',
      color: themeColor.text,
      marginRight: 4,
    },
    username: {
      fontSize: 14,
      color: themeColor.lightBlack,
      marginRight: 4,
    },
    timestamp: {
      fontSize: 14,
      color: themeColor.lightBlack,
    },
    badge: {
      backgroundColor: '#FF4444',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 4,
      marginRight: 8,
    },
    badgeText: {
      fontSize: 10,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    addTagButton: {
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 4,
      borderWidth: 1,
      borderColor: '#FF4444',
    },
    addTagText: {
      fontSize: 12,
      color: '#FF4444',
      fontWeight: '600',
    },
    postText: {
      fontSize: 15,
      lineHeight: 20,
      color: themeColor.text,
      marginBottom: 8,
    },
    hashtagContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginBottom: 12,
    },
    hashtag: {
      fontSize: 14,
      color: themeColor.secondery,
      marginRight: 8,
      marginBottom: 4,
    },
    postImage: {
      width: '100%',
      height: 300,
      borderRadius: 12,
      marginBottom: 12,
    },
    videoContainer: {
      position: 'relative',
      width: '100%',
      height: 300,
      borderRadius: 12,
      marginBottom: 12,
      overflow: 'hidden',
    },
    playButton: {
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: [{ translateX: -30 }, { translateY: -30 }],
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    playIcon: {
      fontSize: 24,
      color: '#FFFFFF',
    },
    statsContainer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      paddingTop: 8,
    },
    statItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    iconText: {
      fontSize: 16,
      color: themeColor.text,
    },
    statText: {
      fontSize: 13,
      color: themeColor.text,
      fontWeight: '500',
    },
    postVideo: {
      width: '100%',
      height: 170,
      borderRadius: 12,
      marginBottom: 12,
    },
    pollContainer: {
      marginBottom: 12,
    },
    pollOptionsContainer: {
      width: '100%',
    },
    pollFooter: {
      marginTop: 8,
    },
    pollMeta: {
      color: themeColor.lightBlack,
      fontSize: 11,
    },
    menuButton: {
      position: 'absolute',
      top: 30,
      right: 1,
      width: 100,
      backgroundColor: themeColor.primary,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: themeColor.text,
      zIndex: 1000,
    },
    reportText: {
      color: themeColor.text,
      fontSize: 14,
    },
    deleteText: {
      color: '#F44336',
      fontSize: 14,
    },
    triviaContainer: {
      marginBottom: 12,
      borderWidth: 1,
      borderColor: 'rgba(218, 218, 218, 0.5)',
      backgroundColor: themeColor.primaryLight,
      borderRadius: 16,
    },
    triviaHeader: {
      paddingHorizontal: 15,
      paddingVertical: 8,
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
    },
    triviaTitle: {
      color: themeColor.text,
      fontSize: fontSizes.FONT18,
      fontFamily: fontFamily.semifont,
    },
    triviaSubtitle: {
      color: themeColor.lightBlack,
      fontSize: fontSizes.FONT14,
      fontFamily: fontFamily.normalfont,
    },
    triviaQuestion: {
      color: themeColor.text,
      fontSize: fontSizes.FONT14,
      fontFamily: fontFamily.mediumfont,
      marginVertical: 12,
      paddingHorizontal: 15,
    },
    triviaOptionsContainer: {
      width: '100%',
      paddingHorizontal: 15,
    },
    triviaFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 8,
      marginBottom: 12,
      paddingHorizontal: 15,
    },
    triviaMeta: {
      color: themeColor.lightBlack,
      fontSize: 11,
      fontFamily: fontFamily.normalfont,
    },
    triviaResult: {
      fontSize: 11,
      fontFamily: fontFamily.semifont,
    },
    triviaCorrect: {
      color: '#4CAF50',
    },
    triviaIncorrect: {
      color: '#F44336',
    },
    reportContainer: {
      padding: 20,
    },
    reportTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: themeColor.text,
      marginBottom: 8,
    },
    reportSubtitle: {
      fontSize: 13,
      color: themeColor.lightBlack,
      marginBottom: 24,
      lineHeight: 18,
    },
    reasonsContainer: {
      gap: 2,
    },
    reasonItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 10,
      paddingHorizontal: 12,
      backgroundColor: themeColor.cardBg,
      borderRadius: 12,
      marginBottom: 8,
    },
    reasonContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    reasonText: {
      fontSize: 15,
      color: themeColor.text,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    modalContent: {
      width: '100%',
      backgroundColor: themeColor.cardBg || themeColor.primary,
      borderRadius: 16,
      padding: 20,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 15,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: themeColor.text,
    },
    captionInput: {
      backgroundColor: themeColor.primaryLight || themeColor.cardBg,
      borderRadius: 12,
      padding: 12,
      color: themeColor.text,
      fontSize: 14,
      minHeight: 120,
      textAlignVertical: 'top',
    },
    modalFooter: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      marginTop: 20,
      gap: 12,
    },
    modalButton: {
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 8,
      minWidth: 80,
      alignItems: 'center',
    },
    cancelButton: {
      backgroundColor: 'transparent',
    },
    saveButton: {
      backgroundColor: themeColor.secondery,
    },
    cancelButtonText: {
      color: themeColor.text,
      fontWeight: '500',
    },
    saveButtonText: {
      color: '#FFF',
      fontWeight: '500',
    },
  });
