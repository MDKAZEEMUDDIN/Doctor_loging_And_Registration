/**
 * Module: DoctorModule — doctor profile feature.
 */
import { Module } from '@nestjs/common';
import { AppointmentsModule } from '../appointments/appointments.module';
import { AuthModule } from '../auth/auth.module';
import { DoctorController } from '../controllers/doctor.controller';
import { DoctorRepository } from '../repositories/doctor.repository';
import { DoctorService } from '../services/doctor.service';

@Module({
  imports: [AuthModule, AppointmentsModule],
  controllers: [DoctorController],
  providers: [DoctorRepository, DoctorService],
  exports: [DoctorRepository, DoctorService],
})
export class DoctorModule {}
