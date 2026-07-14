import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
  Inject,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';
import { IUsersRepository } from './interfaces/users.repository.interface';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

// The first user to register, or any user with this username, becomes admin.
const ADMIN_USERNAME = 'admin';

@Injectable()
export class AuthService {
  constructor(
    @Inject(IUsersRepository) private readonly usersRepository: IUsersRepository,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const exists = await this.usersRepository.findByUsername(dto.username);
    if (exists) {
      throw new ConflictException('Username already registered');
    }

    const totalUsers = await this.usersRepository.count();
    // First registered user OR admin username gets admin role
    const role: Role =
      totalUsers === 0 || dto.username === ADMIN_USERNAME ? Role.admin : Role.user;

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.usersRepository.create({
      username: dto.username,
      password: hashedPassword,
      displayName: dto.displayName,
      role,
    });

    return this.signToken(user);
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

    return this.signToken(user);
  }

  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.usersRepository.findByUsername(dto.username);
    if (!user) {
      throw new NotFoundException(`ไม่พบผู้ใช้ "${dto.username}"`);
    }

    const hashedPassword = await bcrypt.hash(dto.newPassword, 10);
    await this.usersRepository.update(dto.username, { password: hashedPassword });

    return { message: `รีเซ็ตรหัสผ่านของ "${dto.username}" เรียบร้อย` };
  }

  private signToken(user: {
    id: string;
    username: string;
    role: Role;
    displayName: string;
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
      },
    };
  }
}

