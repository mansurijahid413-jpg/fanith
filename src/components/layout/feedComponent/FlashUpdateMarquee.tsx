import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Dimensions,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import Svg, { Path } from 'react-native-svg';
import { useSocket } from '@/service/socket/SocketContext';
import { vs } from '@/utils/responsive.utils';

const { width } = Dimensions.get('window');
const ITEM_WIDTH = width - 44; // 15 padding * 2 + 5 margin * 2 = 40 (approx based on FeedScreen padding)
// Actually, FeedScreen padding is not clearly defined, so let's use flex and onLayout.

const LightningIcon = ({ color }: { color?: string }) => (
    <Svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <Path
            d="M13 2L3 14H12V22L22 10H13V2Z"
            fill={color}
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </Svg>
);

const FlashUpdateMarquee: React.FC = () => {
    const { flashUpdates, connectFlashSocket } = useSocket();
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const flatListRef = useRef<FlatList>(null);
    const [containerWidth, setContainerWidth] = useState(0);

    useEffect(() => {
        connectFlashSocket();
    }, [connectFlashSocket]);

    // Auto-scroll to the newest item (index 0) when new updates arrive
    useEffect(() => {
        if (flashUpdates.length > 0) {
            flatListRef.current?.scrollToIndex({ index: 0, animated: true });
        }
    }, [flashUpdates]);

    if (flashUpdates.length === 0) return null;

    const renderItem = ({ item }: { item: any }) => {
        const message = typeof item === 'string' ? item : (item?.message || item?.text || "");
        return (
            <View style={[styles.itemContainer, { width: containerWidth }]}>
                <View style={styles.iconContainer}>
                    <LightningIcon color={themeColor.secondery} />
                </View>
                <Text style={styles.messageText} numberOfLines={1}>
                    {message}
                </Text>
            </View>
        );
    };

    return (
        <View
            style={styles.container}
            onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
        >
            {containerWidth > 0 && (
                <FlatList
                    ref={flatListRef}
                    data={flashUpdates}
                    renderItem={renderItem}
                    keyExtractor={(item, index) => index.toString()}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    scrollEventThrottle={16}
                    initialNumToRender={1}
                    maxToRenderPerBatch={3}
                    windowSize={3}
                    getItemLayout={(data, index) => (
                        { length: containerWidth, offset: containerWidth * index, index }
                    )}
                />
            )}
        </View>
    );
};

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            backgroundColor: themeColor.text,
            borderRadius: 12,
            height: vs(35),
            marginHorizontal: 5, // Adjusted to match screen padding usually
            marginVertical: 8,
            overflow: 'hidden',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
        },
        itemContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 15,
            height: '100%',
        },
        iconContainer: {
            marginRight: 10,
        },
        messageText: {
            color: themeColor.textReverse,
            fontSize: 16,
            fontWeight: '600',
            flex: 1,
        },
    });

export default FlashUpdateMarquee;
