
import { Injectable, Inject, HttpStatus } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AUTH_REPOSITORY } from '../../domain/auth.types.js';
import type { AuthRepository,JwtUser} from '../../domain/auth.types.js';
import { AppException } from '../../../../shared/exceptions/app.exception.js';

interface JwtPayload {
  id: number
  uuid: string
  name: string
  email: string
  role: JwtUser['role']
  isActive: boolean
  purpose?: string
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: AuthRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET!
    })
  }

  async validate(payload: JwtPayload): Promise<JwtUser> {
    if (
      payload.purpose === 'CHANGE_PASSWORD' ||
      typeof payload.id !== 'number' ||
      typeof payload.uuid !== 'string' ||
      typeof payload.email !== 'string'
    ) {
      throw new AppException({
        message: 'التوكن غير صالح',
        errorCode: 'INVALID_TOKEN',
        statusCode: HttpStatus.UNAUTHORIZED
      })
    }

    const user = await this.authRepository.findUserForLogin(payload.email)
    if (!user || user.id !== payload.id  || user.uuid !== payload.uuid) {
      throw new AppException({
        message: 'المستخدم غير موجود',
        errorCode: 'USER_NOT_FOUND',
        statusCode: HttpStatus.UNAUTHORIZED
        })
    }

    if (!user.isActive) {
      throw new AppException({
        message: 'هذا الحساب غير مفعل',
        errorCode: 'USER_NOT_ACTIVE',
        statusCode: HttpStatus.FORBIDDEN
        })
    }

    if (user.role !== 'ADMIN' && user.mustChangePassword) {
      throw new AppException({
        message: 'يجب تغيير كلمة المرور أولاً',
        errorCode: 'PASSWORD_CHANGE_REQUIRED',
        statusCode: HttpStatus.FORBIDDEN
        })
    }

    return {
      id: user.id,
      uuid: user.uuid,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive
    }
  }
}
