import React, { useMemo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';

interface FanithUserCardProps {
    item: {
        id: string;
        name: string;
        points: string;
        image: any;
    };
}

const FanithUserCard: React.FC<FanithUserCardProps> = ({ item }) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    return (
        <View style={styles.container}>
            <View style={styles.imageContainer}>
                <Image source={item.image} style={styles.image} />

            </View>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.points}>{item.points}</Text>
        </View>
    );
};

export default FanithUserCard;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            alignItems: 'center',
            marginRight: 60,
        },
        imageContainer: {
            position: 'relative',
            marginBottom: 10,
        },
        image: {
            width: 80,
            height: 80,
            borderRadius: 40,
        },

        name: {
            color: themeColor.text,
            fontSize: 14,
            marginBottom: 2,
            textAlign: 'center',
            fontFamily: fontFamily.semifont
        },
        points: {
            color: themeColor.text,
            fontSize: 14,
            marginBottom: 2,
            textAlign: 'center',
            fontFamily: fontFamily.semifont
        },
    });
