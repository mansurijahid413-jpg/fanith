import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { themeType } from '../../interface/theme.type';

interface props {
  title: string;
  activeOpacity?: number;
  loading?: boolean;
  disable?: boolean;
  mainStyle?: ViewStyle | any;
  textStyle?: TextStyle;
  onPress: () => void;
  img?: any;
  icon?: any;
}

export default function CustomButton({
  title,
  activeOpacity = 0.8,
  loading = false,
  disable = false,
  mainStyle,
  textStyle,
  onPress,
  img,
  icon,
}: props) {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const isDisabled = disable || loading;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={activeOpacity}
      disabled={isDisabled}
      style={[styles.container, mainStyle]}
    >
      {loading ? (
        <ActivityIndicator size={30} color={themeColor.white} />
      ) : (
        <View style={styles.content}>
          {img && <Image source={img} style={styles.icon} />}
          {icon && icon}

          <Text style={[styles.text, textStyle]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const createStyle = (theme: themeType) =>
  StyleSheet.create({
    container: {
      height: 48,
      borderRadius: 7,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 20,
      backgroundColor: theme.secondery,
    },
    content: {
      flexDirection: 'row',
      alignItems: 'center',
      columnGap: 15
    },
    icon: {
      marginRight: 10,
      width: 20,
      height: 20,
      resizeMode: 'contain',
    },
    text: {
      color: theme.white,
      fontSize: 16,
    },
  });
