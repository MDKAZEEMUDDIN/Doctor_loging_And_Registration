/**
 * DTO: RegisterPatientDto — patient registration fields.
 */
import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsEmail, IsString, MinLength } from 'class-validator';

export class RegisterPatientDto {
  @ApiProperty({ example: 'patient@email.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ minLength: 6 })
  @IsString()
  @MinLength(6)
  password!: string;

  @ApiProperty({ example: 'John Patient' })
  @IsString()
  @MinLength(2)
  name!: string;

  @ApiProperty({ example: '1995-03-20' })
  @IsDateString()
  dateOfBirth!: string;
}
