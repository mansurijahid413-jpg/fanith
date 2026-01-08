import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { fontFamily } from '@/utils/fontIcon.utils';
import { fontSizes } from '@/utils/helper.utils';

const SearchPlayerItem = ({ item, themeColor, onPress }: any) => {
    return (
        <TouchableOpacity style={styles.container} onPress={onPress}>
            <Image
                source={{ uri: item.imageUrl }}
                style={styles.avatar}
            />

            <View style={styles.textContainer}>
                <Text style={[styles.name, { color: themeColor.text }]}>
                    {item.fullName}
                </Text>

                <Text style={[styles.team, { color: themeColor.lightBlack }]}>
                    {item.currentTeamName}
                </Text>
            </View>
        </TouchableOpacity>
    );
};

export default SearchPlayerItem;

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
    },
    textContainer: {
        flex: 1,
    },
    name: {
        fontFamily: fontFamily.mediumfont,
        fontSize: fontSizes.FONT14,
    },
    team: {
        fontFamily: fontFamily.normalfont,
        fontSize: fontSizes.FONT12,
        marginTop: 2,
    },
});
