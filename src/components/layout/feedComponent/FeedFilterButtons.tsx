import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Animated } from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { TMainStack } from '@/interface/navigation.type';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import FeedFilterDropdown, {
    FeedRankingFilter,
    MAIN_FEED_POST_TYPE_OPTIONS,
    PostTypeFilter,
} from '@/components/modals/FeedFilterDropdown';
import { FEEDICONS } from '@/assets/svg/FeedSvg';
import { SearchIcon } from '@/assets/svg/MainSvg';
import { UPLOAD_OPTIONS } from '@/utils/content.utils';
import { vs } from '@/utils/responsive.utils';

type FeedFilterMode = 'mainFeed' | 'standard';

interface FeedFilterButtonsProps {
    selectedPostType: PostTypeFilter;
    selectedEventTag?: string;
    selectedFeedRanking?: FeedRankingFilter;
    onPostTypeChange: (type: PostTypeFilter) => void;
    onEventTagChange?: (tag: string) => void;
    onFeedRankingChange?: (type: FeedRankingFilter) => void;
    onSearchPress?: () => void;
    handleGuestAction?: () => void;
    showUploadButton?: boolean;
    excludedPostTypes?: PostTypeFilter[];
    mode?: FeedFilterMode;
}

interface ButtonLayout {
    x: number;
    y: number;
    width: number;
    height: number;
}

const CONTENT_FILTER_ICONS: Record<PostTypeFilter, keyof typeof FEEDICONS> = {
    'All Post': 'AllPostIcon',
    'General': 'GenralIcon',
    'Trending': 'FireIcon',
    'Stats': 'StatsIcon',
    'Memes': 'MemeIcon',
    'Polls': 'PollIcon',
    'Trivia': 'TriviaIcon',
    'News': 'NewsIcon',
    'Analysis': 'Analysis',
    'Images': 'GenralIcon',
    'Videos': 'ViewIcon',
};

