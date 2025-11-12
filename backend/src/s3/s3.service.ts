import { BadRequestException, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { extname } from 'path';
import { v4 as uuid } from 'uuid';
import { S3Client, PutObjectCommand, GetObjectCommand, HeadObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { StatObjectLike, UploadedObjectInfoLike, UploadGroup } from './types/s3.types';
import { PresignDownloadParams, PresignDownloadResponse, PresignUploadParams, PresignUploadResponse, UploadBufferParams, UploadBufferResult }
    from './dtos/s3.dtos';
import * as Minio from 'minio';

@Injectable()
export class S3Service implements OnModuleInit {
    private readonly bucket = process.env.S3_BUCKET_NAME!;
    private readonly region = process.env.AWS_REGION!;
    private readonly minioBucket = process.env.MINIO_BUCKET_NAME!;

    private readonly s3 = new S3Client({
        region: this.region,
        credentials: {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
        },
    });

    private readonly minio = new Minio.Client({
        endPoint: process.env.MINIO_ENDPOINT!,
        port: parseInt(process.env.MINIO_PORT!, 10),
        useSSL: (process.env.MINIO_USE_SSL ?? 'false') === 'true',
        accessKey: process.env.MINIO_ACCESS_KEY!,
        secretKey: process.env.MINIO_SECRET_KEY!,
    });

    private readonly mimeDocument = new Set([
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ]);
    
    private readonly mimeAudio = new Set([
        'audio/mp4', 'audio/wav', 'audio/webm'
    ]);

    private readonly mimeVideo = new Set([
        'video/mp4', 'video/webm'
    ]);

    private readonly inlineMimes = new Set([
        'application/pdf',
        'image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml',
        'audio/mp4', 'audio/wav', 'audio/webm',
        'video/mp4', 'video/webm',
        'text/plain'
    ]);

    async onModuleInit() {
        this.assertValidBucketName(this.minioBucket);
        await this.ensureBucketExists();
    }

    private assertValidBucketName(name: string) {
        const re = /^[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])$/;
        if (!re.test(name)) {
            throw new BadRequestException(
                `MINIO_BUCKET_NAME inválido: "${name}". Use apenas [a-z0-9-], 3–63 chars, sem underscores.`
            );
        }
    }

    private async ensureBucketExists() {
        const exists = await this.minio.bucketExists(this.minioBucket);
        if (!exists) {
            await this.minio.makeBucket(this.minioBucket, 'us-east-1');
            console.log(`Bucket "${this.minioBucket}" criado.`);
        }
    }

    private checkMime(contentType: string, group: UploadGroup | UploadGroup[] = 'any') {
        const lc = (contentType || '').toLowerCase();

        if (!group || group === 'any' || (Array.isArray(group) && group.length === 0)) return;

        const groups = Array.isArray(group) ? group : [group];

        const ok = groups.some((g) =>
            (g === 'document' && this.mimeDocument.has(lc)) ||
            (g === 'audio' && this.mimeAudio.has(lc)) ||
            (g === 'video' && this.mimeVideo.has(lc))
        );

        if (!ok) {
            throw new BadRequestException(
                `Mime type não permitido (${contentType}). Grupos aceitos: ${groups.join(', ')}`
            );
        }
    }

    private clampExpiry(seconds: number, min = 60, max = 3600) {
        return Math.min(Math.max(seconds, min), max);
    }

    private makeKey(folder: string, originalFileName: string, keyPrefix?: string[]) {
        const ext = (extname(originalFileName) || '').toLowerCase();
        const parts = [folder, ...(keyPrefix ?? []), `${uuid()}${ext}`].filter(Boolean);
        return parts.join('/');
    }

    async presignUpload(params: PresignUploadParams): Promise<PresignUploadResponse> {
        const { originalFileName, contentType, folder, keyPrefix, group = 'any' } = params;
        this.checkMime(contentType, group);

        const key = this.makeKey(folder, originalFileName, keyPrefix);
        const expiresIn = this.clampExpiry(params.expiresIn);
        const command = new PutObjectCommand({
            Bucket: this.bucket,
            Key: key,
            ContentType: contentType,
        });

        const uploadUrl = await getSignedUrl(this.s3, command, { expiresIn });
        const expiresAt = new Date(Date.now() + expiresIn * 1000);

        return { key, uploadUrl, contentType, expiresAt };
    }

    async presignUploadMinio(params: PresignUploadParams): Promise<PresignUploadResponse> {
        const { originalFileName, contentType, folder, keyPrefix, group = 'any' } = params;
        this.checkMime(contentType, group);

        const key = this.makeKey(folder, originalFileName, keyPrefix);
        const expiresIn = this.clampExpiry(params.expiresIn);

        const uploadUrl = await this.minio.presignedPutObject(this.minioBucket, key, expiresIn);
        const expiresAt = new Date(Date.now() + expiresIn * 1000);

        return { key, uploadUrl, contentType, expiresAt };
    }

    async presignDownload(params: PresignDownloadParams): Promise<PresignDownloadResponse> {
        const { key, fileName, contentType } = params;

        try {
            await this.s3.send(new HeadObjectCommand({ Bucket: this.bucket, Key: key }));
        } catch {
            throw new NotFoundException('Arquivo não encontrado');
        }

        const expiresIn = this.clampExpiry(params.expiresIn);
        const command = new GetObjectCommand({
            Bucket: this.bucket,
            Key: key,
            ResponseContentDisposition: `${params.asAttachment ? 'attachment' : 'inline'}; filename="${fileName ?? key.split('/').pop()}"`,
            ...(contentType ? { ResponseContentType: contentType } : {}),
        });

        const url = await getSignedUrl(this.s3, command, { expiresIn });
        return { url, expiresAt: new Date(Date.now() + expiresIn * 1000) };
    }

    async presignDownloadMinio(params: PresignDownloadParams): Promise<PresignDownloadResponse> {
        const { key, fileName, contentType } = params;

        try {
            await this.minio.statObject(this.minioBucket, key);
        } catch {
            throw new NotFoundException('Arquivo não encontrado');
        }

        const expiresIn = this.clampExpiry(params.expiresIn);

        const respHeaders: Record<string, string> = {
            'response-content-disposition': `${params.asAttachment ? 'attachment' : 'inline'}; filename="${fileName ?? key.split('/').pop()}"`,
        };
        if (contentType) respHeaders['response-content-type'] = contentType;

        const url = await this.minio.presignedGetObject(this.minioBucket, key, expiresIn, respHeaders);
        return { url, expiresAt: new Date(Date.now() + expiresIn * 1000) };
    }

    async uploadBuffer(params: UploadBufferParams): Promise<UploadBufferResult> {
        this.checkMime(params.contentType, params.group ?? 'any');

        const key = this.makeKey(params.folder, params.originalFileName, params.keyPrefix);

        const put = await this.s3.send(
            new PutObjectCommand({
                Bucket: this.bucket,
                Key: key,
                Body: params.buffer,
                ContentType: params.contentType,
            }),
        );

        return { key, etag: put.ETag?.replace(/"/g, '') };
    }

    async uploadBufferMinio(params: UploadBufferParams): Promise<UploadBufferResult> {
        this.checkMime(params.contentType, params.group ?? 'any');

        const key = this.makeKey(params.folder, params.originalFileName, params.keyPrefix);

        const putRes = await this.minio.putObject(
            this.minioBucket,
            key,
            params.buffer,
            params.buffer.length,
            { 'Content-Type': params.contentType }
        );

        const etagFromPut = this.normalizeEtag((putRes as UploadedObjectInfoLike)?.etag);

        const finalEtag =
            etagFromPut ??
            this.normalizeEtag((await this.minio.statObject(this.minioBucket, key) as StatObjectLike).etag);

        return { key, etag: finalEtag };
    }

    async deleteObjectMinio(key: string): Promise<void> {
        await this.minio.removeObject(this.minioBucket, key);
    }

    async headObjectMinio(key: string) {
        return this.minio.statObject(this.minioBucket, key);
    }

    async existsMinio(key: string): Promise<boolean> {
        try {
            await this.minio.statObject(this.minioBucket, key);
            return true;
        } catch {
            return false;
        }
    }

    async deleteObject(key: string): Promise<void> {
        await this.s3.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
    }

    async headObject(key: string) {
        return this.s3.send(new HeadObjectCommand({ Bucket: this.bucket, Key: key }));
    }

    async exists(key: string): Promise<boolean> {
        try {
            await this.s3.send(new HeadObjectCommand({ Bucket: this.bucket, Key: key }));
            return true;
        } catch {
            return false;
        }
    }

    canInline(contentType: string) {
        return this.inlineMimes.has((contentType || '').toLowerCase());
    }

    private normalizeEtag(etag: unknown): string | undefined {
        return typeof etag === 'string' && etag.length ? etag.replace(/"/g, '') : undefined;
    }
}
