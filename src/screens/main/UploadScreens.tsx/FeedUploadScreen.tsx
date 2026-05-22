import React, { useMemo, useState, useRef, useEffect } from 'react';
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
import { EnrichedTextInput, EnrichedTextInputInstance } from 'react-native-enriched';
import { useDispatch, useSelector } from 'react-redux';
import Svg, { Path } from 'react-native-svg';
import DateTimePicker from '@react-native-community/datetimepicker';
import moment from 'moment';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Platform } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import Video from 'react-native-video';

import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import { TMainStack } from '@/interface/navigation.type';
import { IMAGES } from '@/assets';
import { GalleryIcon, VideoIcon, CameraIcon, GifIcon, TagIcon, CloseIcon, ChevronDown } from '@/assets/svg/UploadSvg';
import { useMediaPicker } from '@/hooks/useMediaPicker';
import { BackArrow } from '@/assets/svg/AuthSvg';
import { height } from '@/utils/helper.utils';
import { useSocket } from '@/service/socket/SocketContext';
import CustomBottomSheet from '@/components/modals/CustomBottomSheet';
import { SearchIcon } from '@/assets/svg/UploadSvg';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useGetPresignedUrlMutation, useCreatePostMutation, useCreateTextPostMutation, useCreatePollMutation, useCreateTriviaMutation } from '@/service/rtkQuery/endpoints/feedEndpoints';
import { uploadFileToS3 } from '@/utils/s3Upload.utils';
import { useToastMessage } from '@/hooks/useToastMessage';
import { useGetEventTagsQuery } from '@/service/rtkQuery/endpoints/gameRoomEndpoints';
import { useSearchTaggingQuery } from '@/service/rtkQuery/endpoints/commonENdpoints';
import { hideLoading, showLoading } from '@/store/ConfigSlice';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';
import { MetaEvents } from '@/utils/metaEvents';


const { width } = Dimensions.get('window');

const IMAGE_URL_REGEX = /https?:\/\/\S+\.(?:png|jpg|jpeg|gif|webp|svg|bmp|ico|tiff)(?:\?\S*)?/i;
const REMOTE_URL_REGEX = /^https?:\/\//i;

