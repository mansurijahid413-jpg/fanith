import {
    Dimensions,
    Image,
    ImageBackground,
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
} from 'react-native';
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { FollowIcon } from '@/assets/svg/MainSvg';
import { fontFamily } from '@/utils/fontIcon.utils';
import CustomButton from '../buttons/CustomButton';
import { IMAGES } from '@/assets';
import { navigate } from '@/utils/navigation.utils';

const { width } = Dimensions.get('window');

interface OtherUserProfileHeaderProps {
    userData?: any;
    currentUserId?: string;
    onFollowPress?: () => void;
    followLoading?: boolean;
    onStatsPress?: (type: 'Fans' | 'Following' | 'Posts') => void;
}

const OtherUserProfileHeader = ({ userData, currentUserId, onFollowPress, followLoading, onStatsPress }: OtherUserProfileHeaderProps) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    const isSelf = userData?.id === currentUserId;

    const followButtonTitle = useMemo(() => {
        if (userData?.followStatus === 'pending') return 'Pending';
        if (userData?.isFollowing) return 'Following';
        if (userData?.isFollowedBy) return 'Follow back';
        return 'Follow';
    }, [userData]);

    const stats = [
        { label: 'Fans', value: userData?.followersCount || 0 },
        { label: 'Following', value: userData?.followingCount || 0 },
        { label: 'Posts', value: userData?.totalPosts || 0 },
    ];

    return (
        <View style={styles.container}>
            <ImageBackground
                source={userData?.coverPhoto ? { uri: userData.coverPhoto } : IMAGES.teamBackgroundImg}
                style={styles.bannerImage}
                resizeMode="cover"
            />

            <View style={styles.logoContainer}>
                <View style={styles.logoWrapper}>
                    <Image
                        source={userData?.profilePhoto ? { uri: userData.profilePhoto } : IMAGES.normalUser}
                        style={styles.logo}
                        resizeMode="cover"
                    />
                </View>
            </View>

            <View style={styles.contentContainer}>
                <Text style={styles.userName}>{userData?.fullName || userData?.username}</Text>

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
                                title="Message"
                                onPress={() => { navigate('OneToOneChatScreen', { user: userData }) }}
                                mainStyle={styles.messageButton}
                                textStyle={styles.messageButtonText}
                            />
                        )}
                    </View>
                )}
            </View>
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
            backgroundColor: themeColor.primaryLight,
        },
        logoContainer: {
            alignItems: 'center',
            marginTop: -50,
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
        userName: {
            fontSize: 20,
            color: themeColor.text,
            fontFamily: fontFamily.semifont,
            marginBottom: 15,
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
        statValue: {
            fontSize: 18,
            fontFamily: fontFamily.mediumfont,
            color: themeColor.text,
        },
        statLabel: {
            fontSize: 14,
            color: themeColor.lightText || themeColor.text,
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
    });
