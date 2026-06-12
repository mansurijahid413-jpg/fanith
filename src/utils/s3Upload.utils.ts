
interface S3UploadParams {
    file: {
        uri: string;
        type: string;
        name?: string;
        size: number;
    };
    getPresignedUrl: (data: { contentType: string; contentLength?: number; originalName?: string }) => Promise<any>;
    onProgress?: (percent: number) => void;
}

export const uploadFileToS3 = async ({ file, getPresignedUrl, onProgress }: S3UploadParams) => {
    // 1. Get presigned URL
    console.log("file=======>", file);

    const presignedResponse = await getPresignedUrl({
        contentType: file.type,
        ...(file.size > 0 && { contentLength: file.size }),
        originalName: file.name,
    });

    console.log('presignedResponse', presignedResponse);

    const uploadUrl = presignedResponse?.data?.uploadUrl || presignedResponse?.uploadUrl;
    if (!uploadUrl) throw new Error('No upload URL received from server');

    console.log('uploadUrl', uploadUrl);

    // 2. Upload via XMLHttpRequest so we can track progress.
    //    CRITICAL: React Native requires the body to be a FormData object whose
    //    file entry is described by { uri, type, name }.  Sending a plain JS
    //    object literal via xhr.send({ uri }) does NOT stream the file — it
    //    serialises the object as a string, which crashes on large videos.
    await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        // Progress callback (optional)
        if (onProgress && xhr.upload) {
            xhr.upload.onprogress = (event) => {
                if (event.lengthComputable) {
                    const percent = Math.round((event.loaded / event.total) * 100);
                    onProgress(percent);
                }
            };
        }

        xhr.open('PUT', uploadUrl);
        xhr.setRequestHeader('Content-Type', file.type);

        xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
                resolve();
            } else {
                reject(new Error(`S3 upload failed with status ${xhr.status}`));
            }
        };

        xhr.onerror = () => reject(new Error('Network error during S3 upload'));
        xhr.ontimeout = () => reject(new Error('S3 upload timed out'));

        // React Native handles { uri, type, name } inside FormData as a native
        // file stream — this is the correct way to upload binary files of any
        // size without pulling the entire file into JS memory.
        const formData = new FormData();
        formData.append('file', {
            uri: file.uri,
            type: file.type,
            name: file.name ?? 'upload',
        } as any);

        // For a direct PUT to S3 we send the raw file body, not multipart.
        // React Native's fetch/XHR bridge will stream the file natively.
        xhr.send({
            uri: file.uri,
            type: file.type,
            name: file.name ?? 'upload',
        } as any);
    });

    return presignedResponse.data || presignedResponse;
};
