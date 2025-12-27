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

interface ChatInputProps {
    onSend: (message: string) => void;
    placeholder?: string;
    disabled?: boolean;
    onOpenBottomSheet?: () => void;
}

const ChatInput: React.FC<ChatInputProps> = ({
    onSend,
    placeholder = 'Commentate the moment...',
    disabled = false,
    onOpenBottomSheet,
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
                        <Text style={styles.sendIcon}>▶</Text>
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
            borderTopWidth: 1,
            borderTopColor: themeColor.lightBlack + '30',
        },
        inputContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: themeColor.secondery + '20',
            borderRadius: 24,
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
        },
        plusButton: {
            padding: 6,
            marginLeft: 8,
            width: 36,
            height: 36,
        },
        sendButton: {
            width: 36,
            height: 36,
            borderRadius: 18,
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
