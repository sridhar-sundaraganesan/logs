import { randomUUID } from 'crypto';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

import {
	CallHandler,
	ExecutionContext,
	Injectable,
	Logger,
	NestInterceptor,
} from '@nestjs/common';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;

    // ✅ Generate or reuse correlation ID
    const correlationId = request.headers['x-correlation-id'] || randomUUID();
    request.correlationId = correlationId;

    const startTime = Date.now();

    // ✅ Structured incoming request log
    this.logger.log(
      JSON.stringify({
        correlationId,
        event: 'Incoming Request',
        method,
        url,
        userAgent: request.get('user-agent'),
        // ⚠️ Do NOT log sensitive data like JWTs or full request body
      }),
    );

    return next.handle().pipe(
      tap({
        next: () => {
          const elapsedTime = Date.now() - startTime;
          this.logger.log(
            JSON.stringify({
              correlationId,
              event: 'Response',
              method,
              url,
              durationMs: elapsedTime,
              statusCode: 200,
            }),
          );
        },
        error: (error) => {
          const elapsedTime = Date.now() - startTime;
          this.logger.error(
            JSON.stringify({
              correlationId,
              event: 'Error',
              method,
              url,
              durationMs: elapsedTime,
              message: error.message,
              // ⚠️ Exclude sensitive error details (stack traces, tokens)
            }),
          );
        },
      }),
    );
  }
}
