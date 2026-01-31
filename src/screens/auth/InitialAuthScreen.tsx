import React, { useCallback, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import Video from 'react-native-video';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import CustomButton from '../../components/buttons/CustomButton';
import { VIDEOS } from '../../assets';
import SafeAreaWrapper from '../../components/hoc/SafeAreaWrapper';
import { TInitialAuthScreenStackProps } from '../../interface/navigation.type';
import { themeType } from '../../interface/theme.type';
import { fontFamily } from '../../utils/fontIcon.utils';
import FastImage from '@d11/react-native-fast-image';

const InitialAuthScreen = ({ navigation }: TInitialAuthScreenStackProps) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyles(themeColor), [themeColor]);

  const onPressSignUp = useCallback(() => {
    navigation.navigate('MainAuthScreen');
  }, []);

  const onPressLogin = useCallback(() => {
    navigation.navigate('LoginScreen');
  }, []);

  return (
    <SafeAreaWrapper
      useSafeArea={false}
      StatusBarStyle="light-content"
      statusBarColor="transparent"
    >
      <View style={styles.container}>
        {/* <Video
          source={VIDEOS.authVideo2}
          style={styles.video}
          resizeMode="cover"
          muted
          repeat
          paused={false}
          ignoreSilentSwitch="obey"
        /> */}
        <FastImage
          source={VIDEOS.FanithAuth}
          style={styles.video}
          resizeMode={FastImage.resizeMode.cover}
        />

        <View style={styles.bottomContainer}>
          <CustomButton
            title="Sign Up"
            onPress={onPressSignUp}
            mainStyle={styles.btn}
            textStyle={styles.btnText}
          />

          <CustomButton
            title="Login"
            onPress={onPressLogin}
            mainStyle={styles.btnSecondary}
            textStyle={styles.btnSecondaryText}
          />
        </View>
      </View>
    </SafeAreaWrapper>
  );
};

export default InitialAuthScreen;

const createStyles = (theme: themeType) =>
  StyleSheet.create({
    container: {
      flex: 1,
      paddingHorizontal: 15,
      paddingVertical: 10,
    },

    video: {
      ...StyleSheet.absoluteFillObject,
    },

    bottomContainer: {
      position: 'absolute',
      bottom: 30,
      left: 15,
      right: 15,
      flexDirection: 'row',
      justifyContent: 'space-between',
    },

    btn: {
      width: '45%',
      borderRadius: 20,
    },

    btnSecondary: {
      width: '45%',
      borderRadius: 20,
      backgroundColor: theme.primaryLight,
    },

    btnText: {
      fontFamily: fontFamily.semifont,
    },

    btnSecondaryText: {
      color: theme.text,
      fontFamily: fontFamily.semifont,
    },
  });
