import { StyleSheet, Text, View, Image, TouchableOpacity, FlatList, FlatListProps, Pressable, ScrollView } from 'react-native'
import React, { useMemo, useCallback } from 'react'
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { FEEDICONS } from '@/assets/svg/FeedSvg';
import BannerAdView from '@/components/ads/BannerAdView';
import { width } from '@/utils/helper.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import FastImage from '@d11/react-native-fast-image';
import Video from 'react-native-video';
import { useFeedActions } from '@/hooks/useFeedActions';
import { useEffect, useState } from 'react';
import { navigate } from '@/utils/navigation.utils';

interface PostProps {
    item: {
        id: string;
        postType: 'REGULAR' | 'MEME' | 'POLL';
        mediaType?: 'IMAGE' | 'VIDEO';
        author?: {
            id: string;
            username: string;
            profilePhoto: string;
            fullName: string;
        };
        // Fallback for current dummy data compatibility if needed, or migration
        user?: {
            name: string;
            handle: string;
            avatar: any;
        };
        caption: string; // was content
        // content: string; // for backward compatibility if needed

        mediaUrl?: string; // was image
        // image?: any;

        poll?: {
            options: { id: string; label: string; percentage: number; logo: any }[];
            totalVotes: string;
            endsIn: string;
        };

        likeCount: number;
        commentCount: number;
        shareCount: number;
        viewCount: number;
        isLikedByUser?: boolean;

        // stats field in dummy data
        stats?: {
            likes: string;
            comments: string;
            views: string;
            shares: string;
        };

        createdAt: string;
    },
    cardHeight?: number;
    onCommentPress?: (postId: string) => void;
}

