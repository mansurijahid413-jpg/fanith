
interface S3UploadParams {
    file: {
        uri: string;
        type: string;
        name?: string;
        size: number;
    };
    getPresignedUrl: (data: { contentType: string; contentLength: number; originalName?: string }) => Promise<any>;
}

export const uploadFileToS3 = async ({ file, getPresignedUrl }: S3UploadParams) => {
    try {
        // 1. Get presigned URL
        const presignedResponse = await getPresignedUrl({
            contentType: file.type,
            contentLength: file.size,
            originalName: file.name,
        });

        console.log("presignedResponse", presignedResponse);

        const uploadUrl = presignedResponse?.data?.uploadUrl || presignedResponse?.uploadUrl;
        if (!uploadUrl) throw new Error('No upload URL');

        console.log("uploadUrl", uploadUrl);


        // 2. Upload using XMLHttpRequest (ANDROID SAFE)
        await new Promise<void>((resolve, reject) => {
            const xhr = new XMLHttpRequest();

            xhr.open('PUT', uploadUrl);

            xhr.setRequestHeader('Content-Type', file.type);
            xhr.setRequestHeader('Content-Length', String(file.size));

            xhr.onload = () => {
                if (xhr.status === 200) {
                    resolve();
                } else {
                    reject(new Error(`S3 upload failed: ${xhr.status}`));
                }
            };

            xhr.onerror = () => reject(new Error('XHR upload failed'));

            xhr.send({
                uri: file.uri,
                type: file.type,
                name: file.name ?? 'upload',
            } as any);
        });

        return presignedResponse.data || presignedResponse;
    } catch (error) {
        console.error('File Upload Error:', error);
        throw error;
    }
};
