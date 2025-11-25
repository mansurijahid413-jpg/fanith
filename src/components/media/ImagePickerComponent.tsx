import { Alert, Platform } from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import { PERMISSIONS, check, request, RESULTS } from 'react-native-permissions';
import { CheckMediaPermissions } from '../../utils/permission.utils';

export interface ImagePickerResult {
    uri: string;
    width: number;
    height: number;
    mime: string;
    size: number;
}

export interface ImagePickerOptions {
    width?: number;
    height?: number;
    cropping?: boolean;
    cropperCircleOverlay?: boolean;
    compressImageQuality?: number;
    mediaType?: 'photo' | 'video' | 'any';
}

/**
 * ----------- CAMERA PERMISSION -------------
 */
export const checkCameraPermission = async (): Promise<boolean> => {
    try {
        const permission = Platform.select({
            ios: PERMISSIONS.IOS.CAMERA,
            android: PERMISSIONS.ANDROID.CAMERA,
        });

        if (!permission) return false;

        const result = await check(permission);

        switch (result) {
            case RESULTS.GRANTED:
                return true;

            case RESULTS.DENIED: {
                const requestResult = await request(permission);
                return requestResult === RESULTS.GRANTED;
            }

            case RESULTS.BLOCKED:
                Alert.alert(
                    'Camera Permission',
                    'Please enable camera permission from settings to take photos.',
                    [{ text: 'OK' }],
                );
                return false;

            default:
                return false;
        }
    } catch (err) {
        console.error('Camera Permission Error:', err);
        return false;
    }
};

/**
 * ----------- OPEN CAMERA -------------
 */
export const openCamera = async (
    options?: ImagePickerOptions,
): Promise<ImagePickerResult | null> => {
    try {
        // const hasPermission = await checkCameraPermission();
        // if (!hasPermission) return null;

        const image = await ImagePicker.openCamera({
            width: options?.width ?? 500,
            height: options?.height ?? 500,
            cropping: options?.cropping ?? true,
            cropperCircleOverlay: options?.cropperCircleOverlay ?? true,
            compressImageQuality: options?.compressImageQuality ?? 0.8,
            mediaType: options?.mediaType ?? 'photo',
        });

        return {
            uri: image.path,
            width: image.width,
            height: image.height,
            mime: image.mime,
            size: image.size,
        };
    } catch (error: any) {
        if (error.code !== 'E_PICKER_CANCELLED') {
            console.error('Camera Error:', error);
            Alert.alert('Error', 'Failed to open camera. Please try again.');
        }
        return null;
    }
};

/**
 * ----------- OPEN GALLERY -------------
 */
export const openGallery = async (
    options?: ImagePickerOptions,
): Promise<ImagePickerResult | null> => {
    try {
        // const permissionResult = await CheckMediaPermissions();
        // if (!permissionResult.status) return null;

        const image = await ImagePicker.openPicker({
            width: options?.width ?? 500,
            height: options?.height ?? 500,
            cropping: options?.cropping ?? true,
            cropperCircleOverlay: options?.cropperCircleOverlay ?? true,
            compressImageQuality: options?.compressImageQuality ?? 0.8,
            mediaType: options?.mediaType ?? 'photo',
        });

        return {
            uri: image.path,
            width: image.width,
            height: image.height,
            mime: image.mime,
            size: image.size,
        };
    } catch (error: any) {
        if (error.code !== 'E_PICKER_CANCELLED') {
            console.error('Gallery Error:', error);
            Alert.alert('Error', 'Failed to open gallery. Please try again.');
        }
        return null;
    }
};

/**
 * ----------- SHOW CHOICE ALERT -------------
 */
export const showImagePicker = async (
    options?: ImagePickerOptions,
): Promise<ImagePickerResult | null> => {
    return new Promise(resolve => {
        Alert.alert(
            'Select Photo',
            'Choose an option to add your profile photo',
            [
                {
                    text: 'Take Photo',
                    onPress: async () => resolve(await openCamera(options)),
                },
                {
                    text: 'Choose from Gallery',
                    onPress: async () => resolve(await openGallery(options)),
                },
                {
                    text: 'Cancel',
                    style: 'cancel',
                    onPress: () => resolve(null),
                },
            ],
            { cancelable: true, onDismiss: () => resolve(null) },
        );
    });
};
