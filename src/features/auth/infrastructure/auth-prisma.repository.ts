import { Injectable } from "@nestjs/common";
import { AuthenticatedUserRecord, AuthRepository, CreatedUserRecord, CreateUserData, UserProfileRecord } from "../domain/auth.types.js";
import { PrismaService } from "../../../core/database/prisma.service.js";


@Injectable()
export class AuthPrismaRepository implements AuthRepository{
    constructor(private readonly prisma: PrismaService) {}

    async createUser( data: CreateUserData ): Promise<CreatedUserRecord> {
    return this.prisma.user.create({
      data: {
       name: data.name,
       email: data.email,
       password: data.password,
       role: data.role
      },
      select: {
      uuid: true,
      name: true,
      email: true,
      role: true,
      }
    })
    }

    findUserForLogin(email: string): Promise<AuthenticatedUserRecord | null> {
    return this.prisma.user.findUnique({
      where: { email},
      select:{
        id: true,
        uuid: true,
        name: true,
        email: true,
        password: true,
        isActive: true,
        mustChangePassword: true,
        role: true
      }
    })
    }

    findProfileByUuid(uuid: string): Promise<UserProfileRecord | null> {
    return this.prisma.user.findUnique({
      where: { uuid },
      select:{
        uuid: true,
        name: true
      }
    })
    }

    async activateUser(id: number): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: { isActive: true }
    })
    }

    async deactivateUser(id: number): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: { isActive: false }
    })
    }

    async changePassword(uuid: string, password: string): Promise<void> {
      await this.prisma.user.update({
      where: { uuid },
      data: { password, mustChangePassword: false }
      })
    }

    async findUserByEmail(email: string): Promise<boolean> {
      const existingUser = await this.prisma.user.findUnique({
        where: { email }
      })
      return existingUser !== null
    }

    async findUserById(id: number) {
    return this.prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      isActive: true
    }
    })
    }

    async findUserForPasswordChange(uuid: string): Promise<AuthenticatedUserRecord | null> {
    return this.prisma.user.findUnique({
    where: { uuid },
    select: {
      id: true,
      uuid: true,
      name: true,
      email: true,
      password: true,
      isActive: true,
      mustChangePassword: true,
      role: true
    }
  })
}
}