const FeedPostComponent: React.FC<PostProps> = React.memo(({ item, cardHeight, onCommentPress }) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const { user } = useSelector((state: RootState) => state.AuthManager);
    const { toggleLike } = useFeedActions();



    const Icon = useMemo(() => {
        return item.postType === 'MEME' ? FEEDICONS.MemeIcon :
            item.postType === 'POLL' ? FEEDICONS.PollIcon :
                FEEDICONS.GenralIcon;
    }, [item.postType]);

    const [localLikeCount, setLocalLikeCount] = useState(item.likeCount ?? (item.stats?.likes ? parseInt(item.stats.likes) : 0));
    const [localIsLiked, setLocalIsLiked] = useState(!!item.isLikedByUser);
    const [localCommentCount, setLocalCommentCount] = useState(item.commentCount ?? (item.stats?.comments ? parseInt(item.stats.comments) : 0));
    const [isExpanded, setIsExpanded] = useState(false);

    const hasMedia = item.postType !== 'POLL' && (item.mediaUrl || (item as any).image);
    const contentText = item.caption || (item as any).content || '';

    useEffect(() => {
        setLocalLikeCount(item.likeCount ?? (item.stats?.likes ? parseInt(item.stats.likes) : 0));
        setLocalIsLiked(!!item.isLikedByUser);
        setLocalCommentCount(item.commentCount ?? (item.stats?.comments ? parseInt(item.stats.comments) : 0));
        setIsExpanded(false);
    }, [item.likeCount, item.stats?.likes, item.stats?.comments, item.commentCount, item.isLikedByUser, item.id]);


    const handleLike = () => {
        const newIsLiked = !localIsLiked;
        setLocalIsLiked(newIsLiked);
        setLocalLikeCount(prev => newIsLiked ? Number(prev) + 1 : Math.max(0, Number(prev) - 1));
        toggleLike(item.id, localIsLiked);
    };

    const renderHeader = useCallback(() => {
        const avatarSource = item.author?.profilePhoto ? { uri: item.author.profilePhoto } : (item.user?.avatar || null);
        const name = item.author?.fullName || item.user?.name || 'Unknown User';
        const handle = item.author?.username ? `@${item.author.username}` : (item.user?.handle || '');

        return (
            <View style={styles.header}>
                {avatarSource && <Image source={avatarSource} style={styles.avatar} />}
                <Pressable
                    style={styles.userInfo}
                    onPress={() => {
                        if (user?.id === item.author?.id) {
                            navigate('ProfileDetailScreen');
                        } else {
                            navigate('OtherUserProfileDetail', { userId: item.author?.id });
                        }
                    }}
                >
                    <Text style={styles.userName}>{name}</Text>
                    <Text style={styles.handle}>{handle}</Text>
                </Pressable>
                <View style={styles.headerRight}>
                    <View style={styles.typeBadge}>
                        <Icon width={14} height={14} fill={themeColor.text} />
                        <Text style={styles.typeText}>{item.postType || 'POST'}</Text>
                    </View>
                    {/* <TouchableOpacity activeOpacity={0.7}>
                        <Text style={styles.addTag}>Add Tag</Text>
                    </TouchableOpacity> */}
                </View>
            </View>
        );
    }, [item.author, item.user, item.postType, Icon, styles]);

    const renderPoll = useCallback(() => {
        if (!item.poll) return null;
        return (
            <View style={styles.pollContainer}>
                <View style={styles.pollOptionsRow}>
                    {item.poll.options.map((option, index) => (
                        <View key={option.id} style={[
                            styles.pollOption,
                            {
                                backgroundColor: index === 0 ? '#0082FB' : '#F1B200',
                                borderTopLeftRadius: index === 0 ? 8 : 0,
                                borderBottomLeftRadius: index === 0 ? 8 : 0,
                                borderTopRightRadius: index === 1 ? 8 : 0,
                                borderBottomRightRadius: index === 1 ? 8 : 0,
                                flex: option.percentage / 100
                            }
                        ]}>
                            <View style={styles.pollOptionContent}>
                                <View style={styles.optionHeader}>
                                    <Image source={option.logo} style={styles.optionLogo} />
                                    <Text style={styles.optionLabel}>{option.label}</Text>
                                </View>
                                <Text style={styles.optionPercentage}>{option.percentage}%</Text>
                            </View>
                        </View>
                    ))}
                </View>
                <Text style={styles.pollMeta}>{item.poll.totalVotes} votes • Poll closes in {item.poll.endsIn}</Text>
            </View>
        );
    }, [item.poll, styles]);

    const renderPostDetail = useCallback(() => {
        const likes = item.likeCount ?? item.stats?.likes ?? 0;
        const comments = item.commentCount ?? item.stats?.comments ?? 0;
        const views = item.viewCount ?? item.stats?.views ?? 0;
        const shares = item.shareCount ?? item.stats?.shares ?? 0;

        return (
            <View style={styles.statsContainer}>
                <TouchableOpacity style={styles.statItem} onPress={handleLike}>
                    <FEEDICONS.FireIcon width={20} height={20} fill={localIsLiked ? '#C51A1A' : undefined} stroke={localIsLiked ? '#C51A1A' : themeColor.text} />
                    <Text style={[styles.statText, localIsLiked ? { color: '#C51A1A' } : {}]}>{localLikeCount}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.statItem} onPress={() => onCommentPress?.(item.id)}>
                    <FEEDICONS.CommentIcon width={20} height={20} />
                    <Text style={styles.statText}>{localCommentCount}</Text>
                </TouchableOpacity>
                <View style={styles.statItem}>
                    <FEEDICONS.ViewIcon width={20} height={20} />
                    <Text style={styles.statText}>{views}</Text>
                </View>
                <View style={styles.statItem}>
                    <FEEDICONS.ShareIcon width={20} height={20} />
                    <Text style={styles.statText}>{shares}</Text>
                </View>
            </View>
        );
    }, [item.stats, item.viewCount, item.shareCount, localIsLiked, localLikeCount, localCommentCount, styles, onCommentPress]);

    return (
        <View style={[styles.container, cardHeight ? { height: cardHeight } : {}]}>
            <View>
                {renderHeader()}
                {hasMedia ? (
                    <View>
                        {isExpanded ? (
                            <View style={{ maxHeight: 40 }}>
                                <ScrollView showsVerticalScrollIndicator={false} nestedScrollEnabled={true}>
                                    <Text style={styles.content}>{contentText}</Text>
                                    <TouchableOpacity onPress={() => setIsExpanded(false)}>
                                        <Text style={styles.readMoreText}>Read Less</Text>
                                    </TouchableOpacity>
                                </ScrollView>
                            </View>
                        ) : (
                            <View>
                                <Text style={styles.content} numberOfLines={1}>
                                    {contentText}
                                </Text>
                                {contentText.length > 40 && (
                                    <TouchableOpacity onPress={() => setIsExpanded(true)}>
                                        <Text style={styles.readMoreText}>Read More</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        )}
                    </View>
                ) : (
                    <Text style={styles.content}>{contentText}</Text>
                )}
            </View>

            {item.postType === 'POLL' && renderPoll()}

            {item.postType !== 'POLL' && (item.mediaUrl || (item as any).image) && (
                <View style={styles.imageContainer}>
                    {item.mediaType === 'VIDEO' ? (
                        <Video
                            source={{ uri: item.mediaUrl || (item as any).image }}
                            style={styles.postImage}
                            resizeMode="cover"
                            repeat
                            muted
                            playWhenInactive={false}
                            ignoreSilentSwitch="obey"
                        />
                    ) : (
                        <FastImage
                            source={item.mediaUrl ? { uri: item.mediaUrl, priority: FastImage.priority.normal } : (item as any).image}
                            style={styles.postImage}
                            resizeMode="cover"
                        />
                    )}
                </View>
            )}

            {((item.postType !== 'POLL' && !item.mediaUrl && !(item as any).image) || item.postType === 'POLL') && (
                <BannerAdView style={{ flex: 1, height: 'auto' }} />
            )}

            <View style={{ marginTop: 'auto' }}>
                {renderPostDetail()}
            </View>
        </View>
    )
});

