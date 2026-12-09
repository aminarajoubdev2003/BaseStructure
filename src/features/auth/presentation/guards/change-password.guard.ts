
import {CanActivate,ExecutionContext,Injectable,HttpStatus} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { AppException } from '../../../../shared/exceptions/app.exception.js';



interface ChangePasswordPayload {
  sub: number;
  uuid: string;
  purpose: 'CHANGE_PASSWORD';
}

@Injectable()
export class ChangePasswordGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: ChangePasswordPayload }>()

    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppException({
        message: 'يجب إرسال Temporary Token',
        errorCode: 'UNAUTHORIZED',
        statusCode: HttpStatus.UNAUTHORIZED
      })
    }

    const token = authHeader.slice(7);
    if (!token) {
      throw new AppException({
        message: 'التوكن غير موجود',
        errorCode: 'INVALID_TOKEN',
        statusCode: HttpStatus.UNAUTHORIZED
      })
    }

    try {
      const payload = await this.jwtService.verifyAsync<ChangePasswordPayload>(token)

      if (
        payload.purpose !== 'CHANGE_PASSWORD' ||
        typeof payload.sub !== 'number' ||
        typeof payload.uuid !== 'string'
      ) {
        throw new AppException({
          message: 'هذا التوكن غير مخصص لتغيير كلمة المرور',
          errorCode: 'INVALID_TOKEN_TYPE',
          statusCode: HttpStatus.UNAUTHORIZED,
        })
      }
      
      request.user = payload
      return true

    } catch (error) {
      if (error instanceof AppException) {
        throw error
      }

      throw new AppException({
        message: 'التوكن غير صالح أو منتهي الصلاحية',
        errorCode: 'INVALID_TOKEN',
        statusCode: HttpStatus.UNAUTHORIZED
      })
    }
  }
}
