import { HttpStatus, Inject, Injectable } from "@nestjs/common";
import { TASK_REPOSITORY } from '../domain/task.types.js';
import type { TaskRepository } from '../domain/task.types.js';
import { CreateTaskDto } from "../presentation/http/dto/create-task.dto.js";
import { AppException } from "../../../shared/exceptions/app.exception.js";
import { successResponse } from "../../../shared/utils/response.util.js";
import { JwtUser } from "../../auth/domain/auth.types.js";

@Injectable()
export class TaskApplicationService {
  constructor(
    @Inject(TASK_REPOSITORY)
    private readonly taskRepository: TaskRepository
  ) {}
  async createTask(createTaskDto: CreateTaskDto , user: JwtUser) {
    const existingTask = await this.taskRepository.existsTaskByTitle(user.id, createTaskDto.title)

    if (existingTask) {
      throw new AppException({
        message: 'هذه المهمة  موجودة مسبقا',
        errorCode: 'TASK_ALERADY_EXSIST',
        statusCode: HttpStatus.CONFLICT,
      });
    }

    const task = await this.taskRepository.createTask({
      title: createTaskDto.title,
      description: createTaskDto.description,
      createdBy: user.id
    })

    return successResponse({
      response: {
      uuid: task.uuid,
      title: task.title,
      description: task.description,
      status: task.status,
      creator: {
        uuid: task.creator.uuid,
        name: task.creator.name,
        role: task.creator.role,
        isActive: task.creator.isActive
        }
      },
    });
  }

  async findAllTasks() {
   const tasks = await this.taskRepository.findAllTasks()

   return successResponse({
    response: tasks.map((task) => ({
    uuid: task.uuid,
    title: task.title,
    description: task.description,
    status: task.status,
  })),
    })
  }

  async findMyTasks(user: JwtUser) {
  const tasks = await this.taskRepository.findTasksForProjectManager(user.id)

  return successResponse({
    response: tasks
  })
  }
  
}