const getUrlContentType = (url: string) => {
    const ext = url.split('.').pop()?.split(/[?#]/)[0].toLowerCase();
    switch (ext) {
        case 'png': return 'image/png';
        case 'jpg':
        case 'jpeg': return 'image/jpeg';
        case 'gif': return 'image/gif';
        case 'webp': return 'image/webp';
        case 'svg': return 'image/svg+xml';
        default: return 'image/gif';
    }
};

const isRemoteUrl = (url?: string) => !!url && REMOTE_URL_REGEX.test(url);

type FeedUploadScreenRouteProp = RouteProp<TMainStack, 'FeedUploadScreen'>;

const FeedUploadScreen = () => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const { user, token } = useSelector((state: RootState) => state.AuthManager);
    const navigation = useNavigation();
    const route = useRoute<FeedUploadScreenRouteProp>();
    const { createPoll, createTrivia, createMediaPost } = useSocket();
    const [getPresignedUrl, { isLoading: isPresignedLoading }] = useGetPresignedUrlMutation();
    const [createPost, { isLoading: isPostLoading }] = useCreatePostMutation();
    const [createTextPost, { isLoading: isTextPostLoading }] = useCreateTextPostMutation();
    const [createPollPost, { isLoading: isPollLoading }] = useCreatePollMutation();
    const [createTriviaPost, { isLoading: isTriviaLoading }] = useCreateTriviaMutation();
    const { showError, showSuccess, showInfo } = useToastMessage();

    console.log("ustokener------>", token);
    const isLoading = isPresignedLoading || isPostLoading || isTextPostLoading || isPollLoading || isTriviaLoading;
    const { uploadType = 'General Post', isLiveChat = false, roomId, replyToId } = route.params || {};
    const { selectedMedia, pickFromGallery, takePhoto, clearMedia, setSelectedMedia } = useMediaPicker();
    console.log('Selected Media:', selectedMedia);
    const [text, setText] = useState('');
    const [mediaUrl, setMediaUrl] = useState<string | null>(null);
    const [mediaUrlContentType, setMediaUrlContentType] = useState<string | null>(null);
    const [statValue, setStatValue] = useState('');
    const [pollOptions, setPollOptions] = useState(['', '']);
    const [pollDuration, setPollDuration] = useState('1 hour');
    const [customDurationDate, setCustomDurationDate] = useState<Date | null>(null);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);
    const [correctAnswer, setCorrectAnswer] = useState<number>(1);
    const tagsSheetRef = useRef<BottomSheet>(null);
    const tagsInputRef = useRef<TextInput>(null);
    const durationSheetRef = useRef<BottomSheet>(null);
    const iosDatePickerSheetRef = useRef<BottomSheet>(null);
    const mentionSheetRef = useRef<BottomSheet>(null);
    const mentionInputRef = useRef<TextInput>(null);
    const enrichedInputRef = useRef<EnrichedTextInputInstance>(null);
    const textInputRef = useRef<TextInput>(null);
    const textRef = useRef('');
    const debounceTimeout = useRef<NodeJS.Timeout | null>(null);
    const [tagSearch, setTagSearch] = useState('');
    const [mentionSearch, setMentionSearch] = useState('');
    const dispatch = useDispatch()
    const { data: tagsData, isLoading: isTagsLoading } = useGetEventTagsQuery({ search: tagSearch, limit: 10 });
    const { data: mentionsData, isLoading: isMentionsLoading } = useSearchTaggingQuery({ query: mentionSearch });
    console.log("tagsData", tagsData);
    console.log("mentionsData", mentionsData);
    const isSubmitted = useRef(false);

    useEffect(() => {
        const unsubscribe = navigation.addListener('beforeRemove', (e) => {
            const hasText = text.trim().length > 0;
            const hasMedia = !!selectedMedia || !!mediaUrl;
            const hasStats = statValue.trim().length > 0;
            const hasPollOptions = pollOptions.some(opt => opt.trim().length > 0);

            if (isSubmitted.current || (!hasText && !hasMedia && !hasStats && !hasPollOptions)) {
                return;
            }

            e.preventDefault();

            Alert.alert(
                'Discard post?',
                'Are you sure you want to discard your post?',
                [
                    { text: 'Continue Editing', style: 'cancel', onPress: () => { } },
                    {
                        text: 'Discard',
                        style: 'destructive',
                        onPress: () => navigation.dispatch(e.data.action),
                    },
                ]
            );
        });

        return unsubscribe;
    }, [navigation, text, selectedMedia, mediaUrl, statValue, pollOptions]);

    console.log("selectedMedia------>", selectedMedia);


    const DURATION_OPTIONS = [
        { label: '2 min', seconds: 120 },
        { label: '5 min', seconds: 300 },
        { label: '10 min', seconds: 600 },
        { label: '15 min', seconds: 900 },
        { label: '30 min', seconds: 1800 },
        { label: '1 hour', seconds: 3600 },
        { label: '24 hours', seconds: 86400 },
        { label: 'Custom', seconds: 0 },
    ];

    const getDurationSeconds = () => {
        if (customDurationDate) {
            const seconds = Math.floor((customDurationDate.getTime() - Date.now()) / 1000);
            return Math.max(60, seconds); // Minimum 1 minute
        }
        return DURATION_OPTIONS.find(opt => opt.label === pollDuration)?.seconds || 3600;
    };

    const filteredTags = useMemo(() => {
        if (Array.isArray(tagsData)) return tagsData;
        if (tagsData && typeof tagsData === 'object' && 'data' in tagsData && Array.isArray(tagsData.data)) {
            return tagsData.data;
        }
        return [];
    }, [tagsData]);

    const handleOpenTags = () => {
        tagsSheetRef.current?.expand();
    };

    const onDateChange = (event: any, selectedDate?: Date) => {
        if (Platform.OS === 'android') {
            setShowDatePicker(false);
            if (event.type === 'set' && selectedDate) {
                setCustomDurationDate(selectedDate);
                setShowTimePicker(true);
            }
        } else {
            // iOS
            if (selectedDate) {
                setCustomDurationDate(selectedDate);
            }
        }
    };

    const onTimeChange = (event: any, selectedTime?: Date) => {
        setShowTimePicker(false);
        if (event.type === 'set' && selectedTime && customDurationDate) {
            const finalDate = new Date(customDurationDate);
            finalDate.setHours(selectedTime.getHours());
            finalDate.setMinutes(selectedTime.getMinutes());

            const maxDate = new Date();
            maxDate.setDate(maxDate.getDate() + 7);

            if (finalDate > maxDate) {
                showError('Maximum duration is 7 days');
                return;
            }

            if (finalDate <= new Date()) {
                showError('Please select a future date and time');
                return;
            }

            setCustomDurationDate(finalDate);
            setPollDuration(`Custom: ${moment(finalDate).format('MMM D, h:mm a')}`);
            durationSheetRef.current?.close();
        }
    };

    const handleIOSDone = () => {
        setShowDatePicker(false);
        iosDatePickerSheetRef.current?.close();
        if (customDurationDate) {
            const maxDate = new Date();
            maxDate.setDate(maxDate.getDate() + 7);

            if (customDurationDate > maxDate) {
                showError('Maximum duration is 7 days');
                setCustomDurationDate(null);
                setPollDuration('1 hour');
                return;
            }

            if (customDurationDate <= new Date()) {
                showError('Please select a future date and time');
                setCustomDurationDate(null);
                setPollDuration('1 hour');
                return;
            }

            setPollDuration(`Custom: ${moment(customDurationDate).format('MMM D, h:mm a')}`);
        }
        durationSheetRef.current?.close();
    };

    const handleTagSelect = (tag: string) => {
        // In live chat mode only one tag is allowed
        if (isLiveChat) {
            const existingTags = text.match(/#\S+/g);
            if (existingTags && existingTags.length >= 1) {
                showInfo('Only one tag can be added in live chat');
                tagsSheetRef.current?.close();
                setTagSearch('');
                return;
            }
        }

        const tagWithHash = tag.startsWith('#') ? tag : `#${tag}`;
        const currentText = textRef.current;
        const trimmed = currentText.trim();
        const newText = trimmed ? `${trimmed} ${tagWithHash} ` : `${tagWithHash} `;
        setText(newText);
        textRef.current = newText;
        enrichedInputRef.current?.setValue(newText);
        textInputRef.current?.setNativeProps({ text: newText });
        tagsSheetRef.current?.close();
        setTagSearch('');
    };

    const handleTextChange = (val: string) => {
        textRef.current = val;

        if (debounceTimeout.current) {
            clearTimeout(debounceTimeout.current);
        }

        debounceTimeout.current = setTimeout(() => {
            const match = val.match(IMAGE_URL_REGEX);

            if (match) {
                const detectedUrl = match[0];

                clearMedia();
                setMediaUrl(detectedUrl);
                setMediaUrlContentType(getUrlContentType(detectedUrl));

                // Remove full matched URL using regex
                const cleanedText = val.replace(IMAGE_URL_REGEX, '').trim();
                setText(cleanedText);
                textRef.current = cleanedText;
                enrichedInputRef.current?.setValue(cleanedText);
                textInputRef.current?.setNativeProps({ text: cleanedText });

                return;
            }

            setText(val);

            if (!isLiveChat && val.endsWith('@')) {
                mentionSheetRef.current?.expand();
            }
        }, 300);
    };

    const handlePasteImages = (e: any) => {
        console.log("e------->", e.nativeEvent);
        const images = e.nativeEvent.images;
        console.log("images------->", images);

        if (images && images.length > 0) {
            const firstImage = images[0];
            const pastedUri = firstImage.uri || firstImage.url || firstImage.sourceUri || '';
            if (!pastedUri) return;

            const pastedType = firstImage.type || getUrlContentType(pastedUri);

            if (isRemoteUrl(pastedUri)) {
                clearMedia();
                setMediaUrl(pastedUri);
                setMediaUrlContentType(pastedType);
                return;
            }

            setSelectedMedia({
                uri: pastedUri,
                type: pastedType || 'image/gif',
                name: `keyboard_${Date.now()}.${pastedType?.split('/')[1] || 'gif'}`,
                width: firstImage.width,
                height: firstImage.height,
            });
            setMediaUrl(null); // Clear media URL if we have a local file
            setMediaUrlContentType(null);
        }
    };

    const getMediaContentType = (fallback: string = 'image/jpeg') => (
        mediaUrl
            ? (mediaUrlContentType || getUrlContentType(mediaUrl))
            : (selectedMedia?.type || fallback)
    );

    const handleMentionSelect = (mention: string) => {
        const currentText = textRef.current;
        const lastAtIndex = currentText.lastIndexOf('@');
        let newText;
        if (lastAtIndex !== -1) {
            newText = currentText.substring(0, lastAtIndex) + '@' + mention.replace(/\s+/g, '') + ' ';
        } else {
            newText = currentText + '@' + mention.replace(/\s+/g, '') + ' ';
        }
        setText(newText);
        textRef.current = newText;
        enrichedInputRef.current?.setValue(newText);
        textInputRef.current?.setNativeProps({ text: newText });
        mentionSheetRef.current?.close();
        setMentionSearch('');
    };

    const filteredMentions = useMemo(() => {
        if (!mentionsData) return [];

        const players = Array.isArray(mentionsData?.players) ? mentionsData.players.map((p: any) => ({
            ...p,
            displayName: p.fullName,
            displayType: 'Player',
            mentionHandle: p.handle || ''
        })) : [];

        const teams = Array.isArray(mentionsData?.teams) ? mentionsData.teams.map((t: any) => ({
            ...t,
            displayName: t.name,
            displayType: 'Team',
            mentionHandle: t.handle || ''
        })) : [];

        return [...players, ...teams];
    }, [mentionsData]);

    const getTitle = () => {
        switch (uploadType) {
            case 'Polls': return 'New Poll';
            case 'Trivia': return 'New Trivia';
            case 'Memes': return 'New Meme';
            case 'Stats': return 'New Stats';
            case 'News': return 'New News';
            case 'Analysis': return 'New Analysis';
            default: return 'New Post';
        }
    };

    const isPoll = uploadType === 'Polls';
    const isTrivia = uploadType === 'Trivia';
    const isStats = uploadType === 'Stats';

    // Maps the upload type to the matching FeedScreen filter
    const getFilterForUploadType = (): 'All Post' | 'Trending' | 'Stats' | 'Memes' | 'Polls' | 'Trivia' | 'News' | 'Analysis' => {
        switch (uploadType) {
            case 'Polls': return 'Polls';
            case 'Trivia': return 'Trivia';
            case 'Memes': return 'Memes';
            case 'Stats': return 'Stats';
            case 'News': return 'News';
            case 'Analysis': return 'Analysis';
            default: return 'All Post';
        }
    };

    // Navigate back to FeedScreen with the matching filter applied
    const navigateToFeedWithFilter = () => {
        isSubmitted.current = true;
        (navigation as any).navigate('DrawerStack', {
            screen: 'TabStack',
            params: {
                screen: 'FeedScreen',
                params: { activeFilter: getFilterForUploadType() },
            },
        });
    };

    const handleLivePoll = () => {
        if (!roomId) {
            showError('Room ID is missing');
            return;
        }

        // Validate poll data
        const validOptions = pollOptions.filter(opt => opt.trim().length > 0);
        if (validOptions.length < 2) {
            showError('Please provide at least 2 poll options');
            return;
        }

        if (!textRef.current.trim()) {
            showError('Please enter a poll question');
            return;
        }
        const durationSeconds = getDurationSeconds();
        // Prepare poll payload
        const pollPayload: {
            roomId: string;
            question: string;
            option1: string;
            option2: string;
            option3?: string;
            option4?: string;
            durationSeconds?: number | string;
            replyToId?: string;
        } = {
            roomId: roomId,
            question: textRef.current.trim(),
            option1: validOptions[0].trim(),
            option2: validOptions[1].trim(),
            durationSeconds: durationSeconds,
            replyToId: replyToId
        };

        // Add optional options if they exist
        if (validOptions[2]?.trim()) {
            pollPayload.option3 = validOptions[2].trim();
        }
        if (validOptions[3]?.trim()) {
            pollPayload.option4 = validOptions[3].trim();
        }

        console.log('🚀 Creating live poll:', pollPayload);

        // Emit poll creation via socket
        createPoll(pollPayload);

        // Navigate back
        isSubmitted.current = true;
        navigation.goBack();
    };

    const handleLiveTrivia = () => {
        if (!roomId) {
            showError('Room ID is missing');
            return;
        }

        // Validate trivia data
        const validOptions = pollOptions.filter(opt => opt.trim().length > 0);
        if (validOptions.length < 2) {
            showError('Please provide at least 2 trivia options');
            return;
        }

        if (!textRef.current.trim()) {
            showError('Please enter a trivia question');
            return;
        }

        if (!correctAnswer || correctAnswer < 1 || correctAnswer > validOptions.length) {
            showError('Please select a correct answer');
            return;
        }

        const durationSeconds = getDurationSeconds();
        // Prepare trivia payload
        const triviaPayload: {
            roomId: string;
            question: string;
            option1: string;
            option2: string;
            option3?: string;
            option4?: string;
            correctOption: number;
            durationSeconds?: number | string;
            replyToId?: string;
        } = {
            roomId: roomId,
            question: textRef.current.trim(),
            option1: validOptions[0].trim(),
            option2: validOptions[1].trim(),
            correctOption: correctAnswer,
            durationSeconds: durationSeconds,
            replyToId: replyToId
        };

        // Add optional options if they exist
        if (validOptions[2]?.trim()) {
            triviaPayload.option3 = validOptions[2].trim();
        }
        if (validOptions[3]?.trim()) {
            triviaPayload.option4 = validOptions[3].trim();
        }

        console.log('🚀 Creating live trivia:', triviaPayload);

        // Emit trivia creation via socket
        createTrivia(triviaPayload);

        // Navigate back
        isSubmitted.current = true;
        navigation.goBack();
    };

    const handlePollPost = async () => {
        const validOptions = pollOptions.filter(opt => opt.trim().length > 0);
        if (validOptions.length < 2) {
            showError('Please provide at least 2 poll options');
            return;
        }

        if (!textRef.current.trim()) {
            showError('Please enter a poll question');
            return;
        }

        const durationSeconds = getDurationSeconds();

        try {
            dispatch(showLoading());
            await createPollPost({
                question: textRef.current.trim(),
                options: validOptions,
                durationSeconds: durationSeconds,
            }).unwrap();

            showSuccess('Poll created successfully');
            dispatch(hideLoading());
            navigateToFeedWithFilter();
        } catch (error: any) {
            console.error('Poll creation failed:', error);
            showError(error?.data?.message || 'Failed to create poll. Please try again.');
            dispatch(hideLoading());
        }
    };

    const handleTriviaPost = async () => {
        const validOptions = pollOptions.filter(opt => opt.trim().length > 0);
        if (validOptions.length < 2) {
            showError('Please provide at least 2 trivia options');
            return;
        }

        if (!textRef.current.trim()) {
            showError('Please enter a trivia question');
            return;
        }

        if (!correctAnswer || correctAnswer < 1 || correctAnswer > validOptions.length) {
            showError('Please select a correct answer');
            return;
        }

        const durationSeconds = getDurationSeconds();

        try {
            dispatch(showLoading());
            await createTriviaPost({
                question: textRef.current.trim(),
                options: validOptions,
                correctOption: correctAnswer,
                durationSeconds: durationSeconds,
            }).unwrap();

            showSuccess('Trivia created successfully');
            dispatch(hideLoading());
            navigateToFeedWithFilter();
        } catch (error: any) {
            console.error('Trivia creation failed:', error);
            showError(error?.data?.message || 'Failed to create trivia. Please try again.');
            dispatch(hideLoading());
        }
    };

    const handlePost = async () => {
        // If it's a live chat poll, use handleLivePoll
        if (isLiveChat && isPoll) {
            handleLivePoll();
            return;
        }

        // If it's a live chat trivia, use handleLiveTrivia
        if (isLiveChat && isTrivia) {
            handleLiveTrivia();
            return;
        }

        // If it's a live chat post or meme
        if (isLiveChat && (uploadType === 'Post' || uploadType === 'Meme' || uploadType === 'Memes')) {
            if (!selectedMedia && !mediaUrl) {
                showError('Please select media to upload');
                return;
            }

            try {
                dispatch(showLoading());
                // 1. Upload to S3 if not a direct URL
                let uploadKey;
                if (!mediaUrl && selectedMedia) {
                    const s3Result = await uploadFileToS3({
                        file: {
                            uri: selectedMedia.uri,
                            type: selectedMedia.type || 'image/jpeg',
                            name: selectedMedia.name,
                            size: selectedMedia.size || 0
                        },
                        getPresignedUrl: getPresignedUrl
                    });

                    uploadKey = s3Result?.uploadKey;
                    if (!uploadKey) {
                        throw new Error('Failed to get upload key from S3');
                    }
                }

                // 2. Emit via socket
                createMediaPost({
                    roomId: roomId!,
                    postType: (uploadType === 'Meme' || uploadType === 'Memes') ? 'MEME' : 'REGULAR',
                    uploadKey,
                    mediaUrl: mediaUrl || undefined,
                    contentType: getMediaContentType(),
                    caption: textRef.current.trim() || undefined,
                    replyToId: replyToId,
                });

                if (uploadType === 'Meme' || uploadType === 'Memes') {
                    MetaEvents.logShareMeme(roomId || '');
                }
                showSuccess('Post uploaded to chat');
                dispatch(hideLoading());
                isSubmitted.current = true;
                navigation.goBack();
            } catch (error: any) {
                console.error('Live chat media upload failed:', error);
                showError(error?.message || 'Failed to upload. Please try again.');
                dispatch(hideLoading());
            }
            return;
        }

        // Handle normal post types
        if (!isLiveChat) {
            if (uploadType === 'Polls') {
                handlePollPost();
                return;
            }

            if (uploadType === 'Trivia') {
                handleTriviaPost();
                return;
            }

            if (uploadType === 'Stats') {
                const parsedStat = parseFloat(statValue.trim());
                // if (Number.isNaN(parsedStat)) {
                //     showError('Please enter a valid stat value (number)');
                //     return;
                // }
                if (!textRef.current.trim()) {
                    showError('Please enter a description');
                    return;
                }

                try {
                    if (!selectedMedia) {
                        dispatch(showLoading());
                        await createTextPost({
                            postType: 'STATS',
                            caption: textRef.current.trim(),
                            statValue: parsedStat,
                        }).unwrap();
                        showSuccess('Stats post created successfully');
                        dispatch(hideLoading());
                        navigateToFeedWithFilter();
                        return;
                    }

                    dispatch(showLoading());
                    let uploadKey;
                    if (!mediaUrl && selectedMedia) {
                        const s3Result = await uploadFileToS3({
                            file: {
                                uri: selectedMedia.uri,
                                type: selectedMedia.type || 'image/jpeg',
                                name: selectedMedia.name,
                                size: selectedMedia.size || 0
                            },
                            getPresignedUrl: getPresignedUrl
                        });

                        uploadKey = s3Result?.uploadKey;
                        if (!uploadKey) {
                            throw new Error('Failed to get upload key from S3');
                        }
                    }

                    await createPost({
                        uploadKey,
                        mediaUrl: mediaUrl || undefined,
                        postType: 'STATS',
                        statValue: parsedStat,
                        caption: textRef.current.trim(),
                        contentType: getMediaContentType(),
                    }).unwrap();
                    showSuccess('Stats post created successfully');
                    dispatch(hideLoading());
                    navigateToFeedWithFilter();
                } catch (error: any) {
                    console.error('Stats post creation failed:', error);
                    showError(error?.message || error?.data?.message || 'Failed to create stats post. Please try again.');
                    dispatch(hideLoading());
                }
                return;
            }

            if (uploadType === 'General Post' || uploadType === 'Memes' || uploadType === 'News' || uploadType === 'Analysis') {
                const postType: 'REGULAR' | 'MEME' | 'STATS' | 'NEWS' | 'ANALYSIS' = uploadType === 'Memes' ? 'MEME' : (uploadType === 'News' ? 'NEWS' : (uploadType === 'Analysis' ? 'ANALYSIS' : 'REGULAR'));

                try {
                    // If NO media is selected and NO sticker URL
                    if (!selectedMedia && !mediaUrl) {
                        if (postType === 'MEME') {
                            showError('Please select an image or video for your meme');
                            return;
                        }
                        if (!textRef.current.trim()) {
                            showError('Please enter some text or select media');
                            return;
                        }
                        dispatch(showLoading());
                        const result = await createTextPost({
                            postType,
                            caption: textRef.current,
                        }).unwrap();

                        console.log('Text Post Creation Result:', result);
                        showSuccess('Post created successfully');
                        dispatch(hideLoading());
                        navigateToFeedWithFilter();
                        return;
                    }

                    // If media IS selected or a direct URL is present, proceed
                    // 1. Upload to S3 if not a direct URL
                    dispatch(showLoading());
                    let uploadKey;
                    if (!mediaUrl && selectedMedia) {
                        const s3Result = await uploadFileToS3({
                            file: {
                                uri: selectedMedia.uri,
                                type: selectedMedia.type || 'image/jpeg',
                                name: selectedMedia.name,
                                size: selectedMedia.size || 0
                            },
                            getPresignedUrl: getPresignedUrl
                        });
                        console.log('S3 Upload Result:------->', s3Result);

                        uploadKey = s3Result?.uploadKey;
                        if (!uploadKey) {
                            console.error("S3 Result does not contain key:", s3Result);
                            throw new Error('Failed to get upload key from S3');
                        }
                    }

                    // 2. Create Post
                    console.log('Post Type:', postType);

                    const result = await createPost({
                        uploadKey,
                        mediaUrl: mediaUrl || undefined,
                        postType,
                        caption: textRef.current,
                        contentType: getMediaContentType(),
                    }).unwrap();
                    dispatch(hideLoading());
                    console.log('Post Creation Result:', result);
                    if (postType === 'MEME') {
                        MetaEvents.logShareMeme(result?.data?.id || '');
                    }
                    showSuccess('Post created successfully');
                    navigateToFeedWithFilter();

                } catch (error: any) {
                    console.error('Post creation failed:--------->', error);
                    showError(error?.message || 'Failed to create post. Please try again.');
                    dispatch(hideLoading());
                }
                return;
            }

            const postData = {
                type: uploadType,
                content: textRef.current,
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
    };

    const addPollOption = () => {
        if (pollOptions.length < 4) {
            setPollOptions([...pollOptions, '']);
        }
    };

    const removePollOption = (index: number) => {
        if (pollOptions.length > 2) {
            const newOptions = pollOptions.filter((_, i) => i !== index);
            setPollOptions(newOptions);
        }
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <View style={styles.headerLeft}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <BackArrow fill={themeColor.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{getTitle()}</Text>
            </View>
            <TouchableOpacity style={styles.postButton} onPress={handlePost} disabled={isLoading}>
                {/* <Text style={styles.postButtonText}>{isLoading ? 'Posting...' : 'Post'}</Text> */}
                <Text style={styles.postButtonText}>{'Post'}</Text>

            </TouchableOpacity>
        </View>
    );

    const renderUserRow = () => {
        // Derive any existing #tag from the text (live chat only)
        const liveTagMatch = isLiveChat ? text.match(/#\S+/) : null;
        const selectedLiveTag = liveTagMatch ? liveTagMatch[0] : null;

        const removeSelectedTag = () => {
            const newText = textRef.current.replace(/#\S+/g, '').replace(/\s{2,}/g, ' ').trim();
            setText(newText);
            textRef.current = newText;
            enrichedInputRef.current?.setValue(newText);
            textInputRef.current?.setNativeProps({ text: newText });
        };

        return (
            <View style={styles.userRow}>
                <View style={styles.userInfo}>
                    <Image source={user?.profilePhoto ? { uri: user?.profilePhoto } : IMAGES.normalUser} style={styles.avatar} />
                    <Text style={styles.userName}>{user?.username || user?.fullName}</Text>
                </View>
                <TouchableOpacity
                    style={styles.tagButton}
                    onPress={() => {
                        if (isLiveChat) {
                            handleOpenTags();
                        } else {
                            mentionSheetRef.current?.expand();
                        }
                    }}
                >
                    <TagIcon fill={selectedLiveTag ? themeColor.secondery : themeColor.text} />
                    {selectedLiveTag ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={[styles.tagButtonText, { color: themeColor.text }]}>
                                {selectedLiveTag}
                            </Text>
                            <TouchableOpacity
                                onPress={removeSelectedTag}
                                hitSlop={{ top: vs(8), bottom: vs(8), left: s(8), right: s(8) }}
                                style={{ position: 'absolute', right: -15, top: -15 }}
                            >
                                <Text style={{ color: themeColor.text, fontSize: ms(16), fontWeight: '600' }}>×</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <Text style={styles.tagButtonText}>{isLiveChat ? 'Add Tags' : 'Mention'}</Text>
                    )}
                </TouchableOpacity>
            </View>
        );
    };

    const renderMediaPreview = () => {
        if (!selectedMedia && !mediaUrl) {
            return (
                <></>
            );
        }

        const isVideo = selectedMedia?.type?.includes('video');
        const displayUri = mediaUrl || selectedMedia?.uri;

        return (
            <View style={styles.mediaPreviewWrapper}>
                <TouchableOpacity
                    style={styles.removeMediaButton}
                    onPress={() => {
                        clearMedia();
                        setMediaUrl(null);
                        setMediaUrlContentType(null);
                    }}
                >
                    <CloseIcon color="white" />
                </TouchableOpacity>

                {isVideo ? (
                    <Video
                        source={{ uri: displayUri }}
                        style={styles.mediaContent}
                        resizeMode="contain"
                        controls={true}
                        paused={false}
                    />
                ) : (
                    <FastImage
                        source={{ uri: displayUri, priority: FastImage.priority.high }}
                        style={styles.mediaContent}
                        resizeMode={FastImage.resizeMode.contain}
                    />
                )}
            </View>
        );
    };

    const renderRichText = (inputText: string) => {
        if (!inputText) return null;
        const parts = inputText.split(/(\s+)/);
        let firstTagFound = false;

        return (
            <Text style={{ color: themeColor.text }}>
                {parts.map((part, index: number) => {
                    const trimmedPart = part.trim();
                    // Style first tag
                    if (!firstTagFound && trimmedPart.startsWith('#') && trimmedPart.length > 1) {
                        firstTagFound = true;
                        return (
                            <Text key={index} style={{ color: themeColor.secondery }}>
                                {part}
                            </Text>
                        );
                    }
                    // Style mentions
                    if (trimmedPart.startsWith('@') && trimmedPart.length > 1) {
                        return (
                            <Text key={index} style={{ color: themeColor.secondery }}>
                                {part}
                            </Text>
                        );
                    }
                    return part;
                })}
            </Text>
        );
    };

    const renderPostContent = () => (
        <View style={styles.contentContainer}>
            {/* <Text style={styles.sectionLabel}>Caption</Text> */}
            <View style={styles.inputWrapper}>
                <EnrichedTextInput
                    ref={enrichedInputRef}
                    style={styles.textInput}
                    placeholder="Write something..."
                    placeholderTextColor={themeColor.gray}
                    onChangeText={(e) => handleTextChange(e.nativeEvent.value)}
                    onPasteImages={handlePasteImages}
                />
                <Text style={styles.charCounter}>
                    {text.length.toString().padStart(3, '0')}/280
                </Text>
            </View>
            {renderMediaPreview()}
        </View>
    );

    const renderPollContent = () => (
        <View style={styles.contentContainer}>
            {/* <Text style={styles.sectionLabel}>Caption</Text> */}
            <View style={styles.inputWrapper}>
                <TextInput
                    ref={textInputRef}
                    style={styles.textInput}
                    placeholder="Ask something to the fans..."
                    placeholderTextColor={themeColor.gray}
                    multiline
                    maxLength={280}
                    onChangeText={handleTextChange}
                />
                <Text style={styles.charCounter}>
                    {text.length.toString().padStart(3, '0')}/280
                </Text>
            </View>

            <Text style={styles.sectionLabel}>Options</Text>

            {pollOptions.map((option, index) => (
                <View key={index} style={styles.pollOptionRow}>
                    <TextInput
                        style={[styles.pollInput, index >= 2 && styles.pollInputWithRemove]}
                        placeholder={`Type option ${index + 1}`}
                        placeholderTextColor={themeColor.gray}
                        value={option}
                        onChangeText={(val) => {
                            const newOptions = [...pollOptions];
                            newOptions[index] = val;
                            setPollOptions(newOptions);
                        }}
                    />
                    {index >= 2 && (
                        <TouchableOpacity
                            style={styles.removeOptionButton}
                            onPress={() => removePollOption(index)}
                        >
                            <CloseIcon color={themeColor.text} />
                        </TouchableOpacity>
                    )}
                </View>
            ))}

            {pollOptions.length < 4 && (
                <TouchableOpacity
                    style={styles.addOptionButton}
                    onPress={addPollOption}
                >
                    <Text style={styles.addOptionText}>+ Add</Text>
                </TouchableOpacity>
            )}

            <Text style={[styles.sectionLabel, { marginTop: vs(24) }]}>Duration :</Text>
            <TouchableOpacity
                style={[styles.durationSelector, customDurationDate && { width: 'auto', minWidth: 120 }]}
                onPress={() => durationSheetRef.current?.expand()}
            >
                <Text style={styles.durationText} numberOfLines={1}>{pollDuration}</Text>
                <ChevronDown color={themeColor.text} />
            </TouchableOpacity>
        </View>
    );

    const renderTriviaContent = () => (
        <View style={styles.contentContainer}>
            {/* <Text style={styles.sectionLabel}>Caption</Text> */}
            <View style={styles.inputWrapper}>
                <TextInput
                    ref={textInputRef}
                    style={styles.textInput}
                    placeholder="Ask something to the fans..."
                    placeholderTextColor={themeColor.gray}
                    multiline
                    maxLength={280}
                    onChangeText={handleTextChange}
                />
                <Text style={styles.charCounter}>
                    {text.length.toString().padStart(3, '0')}/280
                </Text>
            </View>

            <Text style={styles.sectionLabel}>Options</Text>

            {pollOptions.map((option, index) => (
                <View key={index} style={styles.pollOptionRow}>
                    <TextInput
                        style={[styles.pollInput, index >= 2 && styles.pollInputWithRemove]}
                        placeholder={`Type option ${index + 1}`}
                        placeholderTextColor={themeColor.gray}
                        value={option}
                        onChangeText={(val) => {
                            const newOptions = [...pollOptions];
                            newOptions[index] = val;
                            setPollOptions(newOptions);
                        }}
                    />
                    {index >= 2 && (
                        <TouchableOpacity
                            style={styles.removeOptionButton}
                            onPress={() => removePollOption(index)}
                        >
                            <CloseIcon color={themeColor.text} />
                        </TouchableOpacity>
                    )}
                </View>
            ))}

            {pollOptions.length < 4 && (
                <TouchableOpacity
                    style={styles.addOptionButton}
                    onPress={addPollOption}
                >
                    <Text style={styles.addOptionText}>+ Add</Text>
                </TouchableOpacity>
            )}

            <Text style={[styles.sectionLabel, { marginTop: vs(24) }]}>Correct answer :</Text>

            <View style={styles.correctAnswerOptions}>
                {pollOptions.map((option, index) => (
                    option.trim() && (
                        <TouchableOpacity
                            key={index}
                            style={[
                                styles.correctAnswerOption,
                                correctAnswer === index + 1 && styles.selectedCorrectAnswer
                            ]}
                            onPress={() => setCorrectAnswer(index + 1)}
                        >
                            <Text style={[
                                styles.correctAnswerText,
                                correctAnswer === index + 1 && styles.selectedCorrectAnswerText
                            ]}>
                                Option {index + 1}
                            </Text>
                        </TouchableOpacity>
                    )
                ))}
            </View>

            <Text style={[styles.sectionLabel, { marginTop: vs(24) }]}>Duration :</Text>
            <TouchableOpacity
                style={[styles.durationSelector, customDurationDate && { width: 'auto', minWidth: 120 }]}
                onPress={() => durationSheetRef.current?.expand()}
            >
                <Text style={styles.durationText} numberOfLines={1}>{pollDuration}</Text>
                <ChevronDown color={themeColor.text} />
            </TouchableOpacity>
        </View>
    );

    const renderStatsContent = () => (
        <View style={styles.contentContainer}>
            {/* <Text style={styles.sectionLabel}>Stat Value :</Text>
            <TextInput
                style={styles.statsValueInput}
                placeholder="Stat Value"
                placeholderTextColor={themeColor.gray}
                value={statValue}
                onChangeText={setStatValue}
                keyboardType="decimal-pad"
            /> */}
            <Text style={styles.sectionLabel}>Description :</Text>
            <View style={styles.inputWrapper}>
                <TextInput
                    ref={textInputRef}
                    style={styles.textInput}
                    placeholder="Run-chase average this season"
                    placeholderTextColor={themeColor.gray}
                    multiline
                    maxLength={280}
                    onChangeText={handleTextChange}
                />
                <Text style={styles.charCounter}>
                    {text.length.toString().padStart(3, '0')}/280
                </Text>
            </View>
            {renderMediaPreview()}
        </View>
    );

    const renderBottomToolbar = () => (
        <View style={styles.bottomToolbar}>
            <View style={styles.mediaButtons}>
                {/* Pick Image */}
                <TouchableOpacity
                    style={styles.mediaButton}
                    onPress={() => pickFromGallery('photo', true)}
                >
                    <GalleryIcon width={24} height={24} fill={themeColor.text} />
                </TouchableOpacity>

                {/* Pick Video */}
                <TouchableOpacity
                    style={styles.mediaButton}
                    onPress={() => pickFromGallery('video')}
                >
                    <VideoIcon width={24} height={24} fill={themeColor.text} />
                </TouchableOpacity>

                {/* Take Photo or Video */}
                <TouchableOpacity
                    style={styles.mediaButton}
                    onPress={() => {
                        Alert.alert(
                            'Capture Media',
                            'Select capture type',
                            [
                                { text: 'Cancel', style: 'cancel' },
                                { text: 'Take Photo', onPress: () => takePhoto('photo', true) },
                                { text: 'Record Video', onPress: () => takePhoto('video') },
                            ]
                        );
                    }}
                >
                    <CameraIcon width={24} height={24} fill={themeColor.text} />
                </TouchableOpacity>

                {/* Pick GIF (treated as photo/any for now) */}
                {/* <TouchableOpacity
                    style={styles.mediaButton}
                    onPress={() => pickFromGallery('gif')}
                >
                    <GifIcon width={24} height={24} fill={themeColor.text} />
                </TouchableOpacity> */}
            </View>
        </View>
    );

    const snapPoints = useMemo(() => ['60%', '90%'], []);

    const renderTagSheet = () => (
        <CustomBottomSheet
            ref={tagsSheetRef}
            snapPoints={snapPoints}
            title="Tags"
            onChange={(index) => {
                if (index >= 0) {
                    setTimeout(() => tagsInputRef.current?.focus(), 100);
                }
            }}
        >
            <BottomSheetScrollView
                contentContainerStyle={{ paddingHorizontal: s(20), paddingBottom: vs(40) }}
                keyboardShouldPersistTaps="handled"
            >
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: themeColor.primary,
                    borderRadius: s(12),
                    paddingHorizontal: s(12),
                    marginBottom: vs(20),
                    height: vs(50),
                    borderWidth: 1,
                    borderColor: themeColor.borderColor
                }}>
                    <SearchIcon color={themeColor.text} size={20} />
                    <TextInput
                        ref={tagsInputRef}
                        style={{
                            flex: 1,
                            marginLeft: 10,
                            color: themeColor.text,
                            fontSize: ms(16),
                            height: '100%'
                        }}
                        placeholder="Search"
                        placeholderTextColor={themeColor.gray}
                        value={tagSearch}
                        onChangeText={setTagSearch}
                    />
                </View>

                <View style={{
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: 10,
                }}>
                    {(filteredTags as any[]).map((tagObj: any, index: number) => {
                        const tagName = tagObj?.name || tagObj;
                        const displayTagName = tagName.startsWith('#') ? tagName : `#${tagName}`;
                        return (
                            <TouchableOpacity
                                key={index}
                                style={{
                                    backgroundColor: themeColor.primary + '80',
                                    paddingHorizontal: s(16),
                                    paddingVertical: vs(8),
                                    borderRadius: s(100),
                                    marginBottom: vs(4),
                                }}
                                onPress={() => handleTagSelect(tagName)}
                            >
                                <Text style={{
                                    fontSize: ms(14),
                                    fontWeight: '500',
                                    color: themeColor.text
                                }}>{displayTagName}</Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {filteredTags.length === 0 && (
                    <Text style={{
                        textAlign: 'center',
                        marginTop: vs(20),
                        color: themeColor.gray,
                        fontSize: ms(16)
                    }}>No tags found</Text>
                )}
            </BottomSheetScrollView>
        </CustomBottomSheet>
    );

    const renderDurationSheet = () => (
        <CustomBottomSheet
            ref={durationSheetRef}
            snapPoints={['80%']}
            title={`${uploadType.endsWith('s') ? uploadType.slice(0, -1) : uploadType} Duration`}
        >
            <BottomSheetScrollView
                contentContainerStyle={{ paddingHorizontal: s(20), paddingBottom: vs(40) }}
            >
                {DURATION_OPTIONS.map((opt, index) => (
                    <TouchableOpacity
                        key={index}
                        style={{
                            paddingVertical: vs(16),
                            borderBottomWidth: index === DURATION_OPTIONS.length - 1 ? 0 : 1,
                            borderBottomColor: themeColor.borderColor,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}
                        onPress={() => {
                            if (opt.label === 'Custom') {
                                setShowDatePicker(true);
                                if (Platform.OS === 'ios') {
                                    setTimeout(() => iosDatePickerSheetRef.current?.expand(), 100);
                                }
                            } else {
                                setPollDuration(opt.label);
                                setCustomDurationDate(null);
                                durationSheetRef.current?.close();
                            }
                        }}
                    >
                        <Text style={{
                            fontSize: ms(16),
                            fontWeight: (opt.label === pollDuration || (opt.label === 'Custom' && !!customDurationDate)) ? '700' : '400',
                            color: themeColor.text
                        }}>{opt.label === 'Custom' && customDurationDate ? `Custom: ${moment(customDurationDate).format('MMM D, h:mm a')}` : opt.label}</Text>
                        {(opt.label === pollDuration || (opt.label === 'Custom' && !!customDurationDate)) && (
                            <View style={{ width: s(8), height: vs(8), borderRadius: s(4), backgroundColor: themeColor.secondery }} />
                        )}
                    </TouchableOpacity>
                ))}
            </BottomSheetScrollView>
        </CustomBottomSheet>
    );

    const renderMentionSheet = () => (
        <CustomBottomSheet
            ref={mentionSheetRef}
            snapPoints={snapPoints}
            title="Mentions"
            onChange={(index) => {
                if (index >= 0) {
                    setTimeout(() => mentionInputRef.current?.focus(), 100);
                }
            }}
        >
            <BottomSheetScrollView
                contentContainerStyle={{ paddingHorizontal: s(20), paddingBottom: vs(40) }}
                keyboardShouldPersistTaps="handled"
            >
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: themeColor.primary,
                    borderRadius: s(12),
                    paddingHorizontal: s(12),
                    marginBottom: vs(20),
                    height: vs(50),
                    borderWidth: 1,
                    borderColor: themeColor.borderColor
                }}>
                    <SearchIcon color={themeColor.text} size={20} />
                    <TextInput
                        ref={mentionInputRef}
                        style={{
                            flex: 1,
                            marginLeft: 10,
                            color: themeColor.text,
                            fontSize: ms(16),
                            height: '100%'
                        }}
                        placeholder="Search Player or Team"
                        placeholderTextColor={themeColor.gray}
                        value={mentionSearch}
                        onChangeText={setMentionSearch}
                    />
                </View>

                {(filteredMentions as any[]).map((item: any, index: number) => (
                    <TouchableOpacity
                        key={item.id}
                        style={{
                            paddingVertical: vs(12),
                            borderBottomWidth: index === filteredMentions.length - 1 ? 0 : 1,
                            borderBottomColor: themeColor.borderColor,
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 12
                        }}
                        onPress={() => handleMentionSelect(item.mentionHandle)}
                    >
                        <Image
                            source={{ uri: item.imageUrl || item.logoUrl }}
                            style={{ width: s(40), height: vs(40), borderRadius: s(20), backgroundColor: themeColor.primaryLight }}
                        />
                        <View style={{ flex: 1 }}>
                            <Text style={{
                                fontSize: ms(16),
                                fontWeight: '600',
                                color: themeColor.text
                            }}>{item.displayName}</Text>
                            <Text style={{
                                fontSize: ms(12),
                                color: themeColor.gray,
                                marginTop: vs(2)
                            }}>{item.displayType} • {item.currentTeamName || item.code || ''}</Text>
                        </View>
                        <Text style={{ color: themeColor.gray, fontSize: ms(12) }}>@{item.mentionHandle}</Text>
                    </TouchableOpacity>
                ))}

                {filteredMentions.length === 0 && (
                    <Text style={{
                        textAlign: 'center',
                        marginTop: vs(20),
                        color: themeColor.gray,
                        fontSize: ms(16)
                    }}>No results found</Text>
                )}
            </BottomSheetScrollView>
        </CustomBottomSheet>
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
                {isPoll ? renderPollContent() : isTrivia ? renderTriviaContent() : isStats ? renderStatsContent() : renderPostContent()}
            </ScrollView>

            {!isPoll && !isTrivia && renderBottomToolbar()}

            {renderTagSheet()}
            {renderMentionSheet()}
            {renderDurationSheet()}

            {showDatePicker && Platform.OS === 'ios' && (
                <CustomBottomSheet
                    ref={iosDatePickerSheetRef}
                    snapPoints={['60%']}
                    title="Select Date & Time"
                    onClose={() => setShowDatePicker(false)}
                >
                    <View style={{ flex: 1, padding: s(20) }}>
                        <DateTimePicker
                            value={customDurationDate || new Date(Date.now() + 3600000)}
                            mode="datetime"
                            display="spinner"
                            onChange={onDateChange}
                            minimumDate={new Date()}
                            maximumDate={new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)}
                            themeVariant={isDarkTheme ? 'dark' : 'light'}
                        />
                        <TouchableOpacity
                            style={[styles.postButton, { marginTop: vs(20), alignSelf: 'center', width: '100%', alignItems: 'center' }]}
                            onPress={handleIOSDone}
                        >
                            <Text style={styles.postButtonText}>Done</Text>
                        </TouchableOpacity>
                    </View>
                </CustomBottomSheet>
            )}

            {showDatePicker && Platform.OS === 'android' && (
                <DateTimePicker
                    value={customDurationDate || new Date(Date.now() + 3600000)}
                    mode="date"
                    display="default"
                    onChange={onDateChange}
                    minimumDate={new Date()}
                    maximumDate={new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)}
                />
            )}

            {showTimePicker && Platform.OS === 'android' && (
                <DateTimePicker
                    value={customDurationDate || new Date(Date.now() + 3600000)}
                    mode="time"
                    display="default"
                    onChange={onTimeChange}
                />
            )}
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
            padding: s(16),
        },
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: s(16),
            paddingVertical: vs(12),
        },
        headerLeft: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 16,
        },
        backButton: {
            padding: s(4),
        },
        headerTitle: {
            fontSize: ms(20),
            fontWeight: '600',
            color: themeColor.text,
        },
        postButton: {
            backgroundColor: '#C51A1A',
            paddingHorizontal: s(20),
            paddingVertical: vs(8),
            borderRadius: s(20),
        },
        postButtonText: {
            color: 'white',
            fontWeight: '600',
            fontSize: ms(16),
        },
        userRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: vs(20),
        },
        userInfo: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
        },
        avatar: {
            width: s(40),
            height: vs(40),
            borderRadius: s(20),
        },
        userName: {
            fontSize: ms(16),
            fontWeight: '600',
            color: themeColor.text,
        },
        tagButton: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: themeColor.primaryLight,
            paddingHorizontal: s(12),
            paddingVertical: vs(6),
            borderRadius: s(16),
            gap: 6,
        },
        tagButtonText: {
            color: themeColor.text,
            fontSize: ms(12),
            fontWeight: '500',
        },
        contentContainer: {
            flexGrow: 1,
            gap: 16,
            paddingBottom: vs(20),
        },
        textInput: {
            fontSize: ms(16),
            color: themeColor.text,
            minHeight: 40,
            textAlignVertical: 'top',
        },
        inputWrapper: {
            backgroundColor: themeColor.primaryLight,
            borderRadius: s(24),
            padding: s(16),
            minHeight: 90,
            justifyContent: 'space-between',
        },
        charCounter: {
            alignSelf: 'flex-end',
            color: themeColor.gray,
            fontSize: ms(12),
            marginTop: vs(8),
        },
        previewContainer: {
            backgroundColor: themeColor.primaryLight,
            height: height - height * 0.5,
            borderRadius: s(16),
            justifyContent: 'center',
            alignItems: 'center',
            marginTop: vs(10),
        },
        mediaPreviewWrapper: {
            height: height - height * 0.5,
            borderRadius: s(16),
            overflow: 'hidden',
            backgroundColor: 'black',
            marginTop: vs(10),
            position: 'relative',
        },
        mediaContent: {
            width: '100%',
            height: '100%',
        },
        previewText: {
            color: themeColor.lightBlack,
            fontSize: ms(16),
        },
        removeMediaButton: {
            position: 'absolute',
            top: vs(10),
            right: s(10),
            zIndex: 10,
            backgroundColor: 'rgba(0,0,0,0.6)',
            borderRadius: s(20),
            padding: s(4),
        },
        sectionLabel: {
            fontSize: ms(16),
            color: themeColor.text,
            marginTop: vs(8),
        },
        pollOptionRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
        },
        pollInput: {
            backgroundColor: themeColor.primaryLight,
            padding: s(16),
            borderRadius: s(16),
            color: themeColor.text,
            fontSize: ms(16),
            flex: 1,
        },
        statsValueInput: {
            backgroundColor: themeColor.primaryLight,
            padding: s(16),
            borderRadius: s(16),
            color: themeColor.text,
            fontSize: ms(16),
        },
        pollInputWithRemove: {
            flex: 1,
        },
        removeOptionButton: {
            backgroundColor: themeColor.primaryLight,
            padding: s(12),
            borderRadius: s(12),
            justifyContent: 'center',
            alignItems: 'center',
        },
        addOptionButton: {
            alignSelf: 'flex-end',
            paddingVertical: vs(8),
            paddingHorizontal: s(16),
        },
        addOptionText: {
            color: themeColor.text,
            fontSize: ms(16),
            fontWeight: '500',
        },
        durationSelector: {
            backgroundColor: themeColor.primaryLight,
            padding: s(12),
            borderRadius: s(12),
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: s(120),
        },
        durationText: {
            color: themeColor.text,
            fontSize: ms(14),
        },
        bottomToolbar: {
            padding: s(16),
            backgroundColor: themeColor.textReverse,
            margin: s(16),
            borderRadius: s(16),
            width: '70%',
            alignSelf: 'center',
            shadowColor: '#000',
            shadowOffset: {
                width: s(0),
                height: vs(4),
            },
            shadowOpacity: 0.3,
            shadowRadius: 12,
            elevation: 5,
        },
        mediaButtons: {
            flexDirection: 'row',
            justifyContent: 'space-between',
        },
        mediaButton: {
            padding: s(4),
        },
        correctAnswerOptions: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 8,
            marginTop: vs(12),
        },
        correctAnswerOption: {
            backgroundColor: themeColor.primaryLight,
            paddingHorizontal: s(16),
            paddingVertical: vs(10),
            borderRadius: s(12),
            borderWidth: 2,
            borderColor: 'transparent',
        },
        selectedCorrectAnswer: {
            borderColor: themeColor.secondery,
            backgroundColor: themeColor.secondery + '20',
        },
        correctAnswerText: {
            color: themeColor.text,
            fontSize: ms(14),
        },
        selectedCorrectAnswerText: {
            fontWeight: '600',
        },
    });
