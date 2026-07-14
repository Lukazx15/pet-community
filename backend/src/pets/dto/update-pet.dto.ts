import {
  IsString,
  IsOptional,
  MaxLength,
  Matches,
  IsUrl,
} from 'class-validator';

export class UpdatePetDto {
  @IsOptional()
  @IsString()
  @MaxLength(50)
  petName?: string;

  @IsOptional()
  @IsString()
  petType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  ownerName?: string;

  @IsOptional()
  @IsString()
  zone?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[0-9]{9,10}$/, { message: 'Phone must be 9–10 digits' })
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsUrl({}, { message: 'ลิงก์ Google Maps ไม่ถูกต้อง' })
  @MaxLength(500)
  locationUrl?: string;
}
