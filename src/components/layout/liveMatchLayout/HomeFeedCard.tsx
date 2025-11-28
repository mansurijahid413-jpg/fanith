import { themeType } from '@/interface/theme.type';
import { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import React, { useMemo } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, ImageSourcePropType } from 'react-native';
import { useSelector } from 'react-redux';

export interface FeedItem {
    id: string;
    image: ImageSourcePropType;
    description: string;
    hashtags: string[];
    user: {
        name: string;
        handle: string;
        avatar: ImageSourcePropType;
        time: string;
    };
}

interface HomeFeedCardProps {
    item: FeedItem;
    onPress?: () => void;
}

const HomeFeedCard = ({ item, onPress }: HomeFeedCardProps) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    return (
        <TouchableOpacity style={styles.card} activeOpacity={0.9} onPress={onPress}>

            {/* LEFT SIDE IMAGE */}
            <View style={styles.leftImageContainer}>
                <Image source={item.image} style={styles.mainImage} />
            </View>

            {/* RIGHT SIDE CONTENT */}
            <View style={styles.rightContent}>
                <Text style={styles.description} numberOfLines={2}>
                    {item.description}
                </Text>

                <View style={styles.hashtagContainer}>
                    {item.hashtags.map((tag, index) => (
                        <Text key={index} style={styles.hashtag}>{tag} </Text>
                    ))}
                </View>

                <View style={styles.userInfo}>
                    <Image source={item.user.avatar} style={styles.avatar} />
                    <View>
                        <Text style={styles.userName}>{item.user.name}</Text>
                        <Text style={styles.userHandle}>{item.user.handle} • {item.user.time}</Text>
                    </View>
                </View>
            </View>

        </TouchableOpacity>
    );
};


export default HomeFeedCard;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        card: {
            flexDirection: 'row',
            backgroundColor: themeColor.primaryLight,
            borderRadius: 16,
            overflow: 'hidden',
            width: '90%',
            alignSelf: 'center',
            height: 150,
        },

        /* LEFT IMAGE AREA (40% width) */
        leftImageContainer: {
            width: '50%',
            height: '100%',
        },
        mainImage: {
            width: '100%',
            height: '100%',
            resizeMode: 'cover',
        },

        /* RIGHT CONTENT AREA (60% width) */
        rightContent: {
            width: '50%',
            padding: 12,
            justifyContent: 'space-between',
        },

        description: {
            color: themeColor.text,
            fontFamily: fontFamily.mediumfont,
            fontSize: 14,
            lineHeight: 20,
        },
        readMore: {
            color: '#FF4C4C',
            fontFamily: fontFamily.boldfont,
        },

        hashtagContainer: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            marginVertical: 6,
        },
        hashtag: {
            color: themeColor.text,
            fontFamily: fontFamily.semifont,
            fontSize: 12,
            marginRight: 5,
        },

        userInfo: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        avatar: {
            width: 36,
            height: 36,
            borderRadius: 18,
            marginRight: 10,
            borderWidth: 1,
            borderColor: themeColor.white,
        },
        userName: {
            color: themeColor.text,
            fontFamily: fontFamily.boldfont,
            fontSize: 14,
        },
        userHandle: {
            color: themeColor.extraLightText,
            fontFamily: fontFamily.normalfont,
            fontSize: 12,
            marginTop: 2,
        },
    });

