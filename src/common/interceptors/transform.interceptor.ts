import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { map, Observable } from 'rxjs';
import { RESPONSE_MESSAGE_KEY } from '../decorators/response-message.decorator.js';
import { ApiResponse } from '../interfaces/api-response.interface.js';
import { PaginatedResult } from '../utils/pagination.util.js';

function isPaginatedResult<T>(result: unknown): result is PaginatedResult<T> {
  return (
    Boolean(result) &&
    typeof result === 'object' &&
    'data' in (result as object) &&
    'message' in (result as object) &&
    'pagination' in (result as object) &&
    Array.isArray((result as PaginatedResult<T>).items)
  );
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  ApiResponse<T>
> {
  constructor(private readonly reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    const { statusCode } = context.switchToHttp().getResponse();

    const customeMessages = this.reflector.getAllAndOverride<string>(
      RESPONSE_MESSAGE_KEY,
      [context.getHandler(), context.getClass()],
    );

    const message = customeMessages ?? 'Request successful';

    return next.handle().pipe(
      map((result) => {
        console.log('interceptos-rsp>>>', result);
        if (isPaginatedResult<T>(result)) {
          return {
            success: true,
            statusCode,
            message: message,
            data: result?.items as unknown as T,
            pagination: result?.meta,
          };
        }

        return {
          success: true,
          statusCode,
          message: message,
          data: (result ?? null) as T,
        };
      }),
    );
  }
}
