import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, ViewStyle } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { ms, s, vs } from '@/utils/responsive.utils';
import FastImage from '@d11/react-native-fast-image';

export interface Sponsor {
    id: string;
    roomId?: string;
    name: string;
    url: string;
    logoUrl?: string | null;
    logoKey?: string | null;
    startTime?: string;
    endTime?: string | null;
    isActive: boolean;
    createdAt?: string;
    updatedAt?: string;
}

interface SponsorBannerProps {
    sponsor: Sponsor | null | undefined;
    containerStyle?: ViewStyle;
}

const SponsorBanner: React.FC<SponsorBannerProps> = ({ sponsor, containerStyle }) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    if (!sponsor || !sponsor.isActive) {
        return null;
    }

    const handlePress = () => {
        if (sponsor.url) {
            Linking.openURL(sponsor.url).catch(() => {
                if (__DEV__) {
                    console.warn('[SponsorBanner] sponsor_link_open_failed', { reason: 'open_url_rejected' });
                }
            });
        }
    };

    return (
        <TouchableOpacity
            style={[styles.container, containerStyle]}
            onPress={handlePress}
            activeOpacity={0.8}
            accessibilityRole="link"
        >
            <Text style={styles.sponsoredByText}>Sponsored by</Text>
            <View style={styles.sponsorContent}>
                {sponsor.logoUrl ? (
                    <FastImage
                        source={{ uri: sponsor.logoUrl }}
                        style={styles.logo}
                        resizeMode={FastImage.resizeMode.contain}
                    />
                ) : null}
                <Text style={styles.sponsorName} numberOfLines={1}>{sponsor?.name}</Text>
            </View>
        </TouchableOpacity>
    );
};

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            alignSelf: 'center',
            zIndex: 99,
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#FFFFFF',
            paddingVertical: vs(0),
            paddingHorizontal: s(10),
            maxWidth: '98%',
            borderRadius: s(10),
            borderWidth: 2,
            borderColor: themeColor.secondery || '#9E1D1D',
            shadowColor: "#000",
            shadowOffset: {
                width: 0,
                height: 2,
            },
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
            elevation: 5,
        },
        sponsoredByText: {
            color: '#000000',
            fontWeight: '500',
            fontSize: ms(10),
            marginRight: s(2),
        },
        sponsorContent: {
            flexShrink: 1,
            flexDirection: 'row',
            alignItems: 'center',
        },
        logo: {
            width: s(20),
            height: s(20),
            marginRight: s(2),
        },
        sponsorName: {
            color: '#000000',
            fontWeight: '700',
            fontSize: ms(10),
            flexShrink: 1,
        },
    });

export default SponsorBanner;
