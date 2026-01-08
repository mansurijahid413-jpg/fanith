import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { fontFamily } from '@/utils/fontIcon.utils';

const SearchSectionHeader = ({ title, themeColor }: any) => {
    return (
        <View style={styles.container}>
            <Text style={[styles.title, { color: themeColor.text }]}>
                {title}
            </Text>
            {/* <View style={styles.centerLine} /> */}
        </View>
    );
};

export default SearchSectionHeader;

const styles = StyleSheet.create({
    container: {
        paddingVertical: 8,
    },
    title: {
        fontFamily: fontFamily.mediumfont,
        fontSize: 14,
    },
    centerLine: {
        height: 1,
        backgroundColor: '#989898ff',
    },
});
