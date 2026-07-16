import { User, Prisma, EmailVerificationToken } from '@prisma/client';

export const IUsersRepository = Symbol('IUsersRepository');

export interface IUsersRepository {
  findByUsername(username: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  count(): Promise<number>;
  create(data: Prisma.UserCreateInput): Promise<User>;
  update(username: string, data: Partial<User>): Promise<User>;
  updateById(id: string, data: Partial<User>): Promise<User>;
  createVerificationToken(data: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<EmailVerificationToken>;
  findVerificationTokenByHash(
    tokenHash: string,
  ): Promise<(EmailVerificationToken & { user: User }) | null>;
  deleteVerificationTokensForUser(userId: string): Promise<void>;
  deleteVerificationTokenById(id: string): Promise<void>;
}
