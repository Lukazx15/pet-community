import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  IPetsRepository,
  FindAllQuery,
} from '../interfaces/pets.repository.interface';
import { Pet } from '@prisma/client';

@Injectable()
export class PrismaPetsRepository implements IPetsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: FindAllQuery): Promise<{ data: any[]; total: number }> {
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

    const [total, data] = await Promise.all([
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

    return { data, total };
  }

  async findOne(id: string): Promise<any | null> {
    return this.prisma.pet.findUnique({
      where: { id },
      include: { user: { select: { displayName: true } } },
    });
  }

  async create(data: {
    petName: string;
    petType: string;
    ownerName: string;
    zone: string;
    phone: string;
    description: string;
    imageUrl: string | null;
    locationUrl?: string | null;
    userId: string;
  }): Promise<Pet> {
    return this.prisma.pet.create({ data });
  }

  async update(id: string, data: Partial<Pet>): Promise<Pet> {
    return this.prisma.pet.update({
      where: { id },
      data,
    });
  }

  async remove(id: string): Promise<void> {
    await this.prisma.pet.delete({ where: { id } });
  }
}
