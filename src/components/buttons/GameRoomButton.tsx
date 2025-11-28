import { LockIcon } from "@/assets/svg/AuthSvg";
import { GameRoomButtonSvg } from "@/assets/svg/GameRoomComponentSvg";
import { themeType } from "@/interface/theme.type";
import { RootState } from "@/store";
import { fontFamily } from "@/utils/fontIcon.utils";
import React, { useMemo } from "react";
import { TouchableOpacity, Text, View, StyleSheet } from "react-native";
import { useSelector } from "react-redux";


interface Props {
    title: string;
    onPress: () => void;
    isLocked?: boolean;
    width?: string | number;
    height?: string | number;
}

const GameRoomButton = ({
    title,
    onPress,
    isLocked = false,
    width = '100%',
    height = 60,
}: Props) => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    return (
        <TouchableOpacity
            activeOpacity={0.8}
            onPress={!isLocked ? onPress : undefined}
            style={styles.button}
        >
            {/* SVG BUTTON */}
            <GameRoomButtonSvg
                width={width}
                height={height}
                style={StyleSheet.absoluteFillObject}

            />

            {/* CONTENT ABOVE THE SVG */}
            <View style={styles.contentContainer}>
                {/* TITLE */}
                <Text
                    style={[
                        styles.title,
                        { opacity: isLocked ? 0.4 : 1 },
                    ]}
                >
                    {title}
                </Text>

                {/* LOCK ICON WHEN LOCKED */}
                {isLocked && (
                    <View style={styles.lockContainer}>
                        <LockIcon fill="white" width={20} height={20} fillOpacity={1} />
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );
};

export default GameRoomButton;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        contentContainer: {
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
        },
        title: {
            color: themeColor.white,
            fontSize: 16,
            fontFamily: fontFamily.normalfont
        },
        lockContainer: {
            position: "absolute",
            alignItems: 'center',
            justifyContent: 'center',
        },
        button: {
            width: '90%',
            height: '28%',
            borderColor: 'blue',
            alignSelf: 'center',
        },
    });
