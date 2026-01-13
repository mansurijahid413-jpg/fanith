import React, { useMemo } from 'react';
import {
    View,
    StyleSheet,
    Modal,
    Pressable,
    Animated,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import CustomButton from '@/components/buttons/CustomButton';
import { PlusIcon } from '@/assets/svg/MainSvg';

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

    const handleCreatePoll = () => {
        onClose();
        onCreatePoll();
    };

    const handleCreateTrivia = () => {
        onClose();
        onCreateTrivia();
    };

    const handleCreatePost = () => {
        onClose();
        onCreatePost?.();
    };

    const handleCreateMeme = () => {
        onClose();
        onCreateMeme?.();
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <Pressable style={styles.overlay} onPress={onClose}>
                <Pressable style={styles.modalContainer} onPress={(e) => e.stopPropagation()}>
                    {/* Handle Indicator */}
                    <View style={styles.handleIndicator} />

                    <View style={styles.contentContainer}>
                        <CustomButton
                            title="Create Poll"
                            onPress={handleCreatePoll}
                            mainStyle={styles.button}
                            icon={<PlusIcon width={24} height={24} fill="white" />}
                        />
                        <CustomButton
                            title="Create Trivia"
                            onPress={handleCreateTrivia}
                            mainStyle={styles.button}
                            icon={<PlusIcon width={24} height={24} fill="white" />}
                        />
                        <CustomButton
                            title="Create Post"
                            onPress={handleCreatePost}
                            mainStyle={styles.button}
                            icon={<PlusIcon width={24} height={24} fill="white" />}
                        />
                        <CustomButton
                            title="Create Meme"
                            onPress={handleCreateMeme}
                            mainStyle={styles.button}
                            icon={<PlusIcon width={24} height={24} fill="white" />}
                        />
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
            paddingBottom: 40,
            paddingTop: 12,
        },
        handleIndicator: {
            width: 40,
            height: 4,
            backgroundColor: themeColor.text,
            borderRadius: 2,
            alignSelf: 'center',
            marginBottom: 20,
        },
        contentContainer: {
            paddingHorizontal: 20,
            gap: 16,
        },
        button: {
            backgroundColor: themeColor.secondery,
            borderRadius: 24,
            height: 56,
            marginTop: 0,
        },
    });

