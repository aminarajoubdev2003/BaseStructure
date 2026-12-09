import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../core/database/prisma.service.js";
import type {CreatedTaskRecord,CreateTaskData,TaskRecord,TaskRepository} from '../domain/task.types.js';

@Injectable()
export class TaskPrismaRepository implements TaskRepository {
    constructor(private readonly prisma: PrismaService) {}

    async createTask( data: CreateTaskData ): Promise<CreatedTaskRecord> {
    return this.prisma.task.create({
      data: {
       title: data.title,
       description: data.description,
       createdBy: data.createdBy
      },
      select: {
      uuid: true,
      title: true,
      description: true,
      status: true,
      creator: {
        select: {
          uuid: true,
          name: true,
          role: true,
          isActive: true
        }
      }
    }})
    }

    findAllTasks(): Promise<TaskRecord[]> {
    return this.prisma.task.findMany({
      select:{
        id: true,
        uuid: true,
        title: true,
        description: true,
        status: true
      }
    })
    }

    async findTasksForProjectManager(ProjectManagerId: number): Promise<TaskRecord []> {
      return this.prisma.task.findMany({
      where: { createdBy: ProjectManagerId },
      select:{
        id: true,
        uuid: true,
        title: true,
        description: true,
        status: true
      }
    })
    }


  async existsTaskByTitle(createdBy: number,title: string): Promise<boolean> {
  const task = await this.prisma.task.findUnique({
    where: {
      createdBy_title: {
        createdBy,
        title,
      },
    },
    select: {
      id: true,
    },
  });

  return !!task;
}
}

