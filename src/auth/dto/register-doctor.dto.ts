/**
 * DTO: RegisterDoctorDto — doctor registration fields.
 */
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class RegisterDoctorDto {
  @ApiProperty({ example: 'drsandeep@gmail.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: 'doctor123',
    minLength: 6,
    description: 'Minimum 6 characters (e.g. doctor123)',
  })
  @IsString()
  @MinLength(6, { message: 'password must be at least 6 characters' })
  password!: string;

  @ApiProperty({ example: 'Dr Sandeep' })
  @IsString()
  @MinLength(2, { message: 'name must be at least 2 characters' })
  name!: string;

  @ApiProperty({ example: 'General Physician' })
  @IsString()
  @MinLength(2, { message: 'specialty must be at least 2 characters' })
  specialty!: string;
}
