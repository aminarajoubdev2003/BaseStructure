import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './core/database/prisma.module.js';
import { AuthModule } from './features/auth/auth.module.js';
import { TaskModule } from './features/task/task.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
    isGlobal: true
  }),
  PrismaModule,
  AuthModule,
  TaskModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