FeedPostComponent.displayName = 'FeedPostComponent';

export default FeedPostComponent;

// Constants for snap scroll
const CARD_WIDTH = width;
const CARD_MARGIN = 0;
const SNAP_INTERVAL = CARD_WIDTH;

// Optimized FlatList configuration
export const getFeedListProps = () => ({
    // Snap to interval for smooth one-at-a-time scrolling
    snapToInterval: SNAP_INTERVAL,
    snapToAlignment: 'start' as const,
    decelerationRate: 'fast' as const,
    removeClippedSubviews: true,
    maxToRenderPerBatch: 5,
    updateCellsBatchingPeriod: 50,
    initialNumToRender: 3,
    windowSize: 5,

    // Smooth scrolling
    showsHorizontalScrollIndicator: false,
    pagingEnabled: false, // Use snapToInterval instead

    // Optimize rendering
    getItemLayout: (data: any, index: number) => ({
        length: SNAP_INTERVAL,
        offset: SNAP_INTERVAL * index,
        index,
    }),
});


const createStyle = (themeColor: themeType) => StyleSheet.create({
    container: {
        width: CARD_WIDTH,
        borderRadius: 16,
        padding: 12,
        marginRight: CARD_MARGIN,

    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: themeColor.gray,
    },
    userInfo: {
        flex: 1,
        marginLeft: 10,
    },
    userName: {
        color: themeColor.text,
        fontSize: 14,
        fontFamily: fontFamily.semifont,
    },
    handle: {
        color: themeColor.lightBlack,
        fontSize: 12,
    },
    headerRight: {
        alignItems: 'flex-end',
    },
    typeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: themeColor.cardBg,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        gap: 4,
    },
    typeText: {
        color: themeColor.text,
        fontSize: 10,
        fontFamily: fontFamily.semifont,
    },
    addTag: {
        color: themeColor.secondery,
        fontSize: 12,
        marginTop: 4,
        fontWeight: 'bold',
    },
    content: {
        color: themeColor.text,
        fontSize: 14,
        lineHeight: 20,
        fontFamily: fontFamily.normalfont,
    },
    readMoreText: {
        color: themeColor.secondery,
        fontSize: 10,
        fontFamily: fontFamily.semifont,
    },
    imageContainer: {
        width: '100%',
        height: '70%',
        overflow: 'hidden',
        marginVertical: 12,
        position: 'relative',
        borderRadius: 10
    },
    postImage: {
        width: '100%',
        height: '100%',
    },
    memeOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(0,0,0,0.4)',
        padding: 10,
    },
    memeOverlayText: {
        color: themeColor.text,
        fontSize: 14,
        fontFamily: fontFamily.normalfont,
    },
    pollContainer: {
        marginBottom: 12,
    },
    pollOptionsRow: {
        flexDirection: 'row',
        height: 60,
        width: '100%',
        borderRadius: 8,
        overflow: 'hidden',
    },
    pollOption: {
        height: '100%',
        justifyContent: 'center',
        paddingHorizontal: 8,
    },
    pollOptionContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    optionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    optionLogo: {
        width: 20,
        height: 20,
        borderRadius: 10,
    },
    optionLabel: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold',
    },
    optionPercentage: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
    pollMeta: {
        color: themeColor.lightBlack,
        fontSize: 11,
        marginTop: 6,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 12,

    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    statText: {
        color: themeColor.lightBlack,
        fontSize: 12,
    },
});