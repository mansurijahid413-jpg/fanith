import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    FlatList,
    ActivityIndicator,
    Modal,
    Pressable,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { useGetEventTagsQuery } from '@/service/rtkQuery/endpoints/feedEndpoints';
import { SearchIcon } from '@/assets/svg/MainSvg';
import { FEEDICONS } from '@/assets/svg/FeedSvg';

export type PostTypeFilter = 'All Post' | 'General' | 'Trending' | 'Stats' | 'Memes' | 'Polls' | 'Trivia' | 'News' | 'Analysis' | 'Images' | 'Videos';
export type FeedRankingFilter = 'For You' | 'Trending';

interface FeedFilterDropdownProps {
    visible: boolean;
    onClose: () => void;
    filterType: 'postType' | 'eventTag' | 'feedRanking';
    selectedPostType?: PostTypeFilter;
    selectedFeedRanking?: FeedRankingFilter;
    selectedEventTag?: string;
    onSelectPostType?: (type: PostTypeFilter) => void;
    onSelectFeedRanking?: (type: FeedRankingFilter) => void;
    onSelectEventTag?: (tag: string) => void;
    buttonLayout?: { x: number; y: number; width: number; height: number } | any;
    excludedPostTypes?: PostTypeFilter[];
    postTypeOptions?: PostTypeFilter[];
}

const POST_TYPE_OPTIONS: PostTypeFilter[] = [
    'All Post',
    'Trending',
    'Stats',
    'Memes',
    'Polls',
    'Trivia',
    'News',
    'Analysis',
    'Images',
    'Videos',
];

export const MAIN_FEED_POST_TYPE_OPTIONS: PostTypeFilter[] = [
    'General',
    'Stats',
    'Memes',
    'Polls',
    'Trivia',
    'Analysis',
    'News',
    'Images',
    'Videos',
];

const FEED_RANKING_OPTIONS: FeedRankingFilter[] = ['For You', 'Trending'];

const POST_TYPE_ICONS: Record<PostTypeFilter, React.FC<any>> = {
    'All Post': FEEDICONS.AllPostIcon,
    'General': FEEDICONS.GenralIcon,
    'Trending': FEEDICONS.FireIcon,
    'Stats': FEEDICONS.StatsIcon,
    'Memes': FEEDICONS.MemeIcon,
    'Polls': FEEDICONS.PollIcon,
    'Trivia': FEEDICONS.TriviaIcon,
    'News': FEEDICONS.NewsIcon,
    'Analysis': FEEDICONS.Analysis,
    'Images': FEEDICONS.GenralIcon,
    'Videos': FEEDICONS.ViewIcon,
};

