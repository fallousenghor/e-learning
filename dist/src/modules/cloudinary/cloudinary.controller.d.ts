import { CloudinaryService } from './cloudinary.service';
export declare class CloudinaryController {
    private readonly cloudinaryService;
    constructor(cloudinaryService: CloudinaryService);
    uploadAvatar(file: Express.Multer.File): Promise<import("./cloudinary.service").CloudinaryUploadResult>;
    uploadVideo(file: Express.Multer.File): Promise<import("./cloudinary.service").CloudinaryUploadResult>;
    uploadDocument(file: Express.Multer.File): Promise<import("./cloudinary.service").CloudinaryUploadResult>;
    uploadLessonResource(file: Express.Multer.File): Promise<import("./cloudinary.service").CloudinaryUploadResult>;
    deleteFile(publicId: string): Promise<{
        message: string;
    }>;
}
