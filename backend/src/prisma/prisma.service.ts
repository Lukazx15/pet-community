import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  // Prisma 7: extending PrismaClient is broken — use composition instead.
  private readonly client = new PrismaClient();

  // ── Model accessors ─────────────────────────────────────────────
  // These keep the rest of the codebase working unchanged:
  //   this.prisma.user.findUnique(...)
  //   this.prisma.pet.create(...)
  get user() { return this.client.user; }
  get pet()  { return this.client.pet;  }

  // ── Lifecycle ────────────────────────────────────────────────────
  async onModuleInit()   { await this.client.$connect();    }
  async onModuleDestroy(){ await this.client.$disconnect(); }
}
