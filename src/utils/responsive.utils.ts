import { Dimensions, Platform, PixelRatio } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Guideline sizes are based on standard ~5" screen mobile device (e.g. iPhone 11)
const guidelineBaseWidth = 375;
const guidelineBaseHeight = 812;

/**
 * Converts provided width percentage to independent pixel (dp).
 * @param widthPercent The percentage of screen's width that UI element should take up.
 * @return number The calculated dp.
 */
export const wp = (widthPercent: number | string) => {
    const elemWidth = typeof widthPercent === "number" ? widthPercent : parseFloat(widthPercent);
    return PixelRatio.roundToNearestPixel(SCREEN_WIDTH * elemWidth / 100);
};

/**
 * Converts provided height percentage to independent pixel (dp).
 * @param heightPercent The percentage of screen's height that UI element should take up.
 * @return number The calculated dp.
 */
export const hp = (heightPercent: number | string) => {
    const elemHeight = typeof heightPercent === "number" ? heightPercent : parseFloat(heightPercent);
    return PixelRatio.roundToNearestPixel(SCREEN_HEIGHT * elemHeight / 100);
};

/**
 * Scale value based on screen width.
 * @param size The value to scale.
 * @return number Scaled value.
 */
export const scale = (size: number) => (SCREEN_WIDTH / guidelineBaseWidth) * size;

/**
 * Scale value based on screen height.
 * @param size The value to scale.
 * @return number Scaled value.
 */
export const verticalScale = (size: number) => (SCREEN_HEIGHT / guidelineBaseHeight) * size;

/**
 * Moderately scale value based on screen width.
 * Useful for font sizes, padding, etc. where you don't want extreme scaling.
 * @param size The value to scale.
 * @param factor Default is 0.5. For small devices like Samsung Flip, scales down more aggressively.
 * @return number Scaled value.
 */
export const moderateScale = (size: number, factor = (SCREEN_WIDTH < 380 || SCREEN_HEIGHT < 700) ? 0.8 : 0.5) => size + (scale(size) - size) * factor;

/**
 * Moderately scale value based on screen height.
 * @param size The value to scale.
 * @param factor Default is 0.5. For small devices like Samsung Flip, scales down more aggressively.
 * @return number Scaled value.
 */
export const moderateVerticalScale = (size: number, factor = (SCREEN_WIDTH < 380 || SCREEN_HEIGHT < 700) ? 0.8 : 0.5) => size + (verticalScale(size) - size) * factor;

export const s = scale;
export const vs = verticalScale;
export const ms = moderateScale;
export const mvs = moderateVerticalScale;

export { SCREEN_WIDTH, SCREEN_HEIGHT };
