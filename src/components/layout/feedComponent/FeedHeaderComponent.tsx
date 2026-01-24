import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    ScrollView,
    Animated,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { TMainStack } from '@/interface/navigation.type';
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { FEED_CATEGORIES, UPLOAD_OPTIONS } from '@/utils/content.utils';
import { FEEDICONS } from '@/assets/svg/FeedSvg';
import GuestAuthBottomSheet from '@/components/modals/GuestAuthBottomSheet';
import BottomSheet from '@gorhom/bottom-sheet';

interface FeedHeaderProps {
    onCategoryChange?: (category: { id: string; label: string }) => void;
    handleGuestAction?: () => void;
}

const FeedHeaderComponent = ({ onCategoryChange, handleGuestAction }: FeedHeaderProps) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const { isGuest } = useSelector((state: RootState) => state.AuthManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const navigation = useNavigation<StackNavigationProp<TMainStack>>();

    const [selectedCategory, setSelectedCategory] = useState('0');
    const [showUploadOptions, setShowUploadOptions] = useState(false);
    const guestAuthSheetRef = useRef<BottomSheet>(null);


    /** Animations */
    const categoriesOpacity = useRef(new Animated.Value(1)).current;
    const uploadOpacity = useRef(new Animated.Value(0)).current;
    const uploadTranslateX = useRef(new Animated.Value(40)).current;

    useEffect(() => {
        if (showUploadOptions) {
            Animated.parallel([
                Animated.timing(categoriesOpacity, {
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
                Animated.timing(categoriesOpacity, {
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

    const renderIcon = (iconName: string) => {
        const Icon = FEEDICONS[iconName as keyof typeof FEEDICONS];
        return Icon ? <Icon width={16} height={16} /> : null;
    };

    return (
        <View style={styles.container}>
            <View style={styles.headerRow}>
                {/* CATEGORIES (fade only) */}
                <Animated.View
                    style={[
                        styles.absoluteLayer,
                        { opacity: categoriesOpacity },
                    ]}
                    pointerEvents={showUploadOptions ? 'none' : 'auto'}
                >
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.categoriesContainer}
                    >
                        {FEED_CATEGORIES.map(category => (
                            <TouchableOpacity
                                key={category.id}
                                style={[
                                    styles.categoryTab,
                                    selectedCategory === category.id &&
                                    styles.categoryTabActive,
                                ]}
                                onPress={() => {
                                    setSelectedCategory(category.id);
                                    onCategoryChange?.(category);
                                }}
                            >
                                <Text
                                    style={[
                                        styles.categoryText,
                                        selectedCategory === category.id &&
                                        styles.categoryTextActive,
                                    ]}
                                >
                                    {category.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </Animated.View>

                {/* UPLOAD OPTIONS (slide right → left + fade) */}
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
                        contentContainerStyle={styles.categoriesContainer}
                    >
                        {UPLOAD_OPTIONS.map(option => (
                            <TouchableOpacity
                                key={option.id}
                                style={styles.uploadOption}
                                onPress={() => {
                                    if (isGuest) {
                                        handleGuestAction?.();
                                        return;
                                    }
                                    navigation.navigate('FeedUploadScreen', {
                                        uploadType: option.label,
                                    });
                                    setShowUploadOptions(false);
                                }}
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

                {/* ACTION BUTTON */}
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => setShowUploadOptions(prev => !prev)}
                >
                    {showUploadOptions ? (
                        <FEEDICONS.CrossIcon width={16} height={16} />
                    ) : (
                        <FEEDICONS.PlusIconFeed width={16} height={16} />
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default FeedHeaderComponent;

/* ---------------- STYLES ---------------- */

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            backgroundColor: themeColor.primary,
        },
        headerRow: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 12,
            gap: 12,
        },
        absoluteFill: {
            position: 'absolute',
            left: 0,
            right: 0,
            width: '90%',
        },
        absoluteLayer: {
            width: '95%',
        },
        categoriesContainer: {
            gap: 8,
            paddingRight: 8,
        },
        categoryTab: {
            paddingHorizontal: 20,
            paddingVertical: 10,
            borderRadius: 20,
            backgroundColor: themeColor.primaryLight,
        },
        categoryTabActive: {
            backgroundColor: themeColor.secondery,
        },
        categoryText: {
            color: themeColor.lightBlack,
            fontSize: 14,
            fontWeight: '500',
        },
        categoryTextActive: {
            color: themeColor.white,
            fontWeight: '600',
        },
        actionButton: {
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: themeColor.secondery,
            justifyContent: 'center',
            alignItems: 'center',
            position: 'absolute',
            right: 0,
        },
        uploadOption: {
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderRadius: 20,
            backgroundColor: themeColor.secondery,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
        },
        uploadOptionIcon: {
            width: 16,
            height: 16,
            justifyContent: 'center',
            alignItems: 'center',
        },
        uploadOptionText: {
            color: themeColor.white,
            fontSize: 14,
            fontWeight: '500',
        },
    });
