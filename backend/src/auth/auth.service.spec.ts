import {
  ConflictException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import { createHash } from 'crypto';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { IUsersRepository } from './interfaces/users.repository.interface';
import { MailService } from '../mail/mail.service';

describe('AuthService', () => {
  let service: AuthService;
  let usersRepository: jest.Mocked<IUsersRepository>;
  let mailService: jest.Mocked<Pick<MailService, 'sendVerificationEmail'>>;
  let jwtService: jest.Mocked<Pick<JwtService, 'sign'>>;

  const baseUser = {
    id: 'user-1',
    username: 'alice',
    email: 'alice@example.com',
    password: '$2b$10$hashed',
    displayName: 'Alice',
    role: Role.user,
    emailVerifiedAt: null as Date | null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    usersRepository = {
      findByUsername: jest.fn(),
      findByEmail: jest.fn(),
      findById: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      updateById: jest.fn(),
      createVerificationToken: jest.fn(),
      findVerificationTokenByHash: jest.fn(),
      deleteVerificationTokensForUser: jest.fn(),
      deleteVerificationTokenById: jest.fn(),
    };

    mailService = {
      sendVerificationEmail: jest.fn().mockResolvedValue(undefined),
    };

    jwtService = {
      sign: jest.fn().mockReturnValue('jwt-token'),
    };

    service = new AuthService(
      usersRepository,
      jwtService as JwtService,
      mailService as unknown as MailService,
    );
  });

  describe('register', () => {
    it('rejects duplicate email', async () => {
      usersRepository.findByUsername.mockResolvedValue(null);
      usersRepository.findByEmail.mockResolvedValue(baseUser);

      await expect(
        service.register({
          username: 'bob',
          email: 'alice@example.com',
          password: 'password123',
          displayName: 'Bob',
        }),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('creates user and sends verification without JWT', async () => {
      usersRepository.findByUsername.mockResolvedValue(null);
      usersRepository.findByEmail.mockResolvedValue(null);
      usersRepository.count.mockResolvedValue(1);
      usersRepository.create.mockResolvedValue(baseUser);
      usersRepository.deleteVerificationTokensForUser.mockResolvedValue();
      usersRepository.createVerificationToken.mockResolvedValue({
        id: 'tok-1',
        userId: baseUser.id,
        tokenHash: 'hash',
        expiresAt: new Date(Date.now() + 10000),
        createdAt: new Date(),
      });

      const result = await service.register({
        username: 'alice',
        email: 'alice@example.com',
        password: 'password123',
        displayName: 'Alice',
      });

      expect(result.requiresVerification).toBe(true);
      expect(result.email).toBe('alice@example.com');
      expect(mailService.sendVerificationEmail).toHaveBeenCalled();
      expect(jwtService.sign).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('blocks unverified users with email', async () => {
      const password = await bcrypt.hash('password123', 10);
      usersRepository.findByUsername.mockResolvedValue({
        ...baseUser,
        password,
        emailVerifiedAt: null,
      });

      await expect(
        service.login({ username: 'alice', password: 'password123' }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('allows legacy users without email', async () => {
      const password = await bcrypt.hash('password123', 10);
      usersRepository.findByUsername.mockResolvedValue({
        ...baseUser,
        email: null,
        password,
        emailVerifiedAt: null,
      });

      const result = await service.login({
        username: 'alice',
        password: 'password123',
      });

      expect(result.access_token).toBe('jwt-token');
      expect(result.user.username).toBe('alice');
    });
  });

  describe('verifyEmail', () => {
    it('marks user verified for a valid token', async () => {
      const raw = 'a'.repeat(32);
      const tokenHash = createHash('sha256').update(raw).digest('hex');
      usersRepository.findVerificationTokenByHash.mockResolvedValue({
        id: 'tok-1',
        userId: baseUser.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 60_000),
        createdAt: new Date(),
        user: baseUser,
      });
      usersRepository.updateById.mockResolvedValue({
        ...baseUser,
        emailVerifiedAt: new Date(),
      });
      usersRepository.deleteVerificationTokensForUser.mockResolvedValue();

      const result = await service.verifyEmail(raw);
      expect(result.message).toContain('ยืนยันอีเมลสำเร็จ');
      expect(usersRepository.updateById.mock.calls[0]?.[0]).toBe(baseUser.id);
      const updatePayload = usersRepository.updateById.mock.calls[0]?.[1];
      expect(updatePayload?.emailVerifiedAt).toBeInstanceOf(Date);
    });

    it('rejects expired tokens', async () => {
      const raw = 'b'.repeat(32);
      const tokenHash = createHash('sha256').update(raw).digest('hex');
      usersRepository.findVerificationTokenByHash.mockResolvedValue({
        id: 'tok-2',
        userId: baseUser.id,
        tokenHash,
        expiresAt: new Date(Date.now() - 1000),
        createdAt: new Date(),
        user: baseUser,
      });
      usersRepository.deleteVerificationTokenById.mockResolvedValue();

      await expect(service.verifyEmail(raw)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('rejects reused / missing tokens', async () => {
      usersRepository.findVerificationTokenByHash.mockResolvedValue(null);
      await expect(
        service.verifyEmail('missing-token-value'),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('resendVerification', () => {
    it('returns a generic message even when email is unknown', async () => {
      usersRepository.findByEmail.mockResolvedValue(null);
      const result = await service.resendVerification('nobody@example.com');
      expect(result.message).toContain('หากมีบัญชี');
      expect(mailService.sendVerificationEmail).not.toHaveBeenCalled();
    });

    it('resends for unverified users', async () => {
      usersRepository.findByEmail.mockResolvedValue(baseUser);
      usersRepository.deleteVerificationTokensForUser.mockResolvedValue();
      usersRepository.createVerificationToken.mockResolvedValue({
        id: 'tok-3',
        userId: baseUser.id,
        tokenHash: 'hash',
        expiresAt: new Date(Date.now() + 10000),
        createdAt: new Date(),
      });

      const result = await service.resendVerification('alice@example.com');
      expect(result.message).toContain('หากมีบัญชี');
      expect(mailService.sendVerificationEmail).toHaveBeenCalled();
    });
  });
});
