import { IsEmail, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';

export class ResendVerificationDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail({}, { message: 'Email must be a valid email address' })
  @MaxLength(255)
  email: string;
}
