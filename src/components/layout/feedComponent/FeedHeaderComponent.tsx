import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Animated } from 'react-native'
import React, { useState, useRef, useEffect } from 'react'
import { themeType } from '@/interface/theme.type'
import { useSelector } from 'react-redux'
import { useMemo } from 'react'
import { RootState } from '@/store'
import { FEED_CATEGORIES, UPLOAD_OPTIONS } from '@/utils/content.utils'
import { FEEDICONS } from '@/assets/svg/FeedSvg'

const FeedHeaderComponent = () => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    const [selectedCategory, setSelectedCategory] = useState('0');
    const [showUploadOptions, setShowUploadOptions] = useState(false);

    // Animation values
    const slideAnim = useRef(new Animated.Value(300)).current; // Start off-screen to the right
    const opacityAnim = useRef(new Animated.Value(0)).current; // Start with 0 opacity

    useEffect(() => {
        if (showUploadOptions) {
            // Slide in from right to left and fade in
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.timing(opacityAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            // Slide out to right and fade out
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: 300,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.timing(opacityAnim, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [showUploadOptions]);

    const handleToggleUploadOptions = () => {
        setShowUploadOptions(!showUploadOptions);
    };

    const renderIcon = (iconName: string) => {
        const IconComponent = FEEDICONS[iconName as keyof typeof FEEDICONS];
        return IconComponent ? <IconComponent width={16} height={16} /> : null;
    };

    return (
        <View style={styles.container}>
            {/* Category Tabs and Plus Button Row */}
            <View style={styles.headerRow}>
                {/* Category Tabs */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.categoriesContainer}
                >
                    {FEED_CATEGORIES.map((category) => (
                        <TouchableOpacity
                            key={category.id}
                            style={[
                                styles.categoryTab,
                                selectedCategory === category.id && styles.categoryTabActive
                            ]}
                            onPress={() => setSelectedCategory(category.id)}
                        >
                            <Text style={[
                                styles.categoryText,
                                selectedCategory === category.id && styles.categoryTextActive
                            ]}>
                                {category.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* Plus/Cross Button */}
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={handleToggleUploadOptions}
                >
                    {showUploadOptions ? (
                        <FEEDICONS.CrossIcon width={16} height={16} />
                    ) : (
                        <FEEDICONS.PlusIconFeed width={16} height={16} />
                    )}
                </TouchableOpacity>
            </View>

            {/* Upload Options - Animated */}
            {showUploadOptions && (
                <Animated.View
                    style={[
                        styles.uploadOptionsContainer,
                        {
                            transform: [{ translateX: slideAnim }],
                            opacity: opacityAnim,
                        }
                    ]}
                >
                    {UPLOAD_OPTIONS.map((option) => (
                        <TouchableOpacity
                            key={option.id}
                            style={styles.uploadOption}
                            onPress={() => {
                                console.log(`Selected: ${option.label}`);
                                // Handle upload option selection
                            }}
                        >
                            <View style={styles.uploadOptionIcon}>
                                {renderIcon(option.icon)}
                            </View>
                            <Text style={styles.uploadOptionText}>{option.label}</Text>
                        </TouchableOpacity>
                    ))}
                </Animated.View>
            )}
        </View>
    )
}

export default FeedHeaderComponent

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            backgroundColor: themeColor.primary,
        },
        headerRow: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 16,
            paddingVertical: 12,
            gap: 12,
        },
        categoriesContainer: {
            gap: 8,
            paddingRight: 8,
        },
        categoryTab: {
            paddingHorizontal: 20,
            paddingVertical: 10,
            borderRadius: 20,
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
        },
        categoryTabActive: {
            backgroundColor: themeColor.secondery,
        },
        categoryText: {
            color: 'rgba(255, 255, 255, 0.6)',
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
        },
        uploadOptionsContainer: {
            flexDirection: 'row',
            paddingHorizontal: 16,
            paddingVertical: 12,
            gap: 12,
            backgroundColor: themeColor.primary,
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
    })