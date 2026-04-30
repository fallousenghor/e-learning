import { ConfigService } from '@nestjs/config';
import * as multer from 'multer';
export interface CloudinaryUploadResult {
    url: string;
    publicId: string;
    format: string;
    bytes: number;
}
export declare class CloudinaryService {
    private configService;
    constructor(configService: ConfigService);
    uploadFile(file: Express.Multer.File, folder?: string): Promise<CloudinaryUploadResult>;
    uploadVideo(file: Express.Multer.File, folder?: string): Promise<CloudinaryUploadResult>;
    deleteFile(publicId: string): Promise<void>;
    getMulterConfig(): {
        storage: multer.StorageEngine;
        limits: {
            fileSize: number;
        };
    };
}
