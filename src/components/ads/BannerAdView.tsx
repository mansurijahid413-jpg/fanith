import { width } from '@/utils/helper.utils';
import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import {
    BannerAd,
    BannerAdSize,
    TestIds,
} from 'react-native-google-mobile-ads';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

const adUnitId = __DEV__
    ? TestIds.BANNER
    : 'ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY'; // replace later

interface BannerAdViewProps {
    style?: any;
}

const BannerAdView: React.FC<BannerAdViewProps> = ({ style }) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);

    return (
        <View style={[styles.container, { backgroundColor: '#1C1C1E' }, style]}>
            {/* Real Ad Component */}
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

            {/* Fallback/Placeholder UI similar to the screenshot */}
            <View style={styles.placeholderContainer}>
                <Text style={styles.adText}>AD</Text>
            </View>
        </View>
    );
};

export default BannerAdView;

const styles = StyleSheet.create({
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
        backgroundColor: '#111111',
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
