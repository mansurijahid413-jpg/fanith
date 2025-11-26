import { StyleSheet, Text, View } from 'react-native';
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { themeType } from '../../interface/theme.type';

export default function TeamPediaScreen() {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    return (
        <View style={styles.container}>
            <Text style={styles.text}>Team Pedia Screen</Text>
        </View>
    );
}

const createStyle = (theme: themeType) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.backgroundColor,
            justifyContent: 'center',
            alignItems: 'center',
        },
        text: {
            color: theme.white,
            fontSize: 20,
        },
    });
