import React, { forwardRef, useCallback, useMemo } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import BottomSheet, {
    BottomSheetBackdrop,
    BottomSheetView,
    BottomSheetScrollView
} from '@gorhom/bottom-sheet';
import { themeType } from '@/interface/theme.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

interface CustomBottomSheetProps {
    children: React.ReactNode;
    snapPoints?: string[];
    enablePanDownToClose?: boolean;
    onClose?: () => void;
    onChange?: (index: number) => void;
    title?: string;
    enableDynamicSizing?: boolean;
}

const CustomBottomSheet = forwardRef<BottomSheet, CustomBottomSheetProps>(
    ({ children, snapPoints, enablePanDownToClose = true, onClose, onChange, title, enableDynamicSizing = false }, ref) => {
        const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
        const styles = useMemo(() => createStyles(themeColor), [themeColor]);

        const defaultSnapPoints = useMemo(() => ['50%'], []);
        const finalSnapPoints = snapPoints || defaultSnapPoints;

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

        return (
            <BottomSheet
                ref={ref}
                index={-1}
                snapPoints={finalSnapPoints}
                enablePanDownToClose={enablePanDownToClose}
                enableDynamicSizing={false}
                backdropComponent={renderBackdrop}
                backgroundStyle={styles.background}
                handleIndicatorStyle={styles.indicator}
                onClose={onClose}
                onChange={onChange}
                keyboardBlurBehavior="restore"
                android_keyboardInputMode="adjustResize"
            >
                <BottomSheetView style={styles.container}>
                    {title && (
                        <View style={styles.header}>
                            <Text style={styles.title}>{title}</Text>
                            <View style={styles.divider} />
                        </View>
                    )}

                    {children}
                </BottomSheetView>
            </BottomSheet>
        );
    }
);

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
        },
        title: {
            fontSize: 18,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 12,
        },
        divider: {
            width: 40,
            height: 2,
            backgroundColor: theme.text, // Simulating the line under "Tags" in the image if that's what it was.
            // Actually the image showed a handle AND a line under "Tags". 
            // The handle is provided by BottomSheet. 
            // The line under "Tags" looked like a separator.
            // Let's rely on children for specific styling if complex.
            display: 'none'
        }
    });

export default CustomBottomSheet;
