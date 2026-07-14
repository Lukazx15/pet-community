import {
  Injectable,
  NotFoundException,
  Inject,
} from '@nestjs/common';
import { CreatePetDto } from './dto/create-pet.dto';
import { UpdatePetDto } from './dto/update-pet.dto';
import { IPetsRepository } from './interfaces/pets.repository.interface';
import { IStorageService } from './interfaces/storage.service.interface';

@Injectable()
export class PetsService {
  constructor(
    @Inject(IPetsRepository) private readonly petsRepository: IPetsRepository,
    @Inject(IStorageService) private readonly storageService: IStorageService,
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

  async findOne(id: string) {
    const pet = await this.petsRepository.findOne(id);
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

    return this.petsRepository.create({
      petName: dto.petName,
      petType: dto.petType,
      ownerName: dto.ownerName,
      zone: dto.zone,
      phone: dto.phone,
      description: dto.description ?? '',
      imageUrl,
      userId,
    });
  }

  // ─── Update ─────────────────────────────────────────────────────────────────

  async update(
    id: string,
    dto: UpdatePetDto,
    file: Express.Multer.File | undefined,
  ) {
    const existing = await this.findOne(id);
    let imageUrl = existing.imageUrl;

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
}

