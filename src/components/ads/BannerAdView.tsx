import { width } from '@/utils/helper.utils';
import React, { useMemo } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import {
    BannerAd,
    BannerAdSize,
    TestIds,
} from 'react-native-google-mobile-ads';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { themeType } from '@/interface/theme.type';

const adUnitId = __DEV__
    ? TestIds.BANNER
    : 'ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY';

interface BannerAdViewProps {
    style?: any;
}

const BannerAdView: React.FC<BannerAdViewProps> = ({ style }) => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    return (
        <View style={[styles.container, { backgroundColor: '#1C1C1E' }, style]}>
            <BannerAd
                unitId={adUnitId}
                size={BannerAdSize.MEDIUM_RECTANGLE}
                requestOptions={{
                    requestNonPersonalizedAdsOnly: true,
                }}
                onAdFailedToLoad={(error) => {
                    console.log('Banner ad failed:', error);
                }}
            />
            <View style={styles.placeholderContainer}>
                {/* <Text style={styles.adText}>AD</Text> */}
            </View>
        </View>
    );
};

export default BannerAdView;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            width: '100%',
            height: 250,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 12,
            overflow: 'hidden',
            marginVertical: 10,
        },
        placeholderContainer: {
            ...StyleSheet.absoluteFillObject,
            backgroundColor: themeColor.primary,
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: -1,
        },
        adText: {
            color: 'white',
            fontSize: 100,
            fontWeight: '900',
            opacity: 0.8
        },
    });
