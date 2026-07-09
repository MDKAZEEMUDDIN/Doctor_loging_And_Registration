/**
 * DTO: CreateAppointmentDto — validates body when creating an appointment.
 */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class CreateAppointmentDto {
  @ApiProperty({ example: 1, description: 'Doctor user id' })
  @IsNumber()
  @IsNotEmpty()
  doctorId!: number;

  @ApiProperty({ example: 2, description: 'Patient user id' })
  @IsNumber()
  @IsNotEmpty()
  patientId!: number;

  @ApiProperty({ example: '2026-06-01' })
  @IsDateString()
  appointmentDate!: string;

  @ApiProperty({ example: '10:00 AM' })
  @IsString()
  @MinLength(3)
  time!: string;

  @ApiProperty({ example: 'General checkup' })
  @IsString()
  @MinLength(3)
  reason!: string;

  @ApiPropertyOptional({ enum: ['scheduled', 'completed', 'cancelled'] })
  @IsOptional()
  @IsString()
  status?: string;
}
