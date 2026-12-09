import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { PrismaModule } from '../../core/database/prisma.module.js';
import { AuthApplicationService } from './application/auth.application.service.js';
import { JwtAuthGuard } from './presentation/guards/jwt-auth.guard.js';
import { ChangePasswordGuard } from './presentation/guards/change-password.guard.js';
import { RolesGuard } from './presentation/guards/roles.guard.js';
import { AUTH_REPOSITORY } from './domain/auth.types.js';
import { AuthPrismaRepository } from './infrastructure/auth-prisma.repository.js';
import { AuthController } from './presentation/http/auth.controller.js';
import { JwtStrategy } from './presentation/http/jwt.strategy.js';
import { ConfigModule, ConfigService } from '@nestjs/config';


@Module({
  imports: [
    PrismaModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
    imports: [ConfigModule],
    inject: [ConfigService],
    useFactory: (configService: ConfigService) => ({
    secret: configService.getOrThrow<string>('JWT_SECRET'),
    signOptions: {
      expiresIn: '1d',
    }})
  }),
  ],
  controllers: [AuthController],
  providers: [
    AuthApplicationService,
    JwtStrategy,
    JwtAuthGuard,
    ChangePasswordGuard,
    ChangePasswordGuard,
    RolesGuard,
    {
      provide: AUTH_REPOSITORY,
      useClass: AuthPrismaRepository,
    }
  ],
  exports: [
    AuthApplicationService,
    JwtModule,
    JwtAuthGuard,
    ChangePasswordGuard,
    RolesGuard
  ],
})
export class AuthModule {}
