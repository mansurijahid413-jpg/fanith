import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import Video from 'react-native-video';
import { fontFamily } from '@/utils/fontIcon.utils';
import { fontSizes } from '@/utils/helper.utils';
import { themeType } from '@/interface/theme.type';

interface SearchPostItemProps {
    item: any;
    themeColor: themeType;
    onPress: () => void;
}

const SearchPostItem = ({ item, themeColor, onPress }: SearchPostItemProps) => {
    return (
        <TouchableOpacity style={styles.container} onPress={onPress}>
            <FastImage
                source={{
                    uri: item.author?.profilePhoto || 'https://via.placeholder.com/150',
                }}
                style={styles.avatar}
            />

            <View style={styles.textContainer}>
                <View style={styles.topRow}>
                    <Text style={[styles.fullName, { color: themeColor.text }]} numberOfLines={1}>
                        {item.author?.fullName || item.author?.username}
                    </Text>
                    <Text style={[styles.caption, { color: themeColor.lightBlack }]} numberOfLines={1}>
                        {item.caption}
                    </Text>
                </View>

                <Text style={[styles.postType, { color: themeColor.lightBlack }]}>
                    {item.postType || 'POST'}
                </Text>
            </View>

            {item.mediaUrl && (
                <View style={styles.mediaContainer}>
                    {item.mediaType === 'VIDEO' ? (
                        <Video
                            source={{ uri: item.mediaUrl }}
                            style={styles.mediaThumb}
                            paused
                            resizeMode="cover"
                        />
                    ) : (
                        <FastImage
                            source={{ uri: item.mediaUrl }}
                            style={styles.mediaThumb}
                            resizeMode={FastImage.resizeMode.cover}
                        />
                    )}
                </View>
            )}
        </TouchableOpacity>
    );
};

export default SearchPostItem;

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
    },
    avatar: {
        width: 45,
        height: 45,
        borderRadius: 22.5,
        marginRight: 12,
        backgroundColor: '#e1e1e1',
    },
    textContainer: {
        flex: 1,
        marginRight: 8,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    fullName: {
        fontFamily: fontFamily.mediumfont,
        fontSize: fontSizes.FONT14,
        marginRight: 6,
    },
    caption: {
        flex: 1,
        fontFamily: fontFamily.normalfont,
        fontSize: fontSizes.FONT14,
    },
    postType: {
        fontFamily: fontFamily.normalfont,
        fontSize: fontSizes.FONT12,
        marginTop: 2,
    },
    mediaContainer: {
        width: 30,
        height: 30,
        borderRadius: 4,
        overflow: 'hidden',
        backgroundColor: '#e1e1e1',
    },
    mediaThumb: {
        width: '100%',
        height: '100%',
    },
});
