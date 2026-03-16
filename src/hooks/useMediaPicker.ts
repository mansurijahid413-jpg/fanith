import { useState, useCallback } from 'react';
import ImagePicker, { ImageOrVideo, Options } from 'react-native-image-crop-picker';
import { Alert, Platform } from 'react-native';

export type MediaType = 'photo' | 'video' | 'any' | 'gif';

interface MediaResponse {
    uri: string;
    type: string;
    name?: string;
    size?: number;
    width?: number;
    height?: number;
}

export const useMediaPicker = () => {
    const [selectedMedia, setSelectedMedia] = useState<MediaResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const processMedia = (media: ImageOrVideo): MediaResponse => {
        const path = media.path || '';
        const filename = media.filename || path.split('/').pop() || 'file';
        return {
            uri: path,
            type: media.mime || 'image/jpeg',
            name: filename,
            size: media.size,
            width: media.width,
            height: media.height,
        };
    };

    const pickFromGallery = useCallback(async (mediaType: MediaType = 'any', shouldCrop: boolean = false) => {
        setIsLoading(true);
        try {
            const isGif = mediaType === 'gif';
            const options: Options = {
                mediaType: isGif ? 'any' : mediaType,
                compressImageQuality: isGif ? undefined : 0.8,
                cropping: shouldCrop && !isGif && mediaType !== 'video',
            };
            console.log('Pick Media Options:', options);
            const media = await ImagePicker.openPicker(options);

            if (mediaType === 'gif') {
                const isGif = media.mime?.toLowerCase() === 'image/gif' ||
                    media.filename?.toLowerCase().endsWith('.gif') ||
                    media.path.toLowerCase().endsWith('.gif');

                if (isGif) {
                    setSelectedMedia(processMedia(media));
                } else {
                    Alert.alert('Error', 'Only GIF files are allowed');
                }
            } else {
                setSelectedMedia(processMedia(media));
            }
        } catch (error: any) {
            if (error.code !== 'E_PICKER_CANCELLED') {
                console.error('Gallery Error: ', error);
                Alert.alert('Error', 'Failed to pick media from gallery');
            } else {
                console.log('Picker cancelled');
            }
        } finally {
            setIsLoading(false);
        }
    }, []);

    const takePhoto = useCallback(async (mediaType: 'photo' | 'video' = 'photo', shouldCrop: boolean = false) => {
        setIsLoading(true);
        try {
            const media = await ImagePicker.openCamera({
                mediaType: mediaType,
                compressImageQuality: 0.8,
                cropping: shouldCrop && mediaType === 'photo',
            });
            setSelectedMedia(processMedia(media));
        } catch (error: any) {
            if (error.code !== 'E_PICKER_CANCELLED') {
                console.error('Camera Error: ', error);
                Alert.alert('Error', 'Failed to open camera');
            }
        } finally {
            setIsLoading(false);
        }
    }, []);

    const clearMedia = useCallback(() => {
        setSelectedMedia(null);
    }, []);

    return {
        selectedMedia,
        isLoading,
        pickFromGallery,
        takePhoto,
        clearMedia,
    };
};
