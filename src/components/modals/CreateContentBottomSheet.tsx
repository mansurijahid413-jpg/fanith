import React, { useMemo } from 'react';
import {
    View,
    StyleSheet,
    Modal,
    Pressable,
    Text,
    TouchableOpacity,
    GestureResponderEvent,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { FEEDICONS } from '@/assets/svg/FeedSvg';
import { ms, s, vs } from '@/utils/responsive.utils';
import { fontFamily } from '@/utils/fontIcon.utils';

interface CreateContentBottomSheetProps {
    visible: boolean;
    onClose: () => void;
    onCreatePoll: () => void;
    onCreateTrivia: () => void;
    onCreatePost?: () => void;
    onCreateMeme?: () => void;
}

const CreateContentBottomSheet: React.FC<CreateContentBottomSheetProps> = ({
    visible,
    onClose,
    onCreatePoll,
    onCreateTrivia,
    onCreatePost,
    onCreateMeme,
}) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    const items = [
        {
            label: 'Media',
            icon: FEEDICONS.GenralIcon,
            onPress: () => {
                onClose();
                onCreatePost?.();
            }
        },
        {
            label: 'Memes',
            icon: FEEDICONS.MemeIcon,
            onPress: () => {
                onClose();
                onCreateMeme?.();
            }
        },
        {
            label: 'Polls',
            icon: FEEDICONS.PollIcon,
            onPress: () => {
                onClose();
                onCreatePoll();
            }
        },
        {
            label: 'Trivia',
            icon: FEEDICONS.TriviaIcon,
            onPress: () => {
                onClose();
                onCreateTrivia();
            }
        },
    ];

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <Pressable style={styles.overlay} onPress={onClose}>
                <Pressable style={styles.modalContainer} onPress={(e: GestureResponderEvent) => e.stopPropagation()}>
                    {/* Handle Indicator */}
                    <View style={styles.handleIndicator} />

                    <View style={styles.contentContainer}>
                        {items.map((item, index) => {
                            const Icon = item.icon;
                            return (
                                <View key={index} style={styles.itemContainer}>
                                    <TouchableOpacity
                                        activeOpacity={0.7}
                                        onPress={item.onPress}
                                        style={styles.iconCircle}
                                    >
                                        <Icon width={s(28)} height={s(28)} fill={themeColor.white} />
                                    </TouchableOpacity>
                                    <Text style={styles.label}>{item.label}</Text>
                                </View>
                            );
                        })}
                    </View>
                </Pressable>
            </Pressable>
        </Modal>
    );
};

export default CreateContentBottomSheet;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        overlay: {
            flex: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            justifyContent: 'flex-end',
        },
        modalContainer: {
            backgroundColor: themeColor.primaryLight,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            paddingBottom: vs(40),
            paddingTop: vs(12),
        },
        handleIndicator: {
            width: 40,
            height: 4,
            backgroundColor: themeColor.text,
            borderRadius: 2,
            alignSelf: 'center',
            marginBottom: vs(30),
        },
        contentContainer: {
            flexDirection: 'row',
            justifyContent: 'space-around',
            paddingHorizontal: s(10),
            marginBottom: vs(20),
        },
        itemContainer: {
            alignItems: 'center',
            gap: vs(10),
        },
        iconCircle: {
            width: s(64),
            height: s(64),
            borderRadius: s(32),
            backgroundColor: themeColor.secondery,
            borderWidth: 2,
            borderColor: themeColor.white,
            justifyContent: 'center',
            alignItems: 'center',
        },
        label: {
            fontSize: ms(14),
            color: themeColor.white,
            fontFamily: fontFamily.mediumfont,
        },
    });

