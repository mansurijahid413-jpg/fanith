import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { fontFamily } from '@/utils/fontIcon.utils';
import { fontSizes } from '@/utils/helper.utils';

const SearchUserItem = ({ item, themeColor, onPress }: any) => {
    return (
        <TouchableOpacity style={styles.container} onPress={onPress}>
            <Image
                source={{
                    uri: item.profilePhoto || 'https://via.placeholder.com/150',
                }}
                style={styles.avatar}
            />

            <View style={styles.textContainer}>
                <Text style={[styles.username, { color: themeColor.text }]}>
                    {item.username}
                </Text>

                {item.fullName && (
                    <Text style={[styles.fullName, { color: themeColor.lightBlack }]}>
                        {item.fullName}
                    </Text>
                )}
            </View>
        </TouchableOpacity>
    );
};

export default SearchUserItem;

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
        backgroundColor: 'gray'
    },
    textContainer: {
        flex: 1,
    },
    username: {
        fontFamily: fontFamily.mediumfont,
        fontSize: fontSizes.FONT14,
    },
    fullName: {
        fontFamily: fontFamily.normalfont,
        fontSize: fontSizes.FONT12,
        marginTop: 2,
    },
});
