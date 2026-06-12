import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Animated } from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { TMainStack } from '@/interface/navigation.type';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import FeedFilterDropdown, { PostTypeFilter } from '@/components/modals/FeedFilterDropdown';
import { FEEDICONS } from '@/assets/svg/FeedSvg';
import { UPLOAD_OPTIONS } from '@/utils/content.utils';
import { vs } from '@/utils/responsive.utils';

interface FeedFilterButtonsProps {
    selectedPostType: PostTypeFilter;
    selectedEventTag?: string;
    onPostTypeChange: (type: PostTypeFilter) => void;
    onEventTagChange: (tag: string) => void;
    handleGuestAction?: () => void;
    showUploadButton?: boolean;
    excludedPostTypes?: PostTypeFilter[];
}

interface ButtonLayout {
    x: number;
    y: number;
    width: number;
    height: number;
}

const FeedFilterButtons: React.FC<FeedFilterButtonsProps> = ({
    selectedPostType,
    selectedEventTag,
    onPostTypeChange,
    onEventTagChange,
    handleGuestAction,
    showUploadButton = true,
    excludedPostTypes,
}) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const { isGuest } = useSelector((state: RootState) => state.AuthManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const navigation = useNavigation<StackNavigationProp<TMainStack>>();

    const [showPostTypeDropdown, setShowPostTypeDropdown] = useState(false);
    const [showEventTagDropdown, setShowEventTagDropdown] = useState(false);
    const [showUploadOptions, setShowUploadOptions] = useState(false);
    const [postTypeButtonLayout, setPostTypeButtonLayout] = useState<ButtonLayout | null>(null);
    const [eventTagButtonLayout, setEventTagButtonLayout] = useState<ButtonLayout | null>(null);

    const postTypeButtonRef = useRef<any>(null);
    const eventTagButtonRef = useRef<any>(null);

    // Animations
    const filtersOpacity = useRef(new Animated.Value(1)).current;
    const uploadOpacity = useRef(new Animated.Value(0)).current;
    const uploadTranslateX = useRef(new Animated.Value(40)).current;

    useEffect(() => {
        if (showUploadOptions) {
            Animated.parallel([
                Animated.timing(filtersOpacity, {
                    toValue: 0,
                    duration: 250,
                    useNativeDriver: true,
                }),
                Animated.timing(uploadOpacity, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.timing(uploadTranslateX, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(filtersOpacity, {
                    toValue: 1,
                    duration: 250,
                    useNativeDriver: true,
                }),
                Animated.timing(uploadOpacity, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.timing(uploadTranslateX, {
                    toValue: 40,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [showUploadOptions]);

    // Memoized handlers
    const handlePostTypePress = useCallback(() => {
        postTypeButtonRef.current?.measure((x: any, y: any, width: any, height: any, pageX: any, pageY: any) => {
            setPostTypeButtonLayout({ x: pageX, y: pageY, width, height });
            setShowPostTypeDropdown(true);
        });
    }, []);

    const handleEventTagPress = useCallback(() => {
        eventTagButtonRef.current?.measure((x: any, y: any, width: any, height: any, pageX: any, pageY: any) => {
            setEventTagButtonLayout({ x: pageX, y: pageY, width, height });
            setShowEventTagDropdown(true);
        });
    }, []);

    const handleClosePostTypeDropdown = useCallback(() => {
        setShowPostTypeDropdown(false);
    }, []);

    const handleCloseEventTagDropdown = useCallback(() => {
        setShowEventTagDropdown(false);
    }, []);

    const handleUploadOptionPress = useCallback((option: any) => {
        if (isGuest) {
            handleGuestAction?.();
            return;
        }
        navigation.navigate('FeedUploadScreen', {
            uploadType: option.label,
        });
        setShowUploadOptions(false);
    }, [isGuest, handleGuestAction, navigation]);

    // Display text for event tag
    const eventTagDisplayText = useMemo(() => {
        if (selectedEventTag && selectedEventTag !== 'All Tag') {
            return selectedEventTag.length > 12
                ? `${selectedEventTag.substring(0, 12)}...`
                : selectedEventTag;
        }
        return 'All Tag';
    }, [selectedEventTag]);

    const renderIcon = (iconName: string) => {
        const Icon = FEEDICONS[iconName as keyof typeof FEEDICONS];
        return Icon ? <Icon width={16} height={16} /> : null;
    };

    return (
        <>
            <View style={styles.container}>
                <View style={styles.headerRow}>
                    {/* FILTER BUTTONS (fade only) */}
                    <Animated.View
                        style={[
                            styles.absoluteLayer,
                            { opacity: showUploadButton ? filtersOpacity : 1 },
                        ]}
                        pointerEvents={showUploadButton && showUploadOptions ? 'none' : 'auto'}
                    >
                        <View style={[styles.filtersContainer, !showUploadButton && { paddingRight: 0 }]}>
                            <TouchableOpacity
                                ref={postTypeButtonRef}
                                style={styles.filterButton}
                                onPress={handlePostTypePress}
                                activeOpacity={0.7}
                            >
                                {(() => {
                                    const Icon = {
                                        'Trending': FEEDICONS.FireIcon,
                                        'Stats': FEEDICONS.StatsIcon,
                                        'All Post': FEEDICONS.AllPostIcon,
                                        'Memes': FEEDICONS.MemeIcon,
                                        'Polls': FEEDICONS.PollIcon,
                                        'Trivia': FEEDICONS.TriviaIcon,
                                        'News': FEEDICONS.NewsIcon,
                                        'Analysis': FEEDICONS.Analysis,
                                        'Images': FEEDICONS.GenralIcon,
                                        'Videos': FEEDICONS.ViewIcon,
                                    }[selectedPostType as string];
                                    return Icon ? <Icon width={16} height={16} /> : null;
                                })()}
                                <Text style={styles.filterText} numberOfLines={1}>
                                    {selectedPostType}
                                </Text>
                                <FEEDICONS.DownArrowIcon stroke={themeColor.text} width={10} height={10} />
                            </TouchableOpacity>

                            <TouchableOpacity
                                ref={eventTagButtonRef}
                                style={styles.filterButton}
                                onPress={handleEventTagPress}
                                activeOpacity={0.7}
                            >
                                <FEEDICONS.TagIcon stroke={themeColor.text} width={16} height={16} />
                                <Text style={styles.filterText} numberOfLines={1}>
                                    {eventTagDisplayText}
                                </Text>
                                <FEEDICONS.DownArrowIcon stroke={themeColor.text} width={10} height={10} />
                            </TouchableOpacity>
                        </View>
                    </Animated.View>

                    {/* UPLOAD OPTIONS (slide right → left + fade) */}
                    {showUploadButton && (
                        <Animated.View
                            style={[
                                styles.absoluteFill,
                                {
                                    opacity: uploadOpacity,
                                    transform: [{ translateX: uploadTranslateX }],
                                },
                            ]}
                            pointerEvents={showUploadOptions ? 'auto' : 'none'}
                        >
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.uploadContainer}
                            >
                                {UPLOAD_OPTIONS.map(option => (
                                    <TouchableOpacity
                                        key={option.id}
                                        style={styles.uploadOption}
                                        onPress={() => handleUploadOptionPress(option)}
                                        activeOpacity={0.7}
                                    >
                                        <View style={styles.uploadOptionIcon}>
                                            {renderIcon(option.icon)}
                                        </View>
                                        <Text style={styles.uploadOptionText}>
                                            {option.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </Animated.View>
                    )}

                    {/* ACTION BUTTON (+ / X) */}
                    {showUploadButton && (
                        <TouchableOpacity
                            style={styles.actionButton}
                            onPress={() => setShowUploadOptions(prev => !prev)}
                            activeOpacity={0.7}
                        >
                            {showUploadOptions ? (
                                <FEEDICONS.CrossIcon width={16} height={16} />
                            ) : (
                                <FEEDICONS.PlusIconFeed width={16} height={16} />
                            )}
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            <FeedFilterDropdown
                visible={showPostTypeDropdown}
                onClose={handleClosePostTypeDropdown}
                filterType="postType"
                selectedPostType={selectedPostType}
                onSelectPostType={onPostTypeChange}
                buttonLayout={postTypeButtonLayout}
                excludedPostTypes={excludedPostTypes}
            />

            <FeedFilterDropdown
                visible={showEventTagDropdown}
                onClose={handleCloseEventTagDropdown}
                filterType="eventTag"
                selectedEventTag={selectedEventTag}
                onSelectEventTag={onEventTagChange}
                buttonLayout={eventTagButtonLayout}
            />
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
            // right: 10,
            right: 60,
            top: 12,
            bottom: 12,
        },
        filtersContainer: {
            flexDirection: 'row',
            gap: 12,
            paddingRight: 52,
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
