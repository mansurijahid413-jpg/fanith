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

interface ChatInputProps {
    onSend: (message: string) => void;
    placeholder?: string;
    disabled?: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({
    onSend,
    placeholder = 'Commentate the moment...',
    disabled = false,
}) => {
    const [message, setMessage] = useState('');
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    const handleSend = () => {
        if (message.trim() && !disabled) {
            onSend(message.trim());
            setMessage('');
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
            <View style={styles.container}>
                <View style={styles.inputContainer}>
                    <TouchableOpacity style={styles.emojiButton}>
                        {/* <Text style={styles.emojiIcon}>😊</Text> */}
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

                    <TouchableOpacity
                        style={[styles.sendButton, !message.trim() && styles.sendButtonDisabled]}
                        onPress={handleSend}
                        disabled={!message.trim() || disabled}
                    >
                        <Text style={[styles.sendIcon, !message.trim() && styles.sendIconDisabled]}>▶</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
};

export default ChatInput;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            backgroundColor: themeColor.primary,
            paddingHorizontal: 12,
            paddingVertical: 8,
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
        emojiIcon: {
            fontSize: 24,
        },
        input: {
            flex: 1,
            color: themeColor.text,
            fontSize: 15,
            fontFamily: fontFamily.normalfont,
            maxHeight: 100,
            paddingVertical: 8,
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
        sendButtonDisabled: {
            backgroundColor: themeColor.lightBlack + '30',
        },
        sendIcon: {
            fontSize: 16,
            color: '#FFFFFF',
        },
        sendIconDisabled: {
            color: themeColor.lightBlack,
        },
    });
