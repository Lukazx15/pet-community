import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePetDto } from './dto/create-pet.dto';
import { UpdatePetDto } from './dto/update-pet.dto';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

@Injectable()
export class PetsService {
  private supabase: SupabaseClient;

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {
    this.supabase = createClient(
      this.config.get<string>('SUPABASE_URL') as string,
      this.config.get<string>('SUPABASE_SERVICE_KEY') as string,
    );
  }

  // ─── Read ───────────────────────────────────────────────────────────────────

  async findAll(query: {
    page?: number;
    limit?: number;
    type?: string;
    search?: string;
  }) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(50, Math.max(1, query.limit ?? 10));
    const skip = (page - 1) * limit;

    const where: any = {};

    if (query.type && query.type !== 'all') {
      where.petType = query.type;
    }

    if (query.search) {
      where.OR = [
        { petName: { contains: query.search, mode: 'insensitive' } },
        { ownerName: { contains: query.search, mode: 'insensitive' } },
        { zone: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [total, pets] = await Promise.all([
      this.prisma.pet.count({ where }),
      this.prisma.pet.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          user: {
            select: { displayName: true, role: true },
          },
        },
      }),
    ]);

    return {
      data: pets,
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
    const pet = await this.prisma.pet.findUnique({
      where: { id },
      include: { user: { select: { displayName: true } } },
    });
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
      imageUrl = await this.uploadImage(file);
    }

    return this.prisma.pet.create({
      data: {
        petName: dto.petName,
        petType: dto.petType,
        ownerName: dto.ownerName,
        zone: dto.zone,
        phone: dto.phone,
        description: dto.description ?? '',
        imageUrl,
        userId,
      },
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
      imageUrl = await this.uploadImage(file);
    }

    return this.prisma.pet.update({
      where: { id },
      data: { ...dto, imageUrl },
    });
  }

  // ─── Delete ─────────────────────────────────────────────────────────────────

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.pet.delete({ where: { id } });
    return { message: 'Pet deleted successfully' };
  }

  // ─── Private Helpers ────────────────────────────────────────────────────────

  private async uploadImage(file: Express.Multer.File): Promise<string> {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      throw new BadRequestException(
        'Only JPEG, PNG, and WEBP images are allowed',
      );
    }
    if (file.size > MAX_FILE_SIZE) {
      throw new BadRequestException('Image must not exceed 5 MB');
    }

    const ext = file.originalname.split('.').pop() ?? 'jpg';
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error } = await this.supabase.storage
      .from('pet-images')
      .upload(fileName, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (error) {
      throw new BadRequestException(`Image upload failed: ${error.message}`);
    }

    const { data } = this.supabase.storage
      .from('pet-images')
      .getPublicUrl(fileName);

    return data.publicUrl;
  }
}
