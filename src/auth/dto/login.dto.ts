/**
 * DTO: LoginDto — email and password for login.
 */
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'dr.smith@clinic.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'doctor123', minLength: 6 })
  @IsString()
  @MinLength(6)
  password!: string;
}
