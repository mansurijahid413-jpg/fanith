import React, { forwardRef, useMemo, useCallback, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import BottomSheet, { BottomSheetBackdrop, BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { useLazyGetMessageReactionsQuery } from '@/service/rtkQuery/endpoints/gameRoomEndpoints';
import { IMAGES } from '@/assets';
import FastImage from '@d11/react-native-fast-image';
import { navigate } from '@/utils/navigation.utils';

const EMOJI_MAP: { [key: string]: string } = {
    like: '🔥',
    love: '💥',
    laugh: '🎉',
    wow: '😱',
    sad: '😂',
};

interface ReactionsBottomSheetProps {
    messageId: string;
    onClose?: () => void;
    onChange?: (index: number) => void;
}

const ReactionUserItem = ({ item, themeColor, styles, onProfilePress }: { item: any, themeColor: themeType, styles: any, onProfilePress: (userId: string) => void }) => {
    const user = item.user || item;
    return (
        <TouchableOpacity
            style={styles.userItem}
            activeOpacity={0.7}
            onPress={() => onProfilePress(user.id)}
        >
            <View style={styles.leftContent}>
                <FastImage
                    source={user?.profilePhoto ? { uri: user.profilePhoto } : IMAGES.normalUser}
                    style={styles.avatar}
                />
                <View style={styles.userInfo}>
                    <Text style={styles.fullName}>{user?.fullName || user?.username || 'User'}</Text>
                    <Text style={styles.userName}>@{user?.username || 'username'}</Text>
                </View>
            </View>
            <View style={styles.rightContent}>
                <Text style={styles.reactionEmoji}>{EMOJI_MAP[item.emoji] || item.emoji}</Text>
            </View>
        </TouchableOpacity>
    );
};

const ReactionsBottomSheet = forwardRef<BottomSheet, ReactionsBottomSheetProps>(({ messageId, onClose, onChange }, ref) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyles(themeColor), [themeColor]);
    const { user: currentUser } = useSelector((state: RootState) => state.AuthManager);
    const [fetchReactions, { data: reactionsData, isLoading }] = useLazyGetMessageReactionsQuery();
    const prevSheetIndexRef = useRef(-1);

    useEffect(() => {
        if (!messageId) return;
        fetchReactions({ messageId, page: 1, limit: 50 }, false);
    }, [messageId, fetchReactions]);

    const handleSheetChange = useCallback((index: number) => {
        if (prevSheetIndexRef.current === -1 && index >= 0 && messageId) {
            fetchReactions({ messageId, page: 1, limit: 50 }, false);
        }
        prevSheetIndexRef.current = index;
        onChange?.(index);
    }, [messageId, fetchReactions, onChange]);

    const handleProfilePress = useCallback((userId: string) => {
        if (currentUser?.id === userId) {
            navigate('ProfileDetailScreen');
        } else {
            navigate('OtherUserProfileDetail', { userId: userId });
        }
    }, [currentUser?.id]);

    const renderBackdrop = useCallback(
        (props: any) => (
            <BottomSheetBackdrop
                {...props}
                disappearsOnIndex={-1}
                appearsOnIndex={0}
                opacity={0.5}
                pressBehavior="close"
            />
        ),
        []
    );

    const renderReaction = useCallback(({ item }: { item: any }) => (
        <ReactionUserItem
            item={item}
            themeColor={themeColor}
            styles={styles}
            onProfilePress={handleProfilePress}
        />
    ), [themeColor, styles, handleProfilePress]);

    return (
        <BottomSheet
            ref={ref}
            index={-1}
            snapPoints={['50%', '70%']}
            enablePanDownToClose={true}
            backdropComponent={renderBackdrop}
            backgroundStyle={styles.background}
            handleIndicatorStyle={styles.indicator}
            style={{ zIndex: 99 }}
            onChange={handleSheetChange}
        >
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.title}>Reactions</Text>
                </View>

                {isLoading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={themeColor.secondery} />
                        <Text style={styles.loadingText}>Loading reactions...</Text>
                    </View>
                ) : (
                    <BottomSheetFlatList
                        data={reactionsData?.data || []}
                        style={{ flex: 1 }}
                        keyExtractor={(item: any) => item.id}
                        renderItem={renderReaction}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={
                            <Text style={styles.emptyText}>No reactions yet.</Text>
                        }
                    />
                )}
            </View>
        </BottomSheet>
    );
});

const createStyles = (theme: themeType) =>
    StyleSheet.create({
        background: {
            backgroundColor: theme.primaryLight,
            borderRadius: 24,
        },
        indicator: {
            backgroundColor: theme.text,
            width: 40,
            height: 4,
        },
        container: {
            flex: 1,
        },
        header: {
            alignItems: 'center',
            paddingTop: 4,
            paddingBottom: 16,
            borderBottomWidth: 1,
            borderBottomColor: theme.borderColor,
        },
        title: {
            fontSize: 18,
            fontWeight: '600',
            color: theme.text,
        },
        loadingContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
        },
        loadingText: {
            textAlign: 'center',
            color: theme.text,
            marginTop: 8,
        },
        emptyText: {
            textAlign: 'center',
            color: theme.gray,
            marginTop: 20,
        },
        listContent: {
            paddingHorizontal: 20,
            paddingTop: 10,
        },
        userItem: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingVertical: 12,
        },
        leftContent: {
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
        },
        rightContent: {
            marginLeft: 12,
        },
        avatar: {
            width: 44,
            height: 44,
            borderRadius: 22,
            marginRight: 12,
        },
        userInfo: {
            flex: 1,
        },
        fullName: {
            fontSize: 16,
            fontWeight: '600',
            color: theme.text,
        },
        userName: {
            fontSize: 14,
            color: theme.gray,
            marginTop: 2,
        },
        reactionEmoji: {
            fontSize: 24,
        }
    });

export default ReactionsBottomSheet;
