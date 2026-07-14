import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { IUsersRepository } from '../interfaces/users.repository.interface';
import { User, Prisma } from '@prisma/client';

@Injectable()
export class PrismaUsersRepository implements IUsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByUsername(username: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { username },
    });
  }

  async count(): Promise<number> {
    return this.prisma.user.count();
  }

  async create(data: Prisma.UserCreateInput): Promise<User> {
    return this.prisma.user.create({ data });
  }

  async update(username: string, data: Partial<User>): Promise<User> {
    return this.prisma.user.update({
      where: { username },
      data,
    });
  }
}
