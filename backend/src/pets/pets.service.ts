import { Injectable, NotFoundException, Inject, Logger } from '@nestjs/common';
import { Pet } from '@prisma/client';
import { CreatePetDto } from './dto/create-pet.dto';
import { UpdatePetDto } from './dto/update-pet.dto';
import { IPetsRepository } from './interfaces/pets.repository.interface';
import { IStorageService } from './interfaces/storage.service.interface';
import { IUsersRepository } from '../auth/interfaces/users.repository.interface';
import { MailService } from '../mail/mail.service';

@Injectable()
export class PetsService {
  private readonly logger = new Logger(PetsService.name);

  constructor(
    @Inject(IPetsRepository) private readonly petsRepository: IPetsRepository,
    @Inject(IStorageService) private readonly storageService: IStorageService,
    @Inject(IUsersRepository)
    private readonly usersRepository: IUsersRepository,
    private readonly mailService: MailService,
  ) {}

  // ─── Read ───────────────────────────────────────────────────────────────────

  async findAll(query: {
    page?: number;
    limit?: number;
    type?: string;
    search?: string;
  }) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(50, Math.max(1, query.limit ?? 10));

    const { data, total } = await this.petsRepository.findAll(query);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    };
  }

  async findOne(id: string): Promise<Pet> {
    const pet = (await this.petsRepository.findOne(id)) as Pet | null;
    if (!pet) throw new NotFoundException('Pet not found');
    return pet;
  }

  // ─── Create ─────────────────────────────────────────────────────────────────

  async create(
    dto: CreatePetDto,
    file: Express.Multer.File | undefined,
    userId: string,
  ) {
    let imageUrl: string | null = null;

    if (file) {
      imageUrl = await this.storageService.uploadImage(file);
    }

    const pet = await this.petsRepository.create({
      petName: dto.petName,
      petType: dto.petType,
      ownerName: dto.ownerName,
      zone: dto.zone,
      phone: dto.phone,
      description: dto.description ?? '',
      imageUrl,
      locationUrl: dto.locationUrl ?? null,
      userId,
    });

    await this.sendPetConfirmation(userId, pet);

    return pet;
  }

  // ─── Update ─────────────────────────────────────────────────────────────────

  async update(
    id: string,
    dto: UpdatePetDto,
    file: Express.Multer.File | undefined,
  ) {
    const existing = await this.findOne(id);
    let imageUrl: string | null = existing.imageUrl;

    if (file) {
      imageUrl = await this.storageService.uploadImage(file);
    }

    return this.petsRepository.update(id, { ...dto, imageUrl });
  }

  // ─── Delete ─────────────────────────────────────────────────────────────────

  async remove(id: string) {
    await this.findOne(id);
    await this.petsRepository.remove(id);
    return { message: 'Pet deleted successfully' };
  }

  private async sendPetConfirmation(
    userId: string,
    pet: {
      id: string;
      petName: string;
      petType: string;
      ownerName: string;
      zone: string;
      phone: string;
      description?: string | null;
      imageUrl?: string | null;
      locationUrl?: string | null;
    },
  ): Promise<void> {
    try {
      const user = await this.usersRepository.findById(userId);
      if (!user?.email || !user.emailVerifiedAt) {
        return;
      }

      const detailUrl = `${this.mailService.getFrontendUrl()}/pets/${pet.id}`;
      await this.mailService.sendPetConfirmationEmail(user.email, {
        petName: pet.petName,
        petType: pet.petType,
        ownerName: pet.ownerName,
        zone: pet.zone,
        phone: pet.phone,
        description: pet.description,
        imageUrl: pet.imageUrl,
        locationUrl: pet.locationUrl,
        detailUrl,
      });
    } catch (err) {
      this.logger.error(
        `Failed to send pet confirmation email for pet ${pet.id}`,
        err instanceof Error ? err.stack : undefined,
      );
    }
  }
}
