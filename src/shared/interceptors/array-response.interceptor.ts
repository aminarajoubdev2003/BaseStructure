import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { map, Observable } from 'rxjs';

@Injectable()
export class ArrayResponseInterceptor implements NestInterceptor {
  intercept(
    _context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    return next.handle().pipe(
      map((data): unknown | unknown[] => {
        if (data == null) {
          return [];
        }

        if (Array.isArray(data)) {
          return data;
        }

        if (typeof data === 'object') {
          return [data];
        }

        return data;
      }),
    );
  }
}
