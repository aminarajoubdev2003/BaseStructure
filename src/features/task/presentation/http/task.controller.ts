import { Controller, Get, Post, Body, UseGuards, Req, HttpStatus, HttpCode } from '@nestjs/common';

import { CreateTaskDto } from './dto/create-task.dto.js';
import { Roles } from '../../../../shared/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../../auth/presentation/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../auth/presentation/guards/roles.guard.js';
import { JwtUser } from '../../../auth/domain/auth.types.js';
import type { TaskRepository } from '../../domain/task.types.js';
import { TASK_REPOSITORY } from '../../domain/task.types.js';
import { TaskApplicationService } from '../../application/task.application.service.js';

@Controller('tasks')
export class TaskController {
constructor(
  private readonly taskApplicationService: TaskApplicationService
) {}

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('PROJECT_MANAGER')
@Post()
createTask( @Body() createTaskDto: CreateTaskDto, @Req() req: Request & { user: JwtUser }) {
return this.taskApplicationService.createTask(createTaskDto,req.user)
}

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('PROJECT_MANAGER','ADMIN')
@HttpCode(HttpStatus.OK)
@Get()
findAllTasks() {
return this.taskApplicationService.findAllTasks()
}

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('PROJECT_MANAGER')
@HttpCode(HttpStatus.OK)
@Get('my-tasks')
findMyTasks(@Req() req: Request & { user: JwtUser }) {
return this.taskApplicationService.findMyTasks( req.user )
}
}