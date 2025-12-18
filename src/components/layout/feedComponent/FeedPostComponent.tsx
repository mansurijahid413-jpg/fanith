import { StyleSheet, Text, View, Image, TouchableOpacity, FlatList, FlatListProps } from 'react-native'
import React, { useMemo, useCallback } from 'react'
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { FEEDICONS } from '@/assets/svg/FeedSvg';
import BannerAdView from '@/components/ads/BannerAdView';
import { width } from '@/utils/helper.utils';

interface PostProps {
    item: {
        id: string;
        type: 'POST' | 'MEMES' | 'POLLS';
        user: {
            name: string;
            handle: string;
            avatar: any;
        };
        content: string;
        image?: any;
        poll?: {
            options: { id: string; label: string; percentage: number; logo: any }[];
            totalVotes: string;
            endsIn: string;
        };
        stats: {
            likes: string;
            comments: string;
            views: string;
            shares: string;
        };
    },
    cardHeight?: number;
}

// Memoized component to prevent unnecessary re-renders
const FeedPostComponent: React.FC<PostProps> = React.memo(({ item, cardHeight }) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    const Icon = useMemo(() => {
        return item.type === 'MEMES' ? FEEDICONS.MemeIcon :
            item.type === 'POLLS' ? FEEDICONS.PollIcon :
                FEEDICONS.GenralIcon;
    }, [item.type]);

    const renderHeader = useCallback(() => {
        return (
            <View style={styles.header}>
                <Image source={item.user.avatar} style={styles.avatar} />
                <View style={styles.userInfo}>
                    <Text style={styles.userName}>{item.user.name}</Text>
                    <Text style={styles.handle}>{item.user.handle}</Text>
                </View>
                <View style={styles.headerRight}>
                    <View style={styles.typeBadge}>
                        <Icon width={14} height={14} fill="white" />
                        <Text style={styles.typeText}>{item.type}</Text>
                    </View>
                    <TouchableOpacity activeOpacity={0.7}>
                        <Text style={styles.addTag}>Add Tag</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }, [item.user, item.type, Icon, styles]);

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
        return (
            <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                    <FEEDICONS.FireIcon width={20} height={20} />
                    <Text style={styles.statText}>{item.stats.likes}</Text>
                </View>
                <View style={styles.statItem}>
                    <FEEDICONS.CommentIcon width={20} height={20} />
                    <Text style={styles.statText}>{item.stats.comments}</Text>
                </View>
                <View style={styles.statItem}>
                    <FEEDICONS.ViewIcon width={20} height={20} />
                    <Text style={styles.statText}>{item.stats.views}</Text>
                </View>
                <View style={styles.statItem}>
                    <FEEDICONS.ShareIcon width={20} height={20} />
                    <Text style={styles.statText}>{item.stats.shares}</Text>
                </View>
            </View>
        );
    }, [item.stats, styles]);

    return (
        <View style={[styles.container, cardHeight ? { height: cardHeight } : {}]}>
            <View>
                {renderHeader()}
                <Text style={styles.content}>{item.content}</Text>
            </View>

            {item.type === 'POLLS' && renderPoll()}

            {item.type !== 'POLLS' && item.image && (
                <View style={styles.imageContainer}>
                    <Image source={item.image} style={styles.postImage} resizeMode="cover" />
                    {item.type === 'MEMES' && (
                        <View style={styles.memeOverlay}>
                            <Text style={styles.memeOverlayText} numberOfLines={1}>{item.content}</Text>
                        </View>
                    )}
                </View>
            )}

            {((item.type !== 'POLLS' && !item.image) || item.type === 'POLLS') && (
                <BannerAdView style={{ flex: 1, height: 'auto' }} />
            )}

            <View style={{ marginTop: 'auto' }}>
                {renderPostDetail()}
            </View>
        </View>
    )
}, (prevProps, nextProps) => {
    // Custom comparison for better memoization
    return prevProps.item.id === nextProps.item.id;
});

FeedPostComponent.displayName = 'FeedPostComponent';

export default FeedPostComponent;

// Constants for snap scroll
const CARD_WIDTH = width * 0.92;
const CARD_MARGIN = 15;
const SNAP_INTERVAL = CARD_WIDTH + CARD_MARGIN;

// Optimized FlatList configuration
export const getFeedListProps = () => ({
    // Snap to interval for smooth one-at-a-time scrolling
    snapToInterval: SNAP_INTERVAL,
    snapToAlignment: 'start' as const,
    decelerationRate: 'fast' as const,

    // Performance optimizations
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
        backgroundColor: '#000',
        borderRadius: 16,
        padding: 12,
        marginRight: CARD_MARGIN,
        borderWidth: 1,
        borderColor: '#333',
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
        backgroundColor: '#333',
    },
    userInfo: {
        flex: 1,
        marginLeft: 10,
    },
    userName: {
        color: 'white',
        fontSize: 14,
        fontWeight: 'bold',
    },
    handle: {
        color: '#8E8E93',
        fontSize: 12,
    },
    headerRight: {
        alignItems: 'flex-end',
    },
    typeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2C2C2E',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        gap: 4,
    },
    typeText: {
        color: 'white',
        fontSize: 10,
        fontWeight: 'bold',
    },
    addTag: {
        color: '#DA1212',
        fontSize: 12,
        marginTop: 4,
        fontWeight: 'bold',
    },
    content: {
        color: 'white',
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 12,
    },
    imageContainer: {
        width: '100%',
        height: 300,
        borderRadius: 12,
        overflow: 'hidden',
        marginBottom: 12,
        position: 'relative',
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
        color: 'white',
        fontSize: 14,
        fontWeight: '500',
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
        color: '#8E8E93',
        fontSize: 11,
        marginTop: 6,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#222',
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    statText: {
        color: '#9CA3AF',
        fontSize: 12,
    },
});