const FeedFilterDropdown: React.FC<FeedFilterDropdownProps> = ({
    visible,
    onClose,
    filterType,
    selectedPostType = 'All Post',
    selectedFeedRanking = 'For You',
    selectedEventTag,
    onSelectPostType,
    onSelectFeedRanking,
    onSelectEventTag,
    buttonLayout,
    excludedPostTypes,
    postTypeOptions,
}) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    const [searchQuery, setSearchQuery] = useState('');
    const [page] = useState(1);

    // Reset search when modal closes
    useEffect(() => {
        if (!visible) {
            setSearchQuery('');
        }
    }, [visible]);

    // Fetch event tags with search - optimized with skip
    const { data: eventTagsData, isLoading } = useGetEventTagsQuery(
        { search: searchQuery, page, limit: 20 },
        { skip: filterType !== 'eventTag' || !visible }
    );

    // Memoized handlers
    const handlePostTypeSelect = useCallback((type: PostTypeFilter) => {
        onSelectPostType?.(type);
        onClose();
    }, [onSelectPostType, onClose]);

    const handleEventTagSelect = useCallback((tag: string) => {
        onSelectEventTag?.(tag);
        onClose();
    }, [onSelectEventTag, onClose]);

    const handleFeedRankingSelect = useCallback((type: FeedRankingFilter) => {
        onSelectFeedRanking?.(type);
        onClose();
    }, [onSelectFeedRanking, onClose]);

    // Memoized render functions
    const renderPostTypeItem = useCallback(({ item }: { item: PostTypeFilter }) => {
        const Icon = POST_TYPE_ICONS[item];
        const isSelected = selectedPostType === item;
        const iconColor = isSelected ? themeColor.text : themeColor.lightBlack;

        return (
            <TouchableOpacity
                style={[
                    styles.optionItem,
                    styles.postTypeItem,
                    isSelected && styles.optionItemSelected,
                ]}
                onPress={() => handlePostTypeSelect(item)}
                activeOpacity={0.7}
            >
                {Icon && (
                    <Icon
                        stroke={iconColor}
                        fill={item === 'Polls' || item === 'Stats' || item === 'Trivia' || item === 'Memes' ? iconColor : 'none'}
                        width={20}
                        height={20}
                    />
                )}
                <Text
                    style={[
                        styles.optionText,
                        isSelected && styles.optionTextSelected,
                        { marginLeft: 12 }
                    ]}
                >
                    {item}
                </Text>
            </TouchableOpacity>
        );
    }, [selectedPostType, styles, handlePostTypeSelect, themeColor]);

    const renderEventTagItem = useCallback(({ item }: { item: any }) => {
        const isSelected = selectedEventTag === item.name || (!selectedEventTag && item.name === 'All Tag');
        return (
            <TouchableOpacity
                style={[
                    styles.optionItem,
                    isSelected && styles.optionItemSelected,
                ]}
                onPress={() => handleEventTagSelect(item.name)}
                activeOpacity={0.7}
            >
                <Text
                    style={[
                        styles.optionText,
                        isSelected && styles.optionTextSelected,
                    ]}
                >
                    {item.name}
                </Text>
            </TouchableOpacity>
        );
    }, [selectedEventTag, styles, handleEventTagSelect]);

    const renderFeedRankingItem = useCallback(({ item }: { item: FeedRankingFilter }) => {
        const isSelected = selectedFeedRanking === item;
        const Icon = item === 'For You' ? FEEDICONS.AllPostIcon : FEEDICONS.FireIcon;
        const iconColor = isSelected ? themeColor.text : themeColor.lightBlack;

        return (
            <TouchableOpacity
                style={[
                    styles.optionItem,
                    styles.postTypeItem,
                    isSelected && styles.optionItemSelected,
                ]}
                onPress={() => handleFeedRankingSelect(item)}
                activeOpacity={0.7}
            >
                <Icon stroke={iconColor} fill={item === 'Trending' ? iconColor : 'none'} width={20} height={20} />
                <Text
                    style={[
                        styles.optionText,
                        isSelected && styles.optionTextSelected,
                        { marginLeft: 12 },
                    ]}
                >
                    {item}
                </Text>
            </TouchableOpacity>
        );
    }, [handleFeedRankingSelect, selectedFeedRanking, styles, themeColor]);

    // Memoized event tag data
    const eventTagList = useMemo(() => [
        { name: 'All Tag', id: 'all' },
        ...(eventTagsData?.data || []),
    ], [eventTagsData]);

    // Memoized empty component
    const EmptyComponent = useMemo(() => (
        <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No tags found</Text>
        </View>
    ), [styles]);

    const dropdownTop = buttonLayout ? buttonLayout.y + buttonLayout.height + 8 : 120;
    const dropdownLeft = buttonLayout ? buttonLayout.x : 16;

    if (!visible) return null;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
            statusBarTranslucent
        >
            {/* Pressable overlay - closes modal when pressed */}
            <Pressable style={styles.overlay} onPress={onClose}>
                {/* Prevent clicks inside dropdown from closing modal */}
                <Pressable
                    style={[
                        styles.dropdown,
                        {
                            top: dropdownTop,
                            left: dropdownLeft,
                            minWidth: buttonLayout?.width || 200,
                        },
                    ]}
                    onPress={(e) => e.stopPropagation()}
                >
                    {filterType === 'postType' ? (
                        <FlatList
                            data={(postTypeOptions || POST_TYPE_OPTIONS).filter(option => !excludedPostTypes?.includes(option))}
                            keyExtractor={(item) => item}
                            renderItem={renderPostTypeItem}
                            contentContainerStyle={styles.listContent}
                            showsVerticalScrollIndicator={false}
                            style={styles.list}
                            initialNumToRender={6}
                            maxToRenderPerBatch={6}
                            windowSize={5}
                        />
                    ) : filterType === 'feedRanking' ? (
                        <FlatList
                            data={FEED_RANKING_OPTIONS}
                            keyExtractor={(item) => item}
                            renderItem={renderFeedRankingItem}
                            contentContainerStyle={styles.listContent}
                            showsVerticalScrollIndicator={false}
                            style={styles.list}
                        />
                    ) : (
                        <>
                            <View style={styles.searchContainer}>
                                <SearchIcon fill={themeColor.text} />
                                <TextInput
                                    style={styles.searchInput}
                                    placeholder="Search Tag"
                                    placeholderTextColor={themeColor.lightBlack}
                                    value={searchQuery}
                                    onChangeText={setSearchQuery}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                />
                            </View>

                            {isLoading ? (
                                <View style={styles.loadingContainer}>
                                    <ActivityIndicator size="small" color={themeColor.secondery} />
                                </View>
                            ) : (
                                <FlatList
                                    data={eventTagList}
                                    keyExtractor={(item) => item.id || item.name}
                                    renderItem={renderEventTagItem}
                                    contentContainerStyle={styles.listContent}
                                    showsVerticalScrollIndicator={false}
                                    style={styles.list}
                                    ListEmptyComponent={EmptyComponent}
                                    initialNumToRender={10}
                                    maxToRenderPerBatch={10}
                                    windowSize={5}
                                />
                            )}
                        </>
                    )}
                </Pressable>
            </Pressable>
        </Modal>
    );
};

export default React.memo(FeedFilterDropdown);

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        overlay: {
            flex: 1,
        },
        dropdown: {
            position: 'absolute',
            backgroundColor: themeColor.primaryLight,
            borderRadius: 12,
            maxHeight: 300,
            shadowColor: '#000',
            shadowOffset: {
                width: 0,
                height: 4,
            },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 8,
            overflow: 'hidden',
        },
        list: {
            maxHeight: 250,
        },
        listContent: {
            paddingVertical: 4,
        },
        searchContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: themeColor.primary,
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 8,
            margin: 12,
            marginBottom: 8,
            gap: 8,
        },
        searchInput: {
            flex: 1,
            fontSize: 14,
            color: themeColor.text,
            padding: 0,
        },
        optionItem: {
            paddingVertical: 12,
            paddingHorizontal: 16,
            alignItems: 'center',
            flexDirection: 'row',
        },
        postTypeItem: {
            justifyContent: 'flex-start',
            paddingLeft: 24,
        },
        optionItemSelected: {
            backgroundColor: themeColor.primaryLight,
        },
        optionText: {
            fontSize: 14,
            color: themeColor.lightBlack,
            fontWeight: '400',
        },
        optionTextSelected: {
            fontWeight: '600',
            color: themeColor.text,
            fontSize: 16,
        },
        loadingContainer: {
            paddingVertical: 20,
            alignItems: 'center',
        },
        emptyContainer: {
            paddingVertical: 20,
            alignItems: 'center',
        },
        emptyText: {
            fontSize: 14,
            color: themeColor.lightBlack,
        },
    });
