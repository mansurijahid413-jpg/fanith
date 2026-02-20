import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { FEEDICONS } from '@/assets/svg/FeedSvg';

interface PredictionStreakComponentProps {
    correctCount: number;
    onViewPrediction: () => void;
}

const PredictionStreakComponent = ({ correctCount, onViewPrediction }: PredictionStreakComponentProps) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    return (
        <View style={styles.container}>
            <View style={styles.card}>
                <View style={styles.header}>
                    <View style={styles.iconContainer}>
                        <FEEDICONS.FireIcon2 width={28} height={28} />
                    </View>
                    <View style={styles.headerText}>
                        <Text style={styles.title}>Prediction Streak</Text>
                        <Text style={styles.subtitle}>
                            {correctCount} correct predictions in a row!
                        </Text>
                    </View>
                </View>

                <TouchableOpacity style={styles.button} onPress={onViewPrediction}>
                    <Text style={styles.buttonText}>View Prediction</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default PredictionStreakComponent;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            marginTop: 20,
            paddingHorizontal: 15,
        },
        card: {
            backgroundColor: themeColor.primaryLight,
            borderRadius: 24,
            padding: 20,
        },
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 15,
        },
        iconContainer: {
            width: 54,
            height: 54,
            borderRadius: 27,
            backgroundColor: '#4A4C52',
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: 15,
        },
        headerText: {
            flex: 1,
        },
        title: {
            fontSize: 22,
            fontFamily: fontFamily.semifont,
            color: themeColor.text,
        },
        subtitle: {
            fontSize: 18,
            fontFamily: fontFamily.normalfont,
            color: '#CBD5E1',
            marginTop: 2,
        },
        footer: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginTop: 5,
        },
        eventContainer: {
            flex: 1,
            marginRight: 10,
        },
        eventLabel: {
            fontSize: 18,
            fontFamily: fontFamily.normalfont,
            color: themeColor.text,
            lineHeight: 24,
        },
        button: {
            backgroundColor: themeColor.white,
            borderRadius: 16,
            paddingHorizontal: 20,
            paddingVertical: 12,
            justifyContent: 'center',
            alignItems: 'center',
        },
        buttonText: {
            fontSize: 16,
            fontFamily: fontFamily.semifont,
            color: '#800000', // Maroon/Dark Red as in image
        },
    });
