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
    : 'ca-app-pub-2106864610284025/7355101904';
interface BannerAdViewProps {
    style?: any;
    size?: BannerAdSize;
}

const BannerAdView: React.FC<BannerAdViewProps> = ({ style, size = BannerAdSize.ANCHORED_ADAPTIVE_BANNER }) => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor, size), [themeColor, size]);
    const [isAdFailed, setIsAdFailed] = React.useState(false);
    const [isAdLoaded, setIsAdLoaded] = React.useState(false);

    if (isAdFailed) {
        return null;
    }

    return (
        <View style={[styles.container, style, !isAdLoaded && { height: 0, marginVertical: 0 }]}>
            <BannerAd
                unitId={adUnitId}
                size={size}
                requestOptions={{
                    requestNonPersonalizedAdsOnly: true,
                }}
                onAdLoaded={() => {
                    setIsAdLoaded(true);
                }}
                onAdFailedToLoad={(error) => {
                    console.log('Banner ad failed:', error);
                    setIsAdFailed(true);
                }}
            />
            {!isAdLoaded && (
                <View style={styles.placeholderContainer}>
                    {/* <Text style={styles.adText}>AD</Text> */}
                </View>
            )}
        </View>
    );
};

export default BannerAdView;

const createStyle = (themeColor: themeType, size: BannerAdSize) => {
    let height = 50;
    if (size === BannerAdSize.MEDIUM_RECTANGLE) {
        height = 250;
    } else if (size === BannerAdSize.LARGE_BANNER) {
        height = 100;
    }

    return StyleSheet.create({
        container: {
            width: '100%',
            height: height,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            marginVertical: 5,
        },
        placeholderContainer: {
            ...StyleSheet.absoluteFillObject,
            backgroundColor: themeColor.primary || '#1C1C1E',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: -1,
        },
        adText: {
            color: 'white',
            fontSize: 10,
            fontWeight: '900',
            opacity: 0.8
        },
    });
}
