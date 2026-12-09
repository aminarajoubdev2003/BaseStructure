export type TaskStatus = 'NEW' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'
export type UserRole = 'ADMIN' | 'PROJECT_MANAGER' | 'MEMBER'

export interface CreateTaskData {
title: string
description: string
createdBy: number
}

export interface TaskRecord {
id: number
uuid: string
title: string
description: string
status: TaskStatus
}

export interface CreatedTaskRecord {
uuid: string
title: string
description: string
status: TaskStatus
creator: {
  uuid: string
  name: string
  role: UserRole
  isActive: boolean
}
}

export interface TaskRepository {
  createTask(data: CreateTaskData): Promise<CreatedTaskRecord>
  findAllTasks(): Promise<TaskRecord[]>
  findTasksForProjectManager(ProjectManagerId: number): Promise<TaskRecord[]>
  existsTaskByTitle(createdBy: number,title: string): Promise<boolean>
}

export const TASK_REPOSITORY = Symbol('TASK_REPOSITORY')
