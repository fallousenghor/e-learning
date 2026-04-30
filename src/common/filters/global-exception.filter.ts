import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

export interface ExceptionResponse {
  statusCode: number;
  message: string | string[];
  error?: string;
  timestamp: string;
  path?: string;
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let error = 'Internal Server Error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object') {
        const resp = exceptionResponse as ExceptionResponse;
        message = resp.message ? String(resp.message) : message;
        error = resp.error || HttpStatus[status] || error;
      } else {
        message = exceptionResponse;
        error = HttpStatus[status] || error;
      }
    }

    const errorMsg = Array.isArray(message)
      ? message.join(', ')
      : String(message);
    const errorResponse = {
      statusCode: status,
      message: errorMsg,
      error,
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    // Log error for debugging
    console.error(
      `[${errorResponse.timestamp}] ${status} ${request.url}`,
      exception,
    );

    response.status(status).json(errorResponse);
  }
}
