import { IsString, MinLength, MaxLength } from 'class-validator';

export class ResetPasswordDto {
  @IsString()
  @MinLength(3)
  @MaxLength(20)
  username: string;

  @IsString()
  @MinLength(9, { message: 'New password must be more than 8 characters' })
  @MaxLength(50)
  newPassword: string;
}
