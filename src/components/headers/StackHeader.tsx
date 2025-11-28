import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    StyleProp,
    ViewStyle,
    TextStyle,
} from 'react-native';
import React, { useMemo } from 'react';
import { navigateBack } from '@/utils/navigation.utils';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { BackArrow } from '@/assets/svg/AuthSvg';
import { fontFamily } from '@/utils/fontIcon.utils';

interface StackHeaderProps {
    title: string;
    onBackPress?: () => void;
    titleColor?: string;
    style?: StyleProp<ViewStyle>;
    titleStyle?: TextStyle;
    showBackIcon?: boolean;
}

export default function StackHeader({
    title,
    onBackPress,
    titleColor = '#333',
    style,
    titleStyle,
    showBackIcon = true,
}: StackHeaderProps) {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    return (
        <View style={[styles.headerContainer, style]}>
            {showBackIcon && (
                <TouchableOpacity
                    onPress={onBackPress ? onBackPress : () => navigateBack()}
                    style={styles.backButton}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <BackArrow fill={themeColor.text} />
                </TouchableOpacity>
            )}
            <Text style={[styles.title, titleStyle, { color: titleColor }]}>
                {title}
            </Text>
            {showBackIcon && <View style={styles.rightSpace} />}
        </View>
    );
}

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        headerContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            height: 56,
            paddingHorizontal: 8,
        },
        backButton: {
            width: 40,
            justifyContent: 'center',
            alignItems: 'flex-start',
        },
        title: {
            flex: 1,
            fontSize: 20,
            fontFamily: fontFamily.boldfont,
            color: themeColor.text,
            textAlign: 'center',
        },
        rightSpace: {
            width: 40,
        },
    });
