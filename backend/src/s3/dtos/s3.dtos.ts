import { UploadGroup } from "../types/s3.types";

export class UploadBufferParams {
    buffer: Buffer;
    contentType: string;
    folder: string;
    originalFileName: string;
    keyPrefix?: string[];
    group?: UploadGroup | UploadGroup[];
}

export class UploadBufferResult {
    key: string;
    etag?: string;
}

export class PresignUploadParams {
    originalFileName: string;
    contentType: string;
    folder: string;
    keyPrefix?: string[];
    expiresIn: number;
    group?: UploadGroup | UploadGroup[];
}

export class PresignUploadResponse {
    key: string;
    uploadUrl: string;
    contentType?: string;
    expiresAt: Date;
}

export class PresignDownloadParams {
    key: string;
    expiresIn: number;
    asAttachment?: boolean;
    fileName?: string;
    contentType?: string;
}

export interface PresignDownloadResponse {
    url: string;
    expiresAt: Date;
}