// common/filters/http-exception.filter.ts
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // 1. Only trust messages from explicit NestJS HttpExceptions (400, 401, 404, 409, etc.)
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      let message: string | string[] = exception.message;
      let error = 'Error';

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (exceptionResponse && typeof exceptionResponse === 'object') {
        const resObj = exceptionResponse as Record<string, any>;
        message = resObj.message ?? message;
        error = resObj.error ?? error;
      }

      return response.status(status).json({
        success: false,
        statusCode: status,
        message,
        error,
        data: null,
        // path: request.url,
        // timestamp: new Date().toISOString(),
      });
    }

    // 2. Log unexpected errors (Prisma, TypeError, etc.) privately on the server
    this.logger.error(
      `Unhandled error on ${request.method} ${request.url}`,
      exception instanceof Error ? exception.stack : String(exception),
    );

    // 3. Return a safe, generic 500 message to the client
    return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      success: false,
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
      error: 'Internal Server Error',
      data: null,
      // path: request.url,
      // timestamp: new Date().toISOString(),
    });
  }
}
