import { Pet } from '@prisma/client';

export const IPetsRepository = Symbol('IPetsRepository');

export interface FindAllQuery {
  page?: number;
  limit?: number;
  type?: string;
  search?: string;
}

export interface IPetsRepository {
  findAll(query: FindAllQuery): Promise<{ data: any[]; total: number }>;
  findOne(id: string): Promise<any | null>;
  create(data: {
    petName: string;
    petType: string;
    ownerName: string;
    zone: string;
    phone: string;
    description: string;
    imageUrl: string | null;
    locationUrl?: string | null;
    userId: string;
  }): Promise<Pet>;
  update(id: string, data: Partial<Pet>): Promise<Pet>;
  remove(id: string): Promise<void>;
}
