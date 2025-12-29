import React, { useState, useMemo } from 'react';
import {
    View,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    Text,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { PlusIcon } from '@/assets/svg/MainSvg';
import { SendMessageSvg } from '@/assets/svg/LiveChatSVg';
import { CloseIcon } from '@/assets/svg/UploadSvg';
import { Message } from '@/service/socket/socketService';

interface ChatInputProps {
    onSend: (message: string) => void;
    placeholder?: string;
    disabled?: boolean;
    onOpenBottomSheet?: () => void;
    replyingTo?: Message | null;
    onCancelReply?: () => void;
}

const ChatInput: React.FC<ChatInputProps> = ({
    onSend,
    placeholder = 'Commentate the moment...',
    disabled = false,
    onOpenBottomSheet,
    replyingTo,
    onCancelReply,
}) => {
    const [message, setMessage] = useState('');
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    const isTyping = message.trim().length > 0;

    const handleSend = () => {
        if (isTyping && !disabled) {
            onSend(message.trim());
            setMessage('');
        }
    };

    const handlePlusPress = () => {
        if (onOpenBottomSheet) {
            onOpenBottomSheet();
        }
    };

    return (
        <View style={styles.container}>
            {replyingTo && (
                <View style={styles.replyPreviewContainer}>
                    <View style={styles.replyContent}>
                        <Text style={styles.replyingToText}>
                            Replying to {replyingTo.userName}
                        </Text>
                        <Text style={styles.replyMessageText} numberOfLines={1}>
                            {replyingTo.content}
                        </Text>
                    </View>
                    <TouchableOpacity
                        style={styles.cancelReplyButton}
                        onPress={onCancelReply}
                    >
                        <CloseIcon color={themeColor.text} />
                    </TouchableOpacity>
                </View>
            )}
            <View style={styles.inputContainer}>
                <TouchableOpacity style={styles.emojiButton}>
                    {/* Emoji picker */}
                </TouchableOpacity>

                <TextInput
                    style={styles.input}
                    value={message}
                    onChangeText={setMessage}
                    placeholder={placeholder}
                    placeholderTextColor={themeColor.lightBlack}
                    multiline
                    maxLength={500}
                    editable={!disabled}
                />

                {/* 🔁 TOGGLE BUTTON */}
                {!isTyping ? (
                    <TouchableOpacity
                        style={styles.plusButton}
                        onPress={handlePlusPress}
                        disabled={disabled}
                    >
                        <PlusIcon />
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={styles.sendButton}
                        onPress={handleSend}
                        disabled={disabled}
                    >
                        <SendMessageSvg />
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
};

export default ChatInput;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            backgroundColor: themeColor.primary,
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderTopWidth: 0.8,
            borderTopColor: themeColor.gray,
        },
        replyPreviewContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: themeColor.primaryLight,
            padding: 10,
            borderRadius: 8,
            borderLeftWidth: 4,
            borderLeftColor: themeColor.secondery,
            marginBottom: 8,
        },
        replyContent: {
            flex: 1,
        },
        replyingToText: {
            fontSize: 12,
            color: themeColor.secondery,
            fontFamily: fontFamily.boldfont,
        },
        replyMessageText: {
            fontSize: 14,
            color: themeColor.text,
            fontFamily: fontFamily.normalfont,
            marginTop: 2,
        },
        cancelReplyButton: {
            padding: 4,
        },
        inputContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: themeColor.primaryLight,
            borderRadius: 16,
            paddingHorizontal: 12,
            paddingVertical: 8,
            minHeight: 48,
        },
        emojiButton: {
            padding: 4,
            marginRight: 8,
        },
        input: {
            flex: 1,
            color: themeColor.text,
            fontSize: 15,
            fontFamily: fontFamily.normalfont,
            maxHeight: 100,
            paddingVertical: 8,
            borderWidth: 1,
            borderColor: themeColor.gray,
            paddingLeft: 10,
        },
        plusButton: {
            padding: 6,
            marginLeft: 8,
            width: 40,
            height: 40,
        },
        sendButton: {
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: themeColor.secondery,
            justifyContent: 'center',
            alignItems: 'center',
            marginLeft: 8,

        },
        sendIcon: {
            fontSize: 16,
            color: '#FFFFFF',
        },
    });
