import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsOptional,
  Matches,
  IsUrl,
} from 'class-validator';

export class CreatePetDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  petName: string;

  @IsString()
  @IsNotEmpty()
  petType: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  ownerName: string;

  @IsString()
  @IsNotEmpty()
  zone: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^[0-9]{9,10}$/, { message: 'Phone must be 9–10 digits' })
  phone: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsUrl({}, { message: 'ลิงก์ Google Maps ไม่ถูกต้อง' })
  @MaxLength(500)
  locationUrl?: string;
}
