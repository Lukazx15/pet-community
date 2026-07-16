import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private readonly client: PrismaClient;

  constructor(config: ConfigService) {
    // Prisma 7 requires an explicit adapter — it no longer auto-reads DATABASE_URL
    const adapter = new PrismaPg({
      connectionString: config.get<string>('DATABASE_URL') as string,
    });
    this.client = new PrismaClient({ adapter });
  }

  // ── Model accessors ────────────────────────────────────────────
  get user() {
    return this.client.user;
  }
  get pet() {
    return this.client.pet;
  }
  get emailVerificationToken() {
    return this.client.emailVerificationToken;
  }

  // ── Lifecycle ──────────────────────────────────────────────────
  async onModuleInit() {
    await this.client.$connect();
  }
  async onModuleDestroy() {
    await this.client.$disconnect();
  }
}
