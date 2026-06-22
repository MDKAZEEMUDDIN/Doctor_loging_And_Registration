/**
 * Module: PatientModule — patient profile feature.
 */
import { Module } from '@nestjs/common';
import { AppointmentsModule } from '../appointments/appointments.module';
import { AuthModule } from '../auth/auth.module';
import { PatientController } from '../controllers/patient.controller';
import { PatientRepository } from '../repositories/patient.repository';
import { PatientService } from '../services/patient.service';

@Module({
  imports: [AuthModule, AppointmentsModule],
  controllers: [PatientController],
  providers: [PatientRepository, PatientService],
  exports: [PatientRepository, PatientService],
})
export class PatientModule {}
