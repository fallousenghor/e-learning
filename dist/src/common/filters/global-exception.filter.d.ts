import { ExceptionFilter, ArgumentsHost } from '@nestjs/common';
export interface ExceptionResponse {
    statusCode: number;
    message: string | string[];
    error?: string;
    timestamp: string;
    path?: string;
}
export declare class GlobalExceptionFilter implements ExceptionFilter {
    catch(exception: unknown, host: ArgumentsHost): void;
}