const FeedFilterButtons: React.FC<FeedFilterButtonsProps> = ({
    selectedPostType,
    selectedEventTag,
    selectedFeedRanking = 'For You',
    onPostTypeChange,
    onEventTagChange,
    onFeedRankingChange,
    onSearchPress,
    showUploadButton = true,
    excludedPostTypes,
    mode = 'standard',
}) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const navigation = useNavigation<StackNavigationProp<TMainStack>>();
    const isMainFeed = mode === 'mainFeed';

    const [showPostTypeDropdown, setShowPostTypeDropdown] = useState(false);
    const [showEventTagDropdown, setShowEventTagDropdown] = useState(false);
    const [showFeedRankingDropdown, setShowFeedRankingDropdown] = useState(false);
    const [showUploadOptions, setShowUploadOptions] = useState(false);
    const [postTypeButtonLayout, setPostTypeButtonLayout] = useState<ButtonLayout | null>(null);
    const [eventTagButtonLayout, setEventTagButtonLayout] = useState<ButtonLayout | null>(null);
    const [feedRankingButtonLayout, setFeedRankingButtonLayout] = useState<ButtonLayout | null>(null);

    const postTypeButtonRef = useRef<any>(null);
    const eventTagButtonRef = useRef<any>(null);
    const feedRankingButtonRef = useRef<any>(null);

    const filtersOpacity = useRef(new Animated.Value(1)).current;
    const uploadOpacity = useRef(new Animated.Value(0)).current;
    const uploadTranslateX = useRef(new Animated.Value(40)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(filtersOpacity, {
                toValue: showUploadOptions ? 0 : 1,
                duration: 250,
                useNativeDriver: true,
            }),
            Animated.timing(uploadOpacity, {
                toValue: showUploadOptions ? 1 : 0,
                duration: showUploadOptions ? 300 : 200,
                useNativeDriver: true,
            }),
            Animated.timing(uploadTranslateX, {
                toValue: showUploadOptions ? 0 : 40,
                duration: showUploadOptions ? 300 : 200,
                useNativeDriver: true,
            }),
        ]).start();
    }, [filtersOpacity, showUploadOptions, uploadOpacity, uploadTranslateX]);

    const openDropdown = useCallback((ref: React.RefObject<any>, setLayout: (layout: ButtonLayout) => void, setVisible: (visible: boolean) => void) => {
        ref.current?.measure((_x: number, _y: number, buttonWidth: number, buttonHeight: number, pageX: number, pageY: number) => {
            setLayout({ x: pageX, y: pageY, width: buttonWidth, height: buttonHeight });
            setVisible(true);
        });
    }, []);

    const handlePostTypePress = useCallback(() => {
        openDropdown(postTypeButtonRef, setPostTypeButtonLayout, setShowPostTypeDropdown);
    }, [openDropdown]);

    const handleEventTagPress = useCallback(() => {
        openDropdown(eventTagButtonRef, setEventTagButtonLayout, setShowEventTagDropdown);
    }, [openDropdown]);

    const handleFeedRankingPress = useCallback(() => {
        openDropdown(feedRankingButtonRef, setFeedRankingButtonLayout, setShowFeedRankingDropdown);
    }, [openDropdown]);

    const handleUploadOptionPress = useCallback((option: any) => {
        navigation.navigate('FeedUploadScreen', { uploadType: option.label });
        setShowUploadOptions(false);
    }, [navigation]);

    const eventTagDisplayText = useMemo(() => {
        if (selectedEventTag && selectedEventTag !== 'All Tag') {
            return selectedEventTag.length > 12
                ? `${selectedEventTag.substring(0, 12)}...`
                : selectedEventTag;
        }
        return 'All Tag';
    }, [selectedEventTag]);

    const contentFilterIcon = useMemo(() => {
        const Icon = FEEDICONS[CONTENT_FILTER_ICONS[selectedPostType]];
        return Icon ? <Icon width={16} height={16} /> : null;
    }, [selectedPostType]);

    const rankingFilterIcon = useMemo(() => {
        const Icon = selectedFeedRanking === 'Trending' ? FEEDICONS.FireIcon : FEEDICONS.AllPostIcon;
        return <Icon width={16} height={16} />;
    }, [selectedFeedRanking]);

    const renderIcon = useCallback((iconName: string) => {
        const Icon = FEEDICONS[iconName as keyof typeof FEEDICONS];
        return Icon ? <Icon width={16} height={16} /> : null;
    }, []);

    return (
        <>
            <View style={styles.container}>
                <View style={styles.headerRow}>
                    <Animated.View
                        style={[styles.absoluteLayer, { opacity: showUploadButton ? filtersOpacity : 1 }]}
                        pointerEvents={showUploadButton && showUploadOptions ? 'none' : 'auto'}
                    >
                        <View
                            style={[
                                styles.filtersContainer,
                                isMainFeed && styles.mainFeedFiltersContainer,
                                !showUploadButton && !isMainFeed && styles.filtersWithoutUpload,
                            ]}
                        >
                            {isMainFeed && (
                                <TouchableOpacity
                                    ref={feedRankingButtonRef}
                                    style={styles.filterButton}
                                    onPress={handleFeedRankingPress}
                                    activeOpacity={0.7}
                                >
                                    {rankingFilterIcon}
                                    <Text style={styles.filterText} numberOfLines={1}>{selectedFeedRanking}</Text>
                                    <FEEDICONS.DownArrowIcon stroke={themeColor.text} width={10} height={10} />
                                </TouchableOpacity>
                            )}

                            <TouchableOpacity
                                ref={postTypeButtonRef}
                                style={styles.filterButton}
                                onPress={handlePostTypePress}
                                activeOpacity={0.7}
                            >
                                {contentFilterIcon}
                                <Text style={styles.filterText} numberOfLines={1}>{selectedPostType}</Text>
                                <FEEDICONS.DownArrowIcon stroke={themeColor.text} width={10} height={10} />
                            </TouchableOpacity>

                            {!isMainFeed && (
                                <TouchableOpacity
                                    ref={eventTagButtonRef}
                                    style={styles.filterButton}
                                    onPress={handleEventTagPress}
                                    activeOpacity={0.7}
                                >
                                    <FEEDICONS.TagIcon stroke={themeColor.text} width={16} height={16} />
                                    <Text style={styles.filterText} numberOfLines={1}>{eventTagDisplayText}</Text>
                                    <FEEDICONS.DownArrowIcon stroke={themeColor.text} width={10} height={10} />
                                </TouchableOpacity>
                            )}
                        </View>
                    </Animated.View>

                    {isMainFeed && (
                        <Animated.View
                            style={[styles.searchButtonContainer, { opacity: showUploadButton ? filtersOpacity : 1 }]}
                            pointerEvents={showUploadButton && showUploadOptions ? 'none' : 'auto'}
                        >
                            <TouchableOpacity style={styles.searchButton} onPress={onSearchPress} activeOpacity={0.7}>
                                <SearchIcon width={22} height={22} fill={themeColor.text} />
                            </TouchableOpacity>
                        </Animated.View>
                    )}

                    {showUploadButton && (
                        <Animated.View
                            style={[
                                styles.absoluteFill,
                                { opacity: uploadOpacity, transform: [{ translateX: uploadTranslateX }] },
                            ]}
                            pointerEvents={showUploadOptions ? 'auto' : 'none'}
                        >
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.uploadContainer}>
                                {UPLOAD_OPTIONS.map(option => (
                                    <TouchableOpacity
                                        key={option.id}
                                        style={styles.uploadOption}
                                        onPress={() => handleUploadOptionPress(option)}
                                        activeOpacity={0.7}
                                    >
                                        <View style={styles.uploadOptionIcon}>{renderIcon(option.icon)}</View>
                                        <Text style={styles.uploadOptionText}>{option.label}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </Animated.View>
                    )}

                    {showUploadButton && (
                        <TouchableOpacity
                            style={styles.actionButton}
                            onPress={() => setShowUploadOptions(prev => !prev)}
                            activeOpacity={0.7}
                        >
                            {showUploadOptions
                                ? <FEEDICONS.CrossIcon width={16} height={16} />
                                : <FEEDICONS.PlusIconFeed width={16} height={16} />}
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            <FeedFilterDropdown
                visible={showFeedRankingDropdown}
                onClose={() => setShowFeedRankingDropdown(false)}
                filterType="feedRanking"
                selectedFeedRanking={selectedFeedRanking}
                onSelectFeedRanking={onFeedRankingChange}
                buttonLayout={feedRankingButtonLayout}
            />

            <FeedFilterDropdown
                visible={showPostTypeDropdown}
                onClose={() => setShowPostTypeDropdown(false)}
                filterType="postType"
                selectedPostType={selectedPostType}
                onSelectPostType={onPostTypeChange}
                buttonLayout={postTypeButtonLayout}
                excludedPostTypes={excludedPostTypes}
                postTypeOptions={isMainFeed ? MAIN_FEED_POST_TYPE_OPTIONS : undefined}
            />

            {!isMainFeed && (
                <FeedFilterDropdown
                    visible={showEventTagDropdown}
                    onClose={() => setShowEventTagDropdown(false)}
                    filterType="eventTag"
                    selectedEventTag={selectedEventTag}
                    onSelectEventTag={onEventTagChange}
                    buttonLayout={eventTagButtonLayout}
                />
            )}
        </>
    );
};

export default React.memo(FeedFilterButtons);

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            backgroundColor: themeColor.primary,
        },
        headerRow: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 16,
            paddingVertical: vs(12),
            position: 'relative',
            minHeight: vs(45),
        },
        absoluteLayer: {
            flex: 1,
        },
        absoluteFill: {
            position: 'absolute',
            left: 16,
            right: 60,
            top: 12,
            bottom: 12,
        },
        filtersContainer: {
            flexDirection: 'row',
            gap: 12,
            paddingRight: 52,
        },
        mainFeedFiltersContainer: {
            paddingRight: 104,
        },
        filtersWithoutUpload: {
            paddingRight: 0,
        },
        filterButton: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: themeColor.primaryLight,
            borderRadius: 20,
            paddingHorizontal: 16,
            paddingVertical: 10,
            gap: 8,
            flex: 1,
        },
        filterText: {
            flex: 1,
            color: themeColor.text,
            fontSize: 14,
            fontWeight: '500',
        },
        searchButtonContainer: {
            position: 'absolute',
            right: 68,
        },
        searchButton: {
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: themeColor.primaryLight,
            justifyContent: 'center',
            alignItems: 'center',
        },
        uploadContainer: {
            gap: 12,
            paddingRight: 12,
        },
        uploadOption: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: themeColor.secondery,
            borderRadius: 20,
            paddingHorizontal: vs(15),
            paddingVertical: vs(8),
            gap: 8,
        },
        uploadOptionIcon: {
            width: vs(16),
            height: vs(16),
            justifyContent: 'center',
            alignItems: 'center',
        },
        uploadOptionText: {
            color: themeColor.white,
            fontSize: 14,
            fontWeight: '500',
        },
        actionButton: {
            position: 'absolute',
            right: 16,
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: themeColor.secondery,
            justifyContent: 'center',
            alignItems: 'center',
        },
    });
