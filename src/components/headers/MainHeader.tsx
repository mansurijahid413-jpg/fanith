import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native'
import React, { memo, useMemo } from 'react'
import { DefaultUserIcon, SearchIcon, BellIcon } from '../../assets/svg/MainSvg'
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';

interface MainHeaderProps {
    userName?: string | null;
    onSearchPress?: () => void;
    onNotificationPress?: () => void;
}

const MainHeader: React.FC<MainHeaderProps> = ({
    userName,
    onSearchPress,
    onNotificationPress
}) => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const { user } = useSelector((state: RootState) => state.AuthManager);
    const displayName = userName?.trim() || user?.username || 'Guest User';

    return (
        <View style={styles.container}>
            <View style={styles.leftSection}>
                <View style={styles.avatarContainer}>
                    {user?.profilePhoto ? (
                        <Image
                            source={{ uri: user?.profilePhoto }}
                            style={styles.avatar}
                            resizeMode="cover"
                        />
                    ) : (
                        <View style={styles.defaultAvatarWrapper}>
                            <DefaultUserIcon width={30} height={30} fill={themeColor.text} />
                        </View>
                    )}
                </View>

                <View style={styles.textContainer}>
                    <Text style={styles.greetingText} numberOfLines={1}>Hi, {displayName}</Text>
                    <Text style={styles.subText} numberOfLines={1}>Welcome to the app</Text>
                </View>
            </View>

            <View style={styles.rightSection}>
                <TouchableOpacity
                    style={styles.iconButton}
                    onPress={onSearchPress}
                    activeOpacity={0.7}
                >
                    <SearchIcon width={24} height={24} fill={themeColor.text} />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.iconButton}
                    onPress={onNotificationPress}
                    activeOpacity={0.7}
                >
                    <BellIcon width={24} height={24} fill={themeColor.text} />
                </TouchableOpacity>
            </View>
        </View>
    )
}

export default memo(MainHeader)

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 16,
            paddingVertical: 12,
            backgroundColor: 'transparent',
        },
        leftSection: {
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
        },
        avatarContainer: {
            marginRight: 12,
        },
        avatar: {
            width: 50,
            height: 50,
            borderRadius: 25,
            backgroundColor: themeColor.primaryLight,
        },
        defaultAvatarWrapper: {
            width: 50,
            height: 50,
            borderRadius: 25,
            backgroundColor: themeColor.primaryLight,
            alignItems: 'center',
            justifyContent: 'center',
        },
        textContainer: {
            flex: 1,
        },
        greetingText: {
            fontSize: 24,
            color: themeColor.text,
            fontFamily: fontFamily.boldfont,
            marginBottom: 2,
            lineHeight: 32
        },
        subText: {
            fontSize: 14,
            fontFamily: fontFamily.normalfont,
            color: themeColor.text,
        },
        rightSection: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 16,
        },
        iconButton: {
            width: 40,
            height: 40,
            alignItems: 'center',
            justifyContent: 'center',
        },
    })