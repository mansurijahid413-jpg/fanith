import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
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
    containerStyle?: any;
}

const SponsorBanner: React.FC<SponsorBannerProps> = ({ sponsor, containerStyle }) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    if (!sponsor || !sponsor.isActive) {
        return null;
    }

    const handlePress = () => {
        if (sponsor.url) {
            Linking.openURL(sponsor.url).catch(err => console.error("Couldn't load page", err));
        }
    };

    return (
        <TouchableOpacity
            style={[styles.container, containerStyle]}
            onPress={handlePress}
            activeOpacity={0.8}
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
                <Text style={styles.sponsorName}>{sponsor.name}</Text>
            </View>
        </TouchableOpacity>
    );
};

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            position: 'absolute',
            top: vs(2),
            alignSelf: 'center',
            zIndex: 99,
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: 'rgba(0,0,0,0.6)',
            paddingVertical: vs(1.5),
            paddingHorizontal: s(8),
            borderRadius: s(15),
            borderWidth: 0.5,
            borderColor: 'rgba(255,255,255,0.3)',
        },
        sponsoredByText: {
            color: 'rgba(255,255,255,0.8)',
            fontFamily: fontFamily.mediumfont,
            fontSize: ms(8),
            marginRight: s(4),
        },
        sponsorContent: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        logo: {
            width: s(12),
            height: s(12),
            marginRight: s(4),
            borderRadius: s(2),
        },
        sponsorName: {
            color: '#FFFFFF',
            fontFamily: fontFamily.boldfont,
            fontSize: ms(9),
        },
    });

export default SponsorBanner;
