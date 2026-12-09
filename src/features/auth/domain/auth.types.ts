export type UserRole = 'ADMIN' | 'PROJECT_MANAGER' | 'MEMBER'

export interface JwtUser {
id: number
uuid: string
name: string
email: string
role: UserRole
isActive: boolean
}

export interface CreateUserData {
name: string
email: string
password: string
role: UserRole
}

export interface AuthenticatedUserRecord {
id: number
uuid: string
name: string
email: string
password: string
isActive: boolean
mustChangePassword: boolean
role: UserRole
}

export interface CreatedUserRecord {
uuid: string
name: string
email: string
role: UserRole
}

export interface UserProfileRecord {
uuid: string
name: string
}

export interface AuthRepository {
  createUser(data: CreateUserData): Promise<CreatedUserRecord>
  findUserForLogin(email: string): Promise<AuthenticatedUserRecord | null>
  findProfileByUuid(uuid: string): Promise<UserProfileRecord | null>
  activateUser(id: number): Promise<void>
  deactivateUser(id: number): Promise<void>
  changePassword(uuid: string, password: string): Promise<void>
  findUserByEmail(email: string): Promise<boolean>
  findUserForPasswordChange(uuid: string): Promise<AuthenticatedUserRecord | null>
  findUserById(id: number): Promise<{
  id: number
  isActive: boolean} | null>
}

export const AUTH_REPOSITORY = Symbol('AUTH_REPOSITORY')
