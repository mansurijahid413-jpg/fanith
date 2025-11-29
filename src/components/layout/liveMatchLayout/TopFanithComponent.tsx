import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { topFanithData } from '@/utils/content.utils';
import FanithUserCard from './FanithUserCard';
import { fontFamily } from '@/utils/fontIcon.utils';

const TopFanithComponent = () => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Top Fanith</Text>
                <TouchableOpacity>
                    <Text style={styles.seeAll}>See all</Text>
                </TouchableOpacity>
            </View>
            <FlatList
                data={topFanithData}
                renderItem={({ item }) => <FanithUserCard item={item} />}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
            />
        </View>
    );
};

export default TopFanithComponent;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            marginVertical: 15,
        },
        header: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: 16,
            marginBottom: 15,
        },
        title: {
            color: themeColor.text,
            fontSize: 18,
            fontFamily: fontFamily.semifont
        },
        seeAll: {
            color: themeColor.text,
            fontSize: 16,
            fontFamily: fontFamily.mediumfont
        },
        listContent: {
            paddingHorizontal: 16,
        },
    });
