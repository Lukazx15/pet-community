import { User, Prisma } from '@prisma/client';

export const IUsersRepository = Symbol('IUsersRepository');

export interface IUsersRepository {
  findByUsername(username: string): Promise<User | null>;
  count(): Promise<number>;
  create(data: Prisma.UserCreateInput): Promise<User>;
  update(username: string, data: Partial<User>): Promise<User>;
}
