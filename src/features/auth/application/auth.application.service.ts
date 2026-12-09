import { HttpStatus, Inject, Injectable } from "@nestjs/common";
import { AUTH_REPOSITORY } from "../domain/auth.types.js";
import type {AuthRepository,JwtUser } from '../domain/auth.types.js';
import { JwtService } from "@nestjs/jwt";
import { CreateUserDto } from "../presentation/http/dto/create-user.dto.js";
import { AppException } from "../../../shared/exceptions/app.exception.js";
import * as bcrypt from 'bcrypt';
import { successResponse } from "../../../shared/utils/response.util.js";
import { randomBytes } from 'crypto';
import { LoginDto } from "../presentation/http/dto/login.dto.js";

@Injectable()
export class AuthApplicationService {
  constructor(
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: AuthRepository,
    private readonly jwtService: JwtService,
  ) {}
  async createUser(createUserDto: CreateUserDto){
    const existingUser = await this.authRepository.findUserByEmail(createUserDto.email)
      
    if( existingUser ) {
      throw new AppException({
      message: 'هذا الإيميل موجود مسبقا',
      errorCode: 'EMAIL_ALERADY_EXSIST',
      statusCode: HttpStatus.CONFLICT,
      })
    }

    const temporaryPassword = randomBytes(8).toString('hex')
    const hashedPassword = await bcrypt.hash(temporaryPassword, 10)
    const user = await this.authRepository.createUser({
       name: createUserDto.name,
       email: createUserDto.email,
       password: hashedPassword,
       role: createUserDto.role
    })

    return successResponse({
      response: {
        name: user.name,
        email: user.email,
        role: user.role,
        password: temporaryPassword
      }
    })
  }

  async login(loginDto: LoginDto){
    const user = await this.authRepository.findUserForLogin(loginDto.email)

    if (!user) {
      throw new AppException({
        message: 'اسم المستخدم أو كلمة المرور غير صحيحة',
        errorCode: 'INVALID_CREDENTIALS',
        statusCode: HttpStatus.UNAUTHORIZED,
      })
    }

    if (!user.isActive) {
      throw new AppException({
        message: 'هذا الحساب غير مفعل',
        errorCode: 'USER_NOT_ACTIVE',
        statusCode: HttpStatus.FORBIDDEN,
      })
    }

    const isMatch = await bcrypt.compare(loginDto.password, user.password)
    if (!isMatch) {
      throw new AppException({
        message: 'اسم المستخدم أو كلمة المرور غير صحيحة',
        errorCode: 'INVALID_CREDENTIALS',
        statusCode: HttpStatus.UNAUTHORIZED,
      })
    }

    if (user.role !== 'ADMIN' && user.mustChangePassword) {
      const payload = {
        sub: user.id,
        uuid: user.uuid,
        purpose: 'CHANGE_PASSWORD',
        }
        const temporaryToken = this.jwtService.sign(payload, {expiresIn: '10m'})
        return successResponse({
        response: {
        requiresPasswordChange: true,
        token: temporaryToken
        }
        })
    }

    const payload: JwtUser = {
      id: user.id,
      uuid: user.uuid,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive
    }

    const accessToken = this.jwtService.sign(payload)
    return successResponse({
      response: {
        uuid: user.uuid,
        name: user.name,
        email: user.email,
        token: accessToken,
      }
    })
  }

  async changePassword(tokenPayload: { uuid: string }, newPassword: string) {
  const user = await this.authRepository.findUserForPasswordChange(tokenPayload.uuid)

  if (!user) {
    throw new AppException({
      message: 'المستخدم غير موجود',
      errorCode: 'USER_NOT_FOUND',
      statusCode: HttpStatus.NOT_FOUND
    })
  }

  if (!user.mustChangePassword || user.role === 'ADMIN') {
    throw new AppException({
      message: 'لا يمكنك  تغيير كلمة المرور',
      errorCode: 'PASSWORD_CHANGE_NOT_REQUIRED',
      statusCode: HttpStatus.FORBIDDEN,
    });
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10)
  await this.authRepository.changePassword(user.uuid,hashedPassword)

  
  const payload: JwtUser = {
    id: user.id,
    uuid: user.uuid,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive
  }
  const accessToken = this.jwtService.sign(payload);

  return successResponse({
    response: {
      uuid: user.uuid,
      name: user.name,
      email: user.email,
      token: accessToken
    }
  })
  }

  async activateUser(id: number) {
    const existUser = await this.authRepository.findUserById(id)
    if (!existUser) {
    throw new AppException({
      message: 'المستخدم غير موجود',
      errorCode: 'USER_NOT_FOUND',
      statusCode: HttpStatus.NOT_FOUND
    })
    }

    if (existUser.isActive) {
    throw new AppException({
      message: 'المستخدم مفعل بالفعل',
      errorCode: 'USER_ALREADY_ACTIVE',
      statusCode: HttpStatus.CONFLICT
    })
    }

    await this.authRepository.activateUser(id);

    return successResponse({
    response: {
      message: 'تم تفعيل المستخدم بنجاح',
    }
  })
  }

  async deactivateUser(id: number) {
    const existUser = await this.authRepository.findUserById(id)
    if (!existUser) {
    throw new AppException({
      message: 'المستخدم غير موجود',
      errorCode: 'USER_NOT_FOUND',
      statusCode: HttpStatus.NOT_FOUND
    })
    }

    if (!existUser.isActive) {
    throw new AppException({
      message: 'المستخدم  غير مفعل ',
      errorCode: 'USER_ALREADY_NOTACTIVE',
      statusCode: HttpStatus.CONFLICT
    })
    }

    await this.authRepository.deactivateUser(id);

    return successResponse({
    response: {
      message: 'تم إلغاء تفعيل المستخدم بنجاح',
    }
  })
  }

  async findProfileByUuid(tokenPayload: { uuid: string }) {
    const user = await this.authRepository.findProfileByUuid(tokenPayload.uuid)

    if (!user) {
    throw new AppException({
    message: 'المستخدم غير موجود',
    errorCode: 'USER_NOT_FOUND',
    statusCode: HttpStatus.NOT_FOUND,
    })
    }
    
    return successResponse({
    response: {
      uuid: user.uuid,
      name: user.name
    }
    })
  }
}
