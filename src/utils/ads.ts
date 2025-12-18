import mobileAds from 'react-native-google-mobile-ads';

export const initAds = async () => {
    await mobileAds().initialize();
};