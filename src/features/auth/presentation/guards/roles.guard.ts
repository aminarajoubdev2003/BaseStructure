
import {CanActivate,ExecutionContext,Injectable,HttpStatus} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { UserRole } from '../../../../generated/prisma/enums.js';
import { JwtUser } from '../../domain/auth.types.js';
import { AppException } from '../../../../shared/exceptions/app.exception.js';
export const ROLES_KEY = 'roles';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY,
    [
    context.getHandler(),
    context.getClass(),
    ]
    )

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request & { user?: JwtUser }>()
    const user = request.user

    if (!user) {
      throw new AppException({
        message: 'يجب تسجيل الدخول أولاً',
        errorCode: 'UNAUTHORIZED',
        statusCode: HttpStatus.UNAUTHORIZED,
      })
    }

    if (!requiredRoles.includes(user.role)) {
      throw new AppException({
        message: 'ليس لديك صلاحية لتنفيذ هذه العملية',
        errorCode: 'FORBIDDEN',
        statusCode: HttpStatus.FORBIDDEN
      })
    }
    return true
  }
}
