import { Module } from '@nestjs/common';
import { PrismaModule } from '../../core/database/prisma.module.js';
import { TaskPrismaRepository } from './infrastructure/task-prisma.repository.js';
import { TASK_REPOSITORY } from './domain/task.types.js';
import { TaskApplicationService } from './application/task.application.service.js';
import { TaskController } from './presentation/http/task.controller.js';

@Module({
  imports: [
    PrismaModule,
  ],
  controllers: [ TaskController ],
  providers: [
    TaskApplicationService,
    { 
      provide: TASK_REPOSITORY,
      useClass: TaskPrismaRepository,
    }
  ],
  exports: [
    TASK_REPOSITORY
  ],
})
export class TaskModule {}
