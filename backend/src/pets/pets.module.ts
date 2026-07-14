import { Module } from '@nestjs/common';
import { PetsService } from './pets.service';
import { PetsController } from './pets.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { IPetsRepository } from './interfaces/pets.repository.interface';
import { PrismaPetsRepository } from './infrastructure/prisma-pets.repository';
import { IStorageService } from './interfaces/storage.service.interface';
import { SupabaseStorageService } from './infrastructure/supabase-storage.service';

@Module({
  imports: [PrismaModule],
  controllers: [PetsController],
  providers: [
    PetsService,
    {
      provide: IPetsRepository,
      useClass: PrismaPetsRepository,
    },
    {
      provide: IStorageService,
      useClass: SupabaseStorageService,
    },
  ],
})
export class PetsModule {}
