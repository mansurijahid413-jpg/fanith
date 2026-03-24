import React, { useEffect, useRef, memo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Linking,
    Animated,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { s, vs, ms } from '@/utils/responsive.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import { width } from '@/utils/helper.utils';
import { useTrackAffiliateImpressionMutation, useTrackAffiliateClickMutation } from '@/service/rtkQuery/endpoints/affiliateEndpoints';

export interface AffiliateCard {
    id: string;
    type: 'affiliate';
    title: string;
    description: string;
    imageUrl: string;
    clickUrl?: string;
}

// Shape of the product returned in the 302 redirect response body
interface AffiliateProductResponse {
    id: number;
    handle: string;
    title?: string;
    body_html?: string;
    created_at?: string;
    image?: {
        id: number;
        src: string;
        width: number;
        height: number;
    };
    images?: Array<{ src: string }>;
    // The redirect URL itself may be nested here, adjust key to match your API
    redirectUrl?: string;
    url?: string;
}

// Build a Shopify-style product URL from the handle if no explicit URL is returned
const buildProductUrl = (product: AffiliateProductResponse, baseStoreUrl: string): string => {
    if (product.redirectUrl) return product.redirectUrl;

    if (product.url) return product.url;
    if (product.handle) return `${baseStoreUrl}/products/${product.handle}`;
    return baseStoreUrl;
};

// Replace with your actual Shopify store domain
const STORE_BASE_URL = '';



interface AffiliateCardComponentProps {
    item: AffiliateCard;
    cardHeight?: number;
}

const AffiliateCardComponent = memo(({ item, cardHeight }: AffiliateCardComponentProps) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = React.useMemo(() => createStyle(themeColor), [themeColor]);

    const hasTrackedImpression = useRef(false);
    const scaleAnim = useRef(new Animated.Value(1)).current;
    console.log("product------->", item);


    const [trackImpression] = useTrackAffiliateImpressionMutation();
    const [trackClick] = useTrackAffiliateClickMutation();

    // Track impression when card mounts (comes into view)
    useEffect(() => {
        if (hasTrackedImpression.current) return;
        hasTrackedImpression.current = true;

        trackImpression({ productId: item.id }).catch((e: any) =>
            console.warn('[Affiliate] Impression tracking failed:', e)
        );
    }, [item.id, trackImpression]);

    const handlePress = async () => {
        // Animate press
        Animated.sequence([
            Animated.timing(scaleAnim, { toValue: 0.96, duration: 80, useNativeDriver: true }),
            Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
        ]).start();

        // Track click — handle 302 redirect product response
        try {
            console.log("track clisdfghjkl;ck resss----->");

            const res: AffiliateProductResponse = await trackClick(item.id).unwrap();
            console.log("track click resss----->", res);
            // Build the product URL from the redirect response
            const productUrl = buildProductUrl(res, STORE_BASE_URL);

            const canOpen = await Linking.canOpenURL(productUrl);
            if (canOpen) {
                await Linking.openURL(productUrl);
            } else {
                console.warn('[Affiliate] Cannot open URL:', productUrl);
            }

            return; // URL is already opened from redirect response — skip fallback below
        } catch (e: any) {
            // console.warn('[Affiliate] Click tracking failed:', e);
        }

        // Fallback: use the static clickUrl on the card if tracking call failed
        if (item.clickUrl) {
            Linking.openURL(item.clickUrl).catch((e: any) =>
                console.warn('[Affiliate] Failed to open fallback URL:', e)
            );
        }
    };

    const containerHeight = cardHeight ?? 500;

    return (
        <View style={[styles.container, { height: containerHeight }]}>
            {/* Sponsored label */}
            <View style={styles.sponsoredBadge}>
                <Text style={styles.sponsoredText}>✦ SPONSORED</Text>
            </View>

            {/* Product image - full bleed */}
            <FastImage
                source={{ uri: item.imageUrl, priority: FastImage.priority.high }}
                style={StyleSheet.absoluteFillObject}
                resizeMode="cover"
            />

            {/* Gradient overlay at bottom */}
            <View style={styles.overlay} />

            {/* Content */}
            <Animated.View style={[styles.contentWrapper, { transform: [{ scale: scaleAnim }] }]}>
                <View style={styles.textBlock}>
                    <Text style={styles.title} numberOfLines={2}>
                        {item.title}
                    </Text>
                    <Text style={styles.description} numberOfLines={3}>
                        {item.description}
                    </Text>
                </View>

                <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handlePress}
                    style={styles.ctaButton}
                >
                    <Text style={styles.ctaText}>Shop Now  →</Text>
                </TouchableOpacity>
            </Animated.View>
        </View>
    );
});

AffiliateCardComponent.displayName = 'AffiliateCardComponent';

export default AffiliateCardComponent;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            width: width,
            backgroundColor: '#000',
            overflow: 'hidden',
            justifyContent: 'flex-end',
        },
        sponsoredBadge: {
            position: 'absolute',
            top: vs(14),
            right: s(14),
            zIndex: 10,
            backgroundColor: 'rgba(0,0,0,0.55)',
            borderRadius: ms(20),
            paddingHorizontal: s(10),
            paddingVertical: vs(4),
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.25)',
        },
        sponsoredText: {
            color: 'rgba(255,255,255,0.85)',
            fontSize: ms(9),
            fontFamily: fontFamily.mediumfont,
            letterSpacing: 1.4,
        },
        overlay: {
            ...StyleSheet.absoluteFillObject,
            backgroundColor: 'transparent',
        },
        contentWrapper: {
            padding: s(20),
            paddingBottom: vs(28),
            backgroundColor: 'rgba(0,0,0,0.55)',
        },
        textBlock: {
            marginBottom: vs(16),
        },
        title: {
            color: '#fff',
            fontSize: ms(26),
            fontFamily: fontFamily.boldfont,
            lineHeight: ms(32),
            marginBottom: vs(8),
            textShadowColor: 'rgba(0,0,0,0.6)',
            textShadowOffset: { width: 0, height: 1 },
            textShadowRadius: 4,
        },
        description: {
            color: 'rgba(255,255,255,0.85)',
            fontSize: ms(14),
            fontFamily: fontFamily.normalfont,
            lineHeight: ms(20),
            textShadowColor: 'rgba(0,0,0,0.5)',
            textShadowOffset: { width: 0, height: 1 },
            textShadowRadius: 3,
        },
        ctaButton: {
            alignSelf: 'flex-start',
            backgroundColor: '#fff',
            borderRadius: ms(30),
            paddingHorizontal: s(22),
            paddingVertical: vs(10),
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 6,
            elevation: 5,
        },
        ctaText: {
            color: '#000',
            fontSize: ms(14),
            fontFamily: fontFamily.semifont,
            letterSpacing: 0.3,
        },
    });