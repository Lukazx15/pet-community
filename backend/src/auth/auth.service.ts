import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
  BadRequestException,
  Inject,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';
import { Role, User } from '@prisma/client';
import { IUsersRepository } from './interfaces/users.repository.interface';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { MailService } from '../mail/mail.service';

// The first user to register, or any user with this username, becomes admin.
const ADMIN_USERNAME = 'admin';
const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;
const GENERIC_RESEND_MESSAGE =
  'หากมีบัญชีที่ยังไม่ได้ยืนยันอีเมล เราได้ส่งลิงก์ยืนยันไปแล้ว';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @Inject(IUsersRepository)
    private readonly usersRepository: IUsersRepository,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

  async register(dto: RegisterDto) {
    const username = dto.username.trim();
    const email = dto.email.trim().toLowerCase();

    const existingUsername =
      await this.usersRepository.findByUsername(username);
    if (existingUsername) {
      throw new ConflictException('Username already registered');
    }

    const existingEmail = await this.usersRepository.findByEmail(email);
    if (existingEmail) {
      throw new ConflictException('Email already registered');
    }

    const totalUsers = await this.usersRepository.count();
    const role: Role =
      totalUsers === 0 || username === ADMIN_USERNAME ? Role.admin : Role.user;

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.usersRepository.create({
      username,
      email,
      password: hashedPassword,
      displayName: dto.displayName,
      role,
    });

    await this.issueAndSendVerificationToken(user);

    return {
      message:
        'สมัครสมาชิกสำเร็จ กรุณาตรวจสอบอีเมลเพื่อยืนยันบัญชีก่อนเข้าสู่ระบบ',
      email,
      requiresVerification: true,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.usersRepository.findByUsername(dto.username);

    if (!user) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid username or password');
    }

    // Legacy users without email can still log in.
    // New users with email must verify before receiving a JWT.
    if (user.email && !user.emailVerifiedAt) {
      throw new UnauthorizedException(
        'กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ ตรวจสอบกล่องจดหมายของคุณ',
      );
    }

    return this.signToken(user);
  }

  async verifyEmail(token: string) {
    const tokenHash = this.hashToken(token);
    const record =
      await this.usersRepository.findVerificationTokenByHash(tokenHash);

    if (!record) {
      throw new BadRequestException('ลิงก์ยืนยันไม่ถูกต้องหรือถูกใช้ไปแล้ว');
    }

    if (record.expiresAt.getTime() < Date.now()) {
      await this.usersRepository.deleteVerificationTokenById(record.id);
      throw new BadRequestException('ลิงก์ยืนยันหมดอายุแล้ว กรุณาขอลิงก์ใหม่');
    }

    if (record.user.emailVerifiedAt) {
      await this.usersRepository.deleteVerificationTokensForUser(record.userId);
      return { message: 'อีเมลได้รับการยืนยันแล้ว สามารถเข้าสู่ระบบได้' };
    }

    await this.usersRepository.updateById(record.userId, {
      emailVerifiedAt: new Date(),
    });
    await this.usersRepository.deleteVerificationTokensForUser(record.userId);

    return { message: 'ยืนยันอีเมลสำเร็จ สามารถเข้าสู่ระบบได้แล้ว' };
  }

  async resendVerification(email: string) {
    const normalized = email.trim().toLowerCase();
    const user = await this.usersRepository.findByEmail(normalized);

    if (user && user.email && !user.emailVerifiedAt) {
      try {
        await this.issueAndSendVerificationToken(user);
      } catch (err) {
        this.logger.error(
          `Failed to resend verification email for user ${user.id}`,
          err instanceof Error ? err.stack : undefined,
        );
      }
    }

    return { message: GENERIC_RESEND_MESSAGE };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.usersRepository.findByUsername(dto.username);
    if (!user) {
      throw new NotFoundException(`ไม่พบผู้ใช้ "${dto.username}"`);
    }

    const hashedPassword = await bcrypt.hash(dto.newPassword, 10);
    await this.usersRepository.update(dto.username, {
      password: hashedPassword,
    });

    return { message: `รีเซ็ตรหัสผ่านของ "${dto.username}" เรียบร้อย` };
  }

  private async issueAndSendVerificationToken(user: User): Promise<void> {
    if (!user.email) {
      return;
    }

    const rawToken = randomBytes(32).toString('hex');
    const tokenHash = this.hashToken(rawToken);
    const expiresAt = new Date(Date.now() + VERIFICATION_TTL_MS);

    await this.usersRepository.deleteVerificationTokensForUser(user.id);
    await this.usersRepository.createVerificationToken({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    try {
      await this.mailService.sendVerificationEmail(user.email, rawToken);
    } catch (err) {
      this.logger.error(
        `Failed to send verification email for user ${user.id}`,
        err instanceof Error ? err.stack : undefined,
      );
    }
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private signToken(user: {
    id: string;
    username: string;
    role: Role;
    displayName: string;
    email?: string | null;
  }) {
    const payload = {
      sub: user.id,
      username: user.username,
      role: user.role,
      displayName: user.displayName,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        displayName: user.displayName,
        email: user.email ?? null,
      },
    };
  }
}
