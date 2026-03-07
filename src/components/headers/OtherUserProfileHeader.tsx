import {
    Dimensions,
    Image,
    ImageBackground,
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
} from 'react-native';
import React, { useMemo, useState } from 'react';
import { Modal } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { FollowIcon } from '@/assets/svg/MainSvg';
import { fontFamily } from '@/utils/fontIcon.utils';
import CustomButton from '../buttons/CustomButton';
import { IMAGES } from '@/assets';
import { navigate, navigateBack } from '@/utils/navigation.utils';
import { HeaderNavBackIcon } from '@/assets/svg/MainSvg';
import ImageViewing from 'react-native-image-viewing';
import FastImage from '@d11/react-native-fast-image';

const { width } = Dimensions.get('window');

interface OtherUserProfileHeaderProps {
    userData?: any;
    currentUserId?: string;
    onFollowPress?: () => void;
    followLoading?: boolean;
    onStatsPress?: (type: 'Followers' | 'Following' | 'Posts') => void;
    onChatPress?: () => void;
    onBackPress?: () => void;
    onUnblockPress?: () => void;
}

const OtherUserProfileHeader = ({ userData, currentUserId, onFollowPress, followLoading, onStatsPress, onChatPress, onBackPress, onUnblockPress }: OtherUserProfileHeaderProps) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const [imageViewerVisible, setImageViewerVisible] = useState(false);
    const [imageViewerIndex, setImageViewerIndex] = useState(0);
    const [isBioExpanded, setIsBioExpanded] = useState(false);
    const [isBlockModalVisible, setIsBlockModalVisible] = useState(false);

    const isSelf = userData?.id === currentUserId;

    console.log("userData----->", userData);


    const followButtonTitle = useMemo(() => {
        if (userData?.followStatus === 'pending') return 'Pending';
        if (userData?.isFollowing) return 'Following';
        if (userData?.isFollowedBy) return 'Follow back';
        return 'Follow';
    }, [userData]);

    const stats = [
        { label: 'Followers', value: userData?.followersCount || 0 },
        { label: 'Following', value: userData?.followingCount || 0 },
        { label: 'Posts', value: userData?.totalPosts || 0 },
    ];

    const images = [
        { uri: userData?.profilePhoto || '' },
        { uri: userData?.coverPhoto || '' },
    ].filter(img => img.uri);

    const handleProfileImagePress = () => {
        if (userData?.profilePhoto) {
            setImageViewerIndex(0);
            setImageViewerVisible(true);
        }
    };

    const handleCoverImagePress = () => {
        if (userData?.coverPhoto) {
            const coverIndex = userData?.profilePhoto ? 1 : 0;
            setImageViewerIndex(coverIndex);
            setImageViewerVisible(true);
        }
    };

    return (
        <View style={styles.container}>
            <TouchableOpacity onPress={handleCoverImagePress} activeOpacity={0.9}>
                <ImageBackground
                    source={userData?.coverPhoto ? { uri: userData.coverPhoto } : ''}
                    style={styles.bannerImage}
                    resizeMode="cover"
                >
                    <View style={styles.headerOverlay}>
                        <TouchableOpacity onPress={onBackPress ? onBackPress : () => navigateBack()} style={[styles.headerIconCircle, { height: 35, width: 35, backgroundColor: 'transparent', borderWidth: 2, borderColor: themeColor.white }]}>
                            <HeaderNavBackIcon fill={themeColor.white} width={18} height={18} />
                        </TouchableOpacity>
                    </View>
                </ImageBackground>
            </TouchableOpacity>

            <View style={userData?.overallBadgeImageUrl ? styles.badgeWrapper : styles.logoContainer}>
                <TouchableOpacity onPress={handleProfileImagePress} activeOpacity={0.9} style={userData?.overallBadgeImageUrl ? styles.badgeContainer : styles.logoWrapper}>
                    {userData?.overallBadgeImageUrl ? (
                        <>
                            <FastImage
                                source={{ uri: userData.overallBadgeImageUrl, priority: FastImage.priority.high }}
                                style={styles.badgeFrame}
                            />
                            <FastImage
                                source={userData?.profilePhoto ? { uri: userData.profilePhoto, priority: FastImage.priority.high } : IMAGES.normalUser}
                                style={styles.logoInsideBadge}
                                resizeMode="cover"
                            />
                        </>
                    ) : (
                        <Image
                            source={userData?.profilePhoto ? { uri: userData.profilePhoto } : IMAGES.normalUser}
                            style={styles.logo}
                            resizeMode="cover"
                        />
                    )}
                </TouchableOpacity>
            </View>

            <View style={styles.contentContainer}>
                <View style={styles.nameRow}>
                    {(userData as any)?.overallBadgeImageUrl && (
                        <FastImage
                            source={{ uri: (userData as any).overallBadgeImageUrl, priority: FastImage.priority.high }}
                            style={styles.nameBadge}
                        />
                    )}
                    <Text style={styles.userName}>{userData?.fullName || userData?.username}</Text>
                </View>

                {userData?.bio && (
                    <View style={styles.bioContainer}>
                        <Text
                            style={styles.bioText}
                            numberOfLines={isBioExpanded ? undefined : 3}
                        >
                            {(userData as any)?.bio || ''}
                        </Text>
                        {((userData as any)?.bio || '').length > 100 && (
                            <TouchableOpacity
                                onPress={() => setIsBioExpanded(prev => !prev)}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.seeMoreText}>
                                    {isBioExpanded ? 'See less' : 'See more'}
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}
                <View style={styles.statsRow}>
                    {stats.map((stat, index) => (
                        <TouchableOpacity
                            key={index}
                            style={styles.statItem}
                            onPress={() => onStatsPress?.(stat.label as any)}
                        >
                            <Text style={styles.statValue}>{stat.value}</Text>
                            <Text style={styles.statLabel}>{stat.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {!isSelf && (
                    <View style={styles.buttonRow}>
                        <CustomButton
                            title={followButtonTitle}
                            onPress={() => onFollowPress?.()}
                            loading={followLoading}
                            mainStyle={styles.followButton}
                            textStyle={styles.followButtonText}
                            icon={!userData?.isFollowing && userData?.followStatus !== 'pending' && <FollowIcon width={16} height={16} fill={themeColor.white} />}
                        />
                        {userData?.id !== undefined && ( // Show message button if it's not the current user and profile is public or followed
                            <CustomButton
                                title="Chat"
                                onPress={() => {
                                    if (userData?.isBlocked) {
                                        setIsBlockModalVisible(true);
                                    } else {
                                        onChatPress?.();
                                    }
                                }}
                                mainStyle={styles.messageButton}
                                textStyle={styles.messageButtonText}
                            />
                        )}
                    </View>
                )}
            </View>

            {/* Block Alert Modal */}
            <Modal
                visible={isBlockModalVisible}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setIsBlockModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Unlock this user to chat</Text>
                        <View style={styles.modalButtonRow}>
                            <TouchableOpacity
                                style={[styles.modalButton, { backgroundColor: themeColor.primaryLight }]}
                                onPress={() => setIsBlockModalVisible(false)}
                            >
                                <Text style={[styles.modalButtonText, { color: themeColor.text }]}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalButton, { backgroundColor: themeColor.secondery }]}
                                onPress={() => {
                                    setIsBlockModalVisible(false);
                                    onUnblockPress?.();
                                }}
                            >
                                <Text style={[styles.modalButtonText, { color: themeColor.white }]}>Unblock</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Image Viewer */}
            <ImageViewing
                images={images}
                imageIndex={imageViewerIndex}
                visible={imageViewerVisible}
                onRequestClose={() => setImageViewerVisible(false)}
            />
        </View>
    );
};

export default OtherUserProfileHeader;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            backgroundColor: themeColor.primary,
            paddingBottom: 20,
        },
        bannerImage: {
            width: width,
            height: 120,
            backgroundColor: themeColor.primary,
        },
        headerOverlay: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: 15,
            paddingTop: 15,
        },
        headerIconCircle: {
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'center',
            alignItems: 'center',
            position: 'relative',
        },
        logoContainer: {
            alignItems: 'center',
            marginTop: -50,
        },
        badgeWrapper: {
            alignItems: 'center',
            marginTop: -60,
        },
        badgeContainer: {
            width: 130,
            height: 130,
            justifyContent: 'center',
            alignItems: 'center',
        },
        badgeFrame: {
            width: 130,
            height: 130,
            position: 'absolute',
        },
        logoInsideBadge: {
            width: 90,
            height: 90,
            borderRadius: 45,
        },
        logoWrapper: {
            width: 90,
            height: 90,
            borderRadius: 45,
            borderWidth: 4,
            borderColor: themeColor.primary,
            backgroundColor: themeColor.primaryLight,
            overflow: 'hidden',
        },
        logo: {
            width: '100%',
            height: '100%',
        },
        contentContainer: {
            alignItems: 'center',
            paddingHorizontal: 20,
            marginTop: 10,
        },
        nameRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            marginBottom: 15,
        },
        nameBadge: {
            width: 45,
            height: 45,
        },
        userName: {
            fontSize: 20,
            color: themeColor.text,
            fontFamily: fontFamily.semifont,
            marginBottom: 0,
        },
        statsRow: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: themeColor.primaryLight,
            borderRadius: 14,
            paddingVertical: 12,
            paddingHorizontal: 20,
            width: '100%',
            marginBottom: 15,
        },
        statItem: {
            alignItems: 'center',
            flex: 1,
        },
        bioContainer: {
            paddingHorizontal: 20,
            paddingBottom: 10
        },
        bioText: {
            color: themeColor.text,
            fontSize: 14,
            lineHeight: 20,
            opacity: 0.7,
            fontFamily: fontFamily.normalfont,
        },
        seeMoreText: {
            marginTop: 4,
            color: themeColor.secondery,
            fontSize: 13,
            fontFamily: fontFamily.mediumfont,
        },
        statValue: {
            fontSize: 18,
            fontFamily: fontFamily.mediumfont,
            color: themeColor.text,
        },
        statLabel: {
            fontSize: 14,
            color: themeColor.text,
            fontFamily: fontFamily.normalfont,
        },
        buttonRow: {
            flexDirection: 'row',
            width: '100%',
            gap: 10,
        },
        followButton: {
            flex: 1,
            height: 44,
            borderRadius: 10,
            marginTop: 0,
            backgroundColor: themeColor.secondery,
        },
        followButtonText: {
            color: themeColor.white,
            fontFamily: fontFamily.mediumfont,
            fontSize: 16,
        },
        messageButton: {
            flex: 1,
            height: 44,
            borderRadius: 10,
            marginTop: 0,
            backgroundColor: '#9E1D1D', // Based on the image
        },
        messageButtonText: {
            color: themeColor.white,
            fontFamily: fontFamily.mediumfont,
            fontSize: 16,
        },
        modalOverlay: {
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        modalContent: {
            width: '80%',
            backgroundColor: themeColor.primary,
            borderRadius: 16,
            padding: 20,
            alignItems: 'center',
            borderWidth: 1,
            borderColor: themeColor.text + '20',
        },
        modalTitle: {
            fontSize: 18,
            fontFamily: fontFamily.semifont,
            color: themeColor.text,
            textAlign: 'center',
            marginBottom: 20,
        },
        modalButtonRow: {
            flexDirection: 'row',
            gap: 12,
            width: '100%',
        },
        modalButton: {
            flex: 1,
            height: 48,
            borderRadius: 12,
            justifyContent: 'center',
            alignItems: 'center',
        },
        modalButtonText: {
            fontSize: 16,
            fontFamily: fontFamily.mediumfont,
        },
    });
