import React, { forwardRef, useMemo } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import BottomSheet from '@gorhom/bottom-sheet';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import CustomBottomSheet from './CustomBottomSheet';
import CustomButton from '../buttons/CustomButton';
import { navigationRef } from '@/utils/navigation.utils';
import { CommonActions } from '@react-navigation/native';
import { fontFamily } from '@/utils/fontIcon.utils';
import { FEEDICONS } from '@/assets/svg/FeedSvg';
import { resetUser } from '@/store/AuthSlice';
import { setAsyncStorage } from '@/utils/helper.utils';
import { ASYNC_KEYS } from '@/utils/content.utils';

interface GuestAuthBottomSheetProps {
    onClose?: () => void;
    onChange?: (index: number) => void;
}

const GuestAuthBottomSheet = forwardRef<BottomSheet, GuestAuthBottomSheetProps>(
    ({ onClose, onChange }, ref) => {
        const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
        const styles = useMemo(() => createStyles(themeColor), [themeColor]);
        const dispatch = useDispatch();

        const handleLogin = async () => {
            (ref as any).current?.close();
            dispatch(resetUser());
            await setAsyncStorage(ASYNC_KEYS.ACCESS_TOKEN, '');
            if (navigationRef.isReady()) {
                navigationRef.dispatch(
                    CommonActions.reset({
                        index: 0,
                        routes: [
                            {
                                name: 'AuthStack',
                                state: {
                                    index: 1,
                                    routes: [
                                        { name: 'InitialAuthScreen' },
                                        { name: 'MainAuthScreen' },
                                    ],
                                },
                            },
                        ],
                    })
                );
            }
        };

        return (
            <CustomBottomSheet
                ref={ref}
                snapPoints={['70%']}
                onClose={onClose}
                onChange={onChange}
                title="Join our Tribe!"
            >
                <View style={styles.content}>
                    <View style={styles.iconContainer}>
                        <FEEDICONS.FireIcon width={60} height={60} fill={themeColor.secondery} />
                    </View>

                    <Text style={styles.description}>
                        You need to be logged in to like, comment, share and chat with other fans.
                    </Text>

                    <CustomButton
                        title="Login / Sign Up"
                        onPress={handleLogin}
                        mainStyle={styles.loginBtn}
                    />

                    <Text style={styles.skipText} onPress={() => (ref as any).current?.close()}>
                        Maybe later
                    </Text>
                </View>
            </CustomBottomSheet>
        );
    }
);

const createStyles = (theme: themeType) =>
    StyleSheet.create({
        content: {
            paddingHorizontal: 24,
            alignItems: 'center',
            paddingBottom: 40,
        },
        iconContainer: {
            width: 100,
            height: 100,
            borderRadius: 50,
            backgroundColor: 'rgba(158, 29, 29, 0.1)',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: 20,
        },
        description: {
            fontSize: 16,
            color: theme.text,
            textAlign: 'center',
            fontFamily: fontFamily.normalfont,
            marginBottom: 30,
            lineHeight: 24,
        },
        loginBtn: {
            width: '100%',
            backgroundColor: theme.secondery,
            borderRadius: 12,
            height: 56,
        },
        skipText: {
            marginTop: 20,
            color: theme.lightBlack,
            fontSize: 14,
            fontFamily: fontFamily.semifont,
        }
    });

export default GuestAuthBottomSheet;
