import React, { useMemo, useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    TextInput,
    ScrollView,
    Image,
    Alert,
    Dimensions,
} from 'react-native';
import { useSelector } from 'react-redux';
import Svg, { Path } from 'react-native-svg';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import Video from 'react-native-video';

import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import { TMainStack } from '@/interface/navigation.type';
import { IMAGES } from '@/assets';
import { GalleryIcon, VideoIcon, CameraIcon, GifIcon } from '@/assets/svg/UploadSvg';
import { useMediaPicker } from '@/hooks/useMediaPicker';

const { width } = Dimensions.get('window');

// Inline Arrow Left Icon
const ArrowLeft = ({ color = 'white' }: { color?: string }) => (
    <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <Path d="M19 12H5M5 12L12 19M5 12L12 5" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

// Inline Tag Icon
const TagIcon = ({ color = 'white' }: { color?: string }) => (
    <Svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <Path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M7 7h.01" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

// Inline Chevron Down Icon
const ChevronDown = ({ color = 'white' }: { color?: string }) => (
    <Svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <Path d="M6 9L12 15L18 9" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

// Inline Close Icon for removing media
const CloseIcon = ({ color = 'white' }: { color?: string }) => (
    <Svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <Path d="M18 6L6 18M6 6l12 12" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

type FeedUploadScreenRouteProp = RouteProp<TMainStack, 'FeedUploadScreen'>;

const FeedUploadScreen = () => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const navigation = useNavigation();
    const route = useRoute<FeedUploadScreenRouteProp>();

    // Default to 'General Post' if params are missing
    const { uploadType = 'General Post' } = route.params || {};

    // Custom Hook for Media
    const { selectedMedia, pickFromGallery, takePhoto, clearMedia } = useMediaPicker();

    // State for inputs
    const [text, setText] = useState('');
    const [pollOptions, setPollOptions] = useState(['', '']);
    const [pollDuration, setPollDuration] = useState('1 hour');

    const getTitle = () => {
        switch (uploadType) {
            case 'Polls': return 'New Poll';
            case 'Memes': return 'New Meme';
            default: return 'New Post';
        }
    };

    const isPoll = uploadType === 'Polls';

    const handlePost = () => {
        const postData = {
            type: uploadType,
            content: text,
            media: selectedMedia,
            pollData: isPoll ? {
                options: pollOptions,
                duration: pollDuration
            } : null,
            timestamp: new Date().toISOString(),
        };

        console.log('--------------------------');
        console.log('🚀 NEW POST SUBMITTED');
        console.log('--------------------------');
        console.log(JSON.stringify(postData, null, 2));
        console.log('--------------------------');

        Alert.alert('Post Created', 'Check console for logged data.', [
            { text: 'OK', onPress: () => navigation.goBack() }
        ]);
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <View style={styles.headerLeft}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ArrowLeft color={themeColor.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{getTitle()}</Text>
            </View>
            <TouchableOpacity style={styles.postButton} onPress={handlePost}>
                <Text style={styles.postButtonText}>Post</Text>
            </TouchableOpacity>
        </View>
    );

    const renderUserRow = () => (
        <View style={styles.userRow}>
            <View style={styles.userInfo}>
                <Image source={IMAGES.normalUser} style={styles.avatar} />
                <Text style={styles.userName}>John Deo</Text>
            </View>
            <TouchableOpacity style={styles.tagButton}>
                <TagIcon color={themeColor.text} />
                <Text style={styles.tagButtonText}>Add Tags</Text>
            </TouchableOpacity>
        </View>
    );

    const renderMediaPreview = () => {
        if (!selectedMedia) {
            return (
                <View style={styles.previewContainer}>
                    <Text style={styles.previewText}>Preview</Text>
                </View>
            );
        }

        const isVideo = selectedMedia.type.includes('video');

        return (
            <View style={styles.mediaPreviewWrapper}>
                <TouchableOpacity style={styles.removeMediaButton} onPress={clearMedia}>
                    <CloseIcon color="white" />
                </TouchableOpacity>

                {isVideo ? (
                    <Video
                        source={{ uri: selectedMedia.uri }}
                        style={styles.mediaContent}
                        resizeMode="contain"
                        controls={true}
                        paused={true}
                    />
                ) : (
                    <Image
                        source={{ uri: selectedMedia.uri }}
                        style={styles.mediaContent}
                        resizeMode="contain"
                    />
                )}
            </View>
        );
    };

    const renderPostContent = () => (
        <View style={styles.contentContainer}>
            <TextInput
                style={styles.textInput}
                placeholder="Write something..."
                placeholderTextColor={themeColor.gray}
                multiline
                value={text}
                onChangeText={setText}
            />
            {renderMediaPreview()}
        </View>
    );

    const renderPollContent = () => (
        <View style={styles.contentContainer}>
            <TextInput
                style={styles.textInput}
                placeholder="Ask something to the fans..."
                placeholderTextColor={themeColor.gray}
                multiline
                value={text}
                onChangeText={setText}
            />

            <Text style={styles.sectionLabel}>Options</Text>

            {pollOptions.map((option, index) => (
                <TextInput
                    key={index}
                    style={styles.pollInput}
                    placeholder={`Type option ${index + 1}`}
                    placeholderTextColor={themeColor.gray}
                    value={option}
                    onChangeText={(val) => {
                        const newOptions = [...pollOptions];
                        newOptions[index] = val;
                        setPollOptions(newOptions);
                    }}
                />
            ))}

            <Text style={[styles.sectionLabel, { marginTop: 24 }]}>Duration :</Text>
            <TouchableOpacity style={styles.durationSelector}>
                <Text style={styles.durationText}>{pollDuration}</Text>
                <ChevronDown color={themeColor.text} />
            </TouchableOpacity>
        </View>
    );

    const renderBottomToolbar = () => (
        <View style={styles.bottomToolbar}>
            <View style={styles.mediaButtons}>
                {/* Pick Image */}
                <TouchableOpacity
                    style={styles.mediaButton}
                    onPress={() => pickFromGallery('photo')}
                >
                    <GalleryIcon width={24} height={24} />
                </TouchableOpacity>

                {/* Pick Video */}
                <TouchableOpacity
                    style={styles.mediaButton}
                    onPress={() => pickFromGallery('video')}
                >
                    <VideoIcon width={24} height={24} />
                </TouchableOpacity>

                {/* Take Photo */}
                <TouchableOpacity
                    style={styles.mediaButton}
                    onPress={takePhoto}
                >
                    <CameraIcon width={24} height={24} />
                </TouchableOpacity>

                {/* Pick GIF (treated as photo/any for now) */}
                <TouchableOpacity
                    style={styles.mediaButton}
                    onPress={() => pickFromGallery('any')}
                >
                    <GifIcon width={24} height={24} />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            {renderHeader()}
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {renderUserRow()}
                {isPoll ? renderPollContent() : renderPostContent()}
            </ScrollView>

            {!isPoll && renderBottomToolbar()}
        </SafeAreaWrapper>
    );
};

export default FeedUploadScreen;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        mainContainer: {
            flex: 1,
            backgroundColor: themeColor.primary,
        },
        scrollContent: {
            padding: 16,
        },
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 16,
            paddingVertical: 12,
        },
        headerLeft: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 16,
        },
        backButton: {
            padding: 4,
        },
        headerTitle: {
            fontSize: 20,
            fontWeight: '600',
            color: themeColor.text,
        },
        postButton: {
            backgroundColor: '#C51A1A', // Specific Red from screenshot
            paddingHorizontal: 20,
            paddingVertical: 8,
            borderRadius: 20,
        },
        postButtonText: {
            color: 'white',
            fontWeight: '600',
            fontSize: 16,
        },
        userRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 20,
        },
        userInfo: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
        },
        avatar: {
            width: 40,
            height: 40,
            borderRadius: 20,
        },
        userName: {
            fontSize: 16,
            fontWeight: '600',
            color: themeColor.text,
        },
        tagButton: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#2A2A2A', // Dark gray pill
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 16,
            gap: 6,
        },
        tagButtonText: {
            color: themeColor.text,
            fontSize: 12,
            fontWeight: '500',
        },
        contentContainer: {
            flex: 1,
            gap: 16,
            paddingBottom: 20,
        },
        textInput: {
            fontSize: 16,
            color: themeColor.text,
            minHeight: 40,
        },
        previewContainer: {
            backgroundColor: '#2C2F33', // Darker gray box
            height: 350,
            borderRadius: 16,
            justifyContent: 'center',
            alignItems: 'center',
            marginTop: 10,
        },
        mediaPreviewWrapper: {
            height: 350,
            borderRadius: 16,
            overflow: 'hidden',
            backgroundColor: 'black',
            marginTop: 10,
            position: 'relative',
        },
        mediaContent: {
            width: '100%',
            height: '100%',
        },
        previewText: {
            color: '#888',
            fontSize: 16,
        },
        removeMediaButton: {
            position: 'absolute',
            top: 10,
            right: 10,
            zIndex: 10,
            backgroundColor: 'rgba(0,0,0,0.6)',
            borderRadius: 20,
            padding: 4,
        },
        sectionLabel: {
            fontSize: 16,
            color: themeColor.text,
            marginTop: 8,
        },
        pollInput: {
            backgroundColor: '#2C2F33',
            padding: 16,
            borderRadius: 16,
            color: themeColor.text,
            fontSize: 16,
        },
        durationSelector: {
            backgroundColor: '#2C2F33',
            padding: 12,
            borderRadius: 12,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: 120,
        },
        durationText: {
            color: themeColor.text,
            fontSize: 14,
        },
        bottomToolbar: {
            padding: 16,
            backgroundColor: 'black', // Toolbar bg
            margin: 16,
            borderRadius: 16,
        },
        mediaButtons: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            paddingHorizontal: 20,
        },
        mediaButton: {
            padding: 4,
        },
    });