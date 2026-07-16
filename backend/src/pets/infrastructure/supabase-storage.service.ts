import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { IStorageService } from '../interfaces/storage.service.interface';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

@Injectable()
export class SupabaseStorageService implements IStorageService {
  private supabase: SupabaseClient;

  constructor(private config: ConfigService) {
    this.supabase = createClient(
      this.config.get<string>('SUPABASE_URL') as string,
      this.config.get<string>('SUPABASE_SERVICE_KEY') as string,
    );
  }

  async uploadImage(file: Express.Multer.File): Promise<string> {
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

  async deleteImage(filePath: string): Promise<void> {
    const { error } = await this.supabase.storage
      .from('pet-images')
      .remove([filePath]);

    if (error) {
      throw new BadRequestException(`Image delete failed: ${error.message}`);
    }
  }

  async removeBucket(): Promise<void> {
    // Intentionally unsupported for the shared pet-images bucket.
  }
}
