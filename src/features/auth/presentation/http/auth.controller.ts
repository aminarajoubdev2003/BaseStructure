import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { CreateUserDto } from './dto/create-user.dto.js';
import { AuthApplicationService } from '../../application/auth.application.service.js';
import { Public } from '../../../../shared/decorators/public.decorator.js';
import { Roles } from '../../../../shared/decorators/roles.decorator.js';
import { RolesGuard } from '../guards/roles.guard.js';
import { JwtAuthGuard } from '../guards/jwt-auth.guard.js';
import { LoginDto } from './dto/login.dto.js';
import { ChangePasswordGuard } from '../guards/change-password.guard.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import * as bcrypt from 'bcrypt';
import { JwtUser } from '../../domain/auth.types.js';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authApplicationService: AuthApplicationService,
  ) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post('create-user')
  creatUser(@Body() createUserDto: CreateUserDto) {
    return this.authApplicationService.createUser(createUserDto)
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() loginDto: LoginDto) {
    return this.authApplicationService.login(loginDto)
  }

  @UseGuards(ChangePasswordGuard)
  @Post('change-password')
  changePassword(@Body() changePasswordDto: ChangePasswordDto, @Req() req: Request & { user: JwtUser }) {
    return this.authApplicationService.changePassword(req.user, changePasswordDto.newPassword)
  }

  @Get('my-profile')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  findProfileByUuid(@Req() req: Request & { user: JwtUser }) {
    return this.authApplicationService.findProfileByUuid(req.user)
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch('active-user/:id')
  activeUser(@Param('id' , ParseIntPipe) id: number) {
    return this.authApplicationService.activateUser(id)
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch('deactive-user/:id')
  deactivateUser(@Param('id' , ParseIntPipe) id: number) {
  return this.authApplicationService.deactivateUser(id)
  }

  

}
