import React, { forwardRef, useMemo, useCallback } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import BottomSheet, { BottomSheetBackdrop, BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { useGetPostLikesQuery } from '@/service/rtkQuery/endpoints/feedEndpoints';
import { IMAGES } from '@/assets';
import FastImage from '@d11/react-native-fast-image';
import { navigate } from '@/utils/navigation.utils';

interface LikesBottomSheetProps {
    postId: string;
    onClose?: () => void;
}

const UserItem = ({ item, themeColor, styles, onProfilePress }: { item: any, themeColor: themeType, styles: any, onProfilePress: (userId: string) => void }) => {
    return (
        <TouchableOpacity
            style={styles.userItem}
            activeOpacity={0.7}
            onPress={() => onProfilePress(item.id)}
        >
            <FastImage
                source={item.profilePhoto ? { uri: item.profilePhoto } : IMAGES.normalUser}
                style={styles.avatar}
            />
            <View style={styles.userInfo}>
                <Text style={styles.fullName}>{item.fullName || 'User'}</Text>
                <Text style={styles.userName}>@{item.username || 'username'}</Text>
            </View>
        </TouchableOpacity>
    );
};

const LikesBottomSheet = forwardRef<BottomSheet, LikesBottomSheetProps>(({ postId, onClose }, ref) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyles(themeColor), [themeColor]);
    const { data: likesData, isLoading } = useGetPostLikesQuery({ postId, page: 1, limit: 50 }, { skip: !postId });
    const { user: currentUser } = useSelector((state: RootState) => state.AuthManager);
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

    const renderUser = useCallback(({ item }: { item: any }) => (
        <UserItem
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
            snapPoints={['60%', '80%']}
            enablePanDownToClose={true}
            backdropComponent={renderBackdrop}
            backgroundStyle={styles.background}
            handleIndicatorStyle={styles.indicator}
            style={{ zIndex: 99 }}
        >
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.title}>Likes</Text>
                </View>

                {isLoading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={themeColor.secondery} />
                        <Text style={styles.loadingText}>Loading likes...</Text>
                    </View>
                ) : (
                    <BottomSheetFlatList
                        data={likesData?.data || []}
                        style={{ flex: 1 }}
                        keyExtractor={(item: any) => item.id}
                        renderItem={renderUser}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={
                            <Text style={styles.emptyText}>No likes yet.</Text>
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
            paddingVertical: 12,
            // borderBottomWidth: 0.5,
            // borderBottomColor: theme.borderColor,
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
    });

export default LikesBottomSheet;
