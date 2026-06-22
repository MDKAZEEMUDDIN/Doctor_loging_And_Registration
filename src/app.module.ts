/**
 * Module: AppModule — root application module.
 */
import { Module } from '@nestjs/common';
import { AppointmentsModule } from './appointments/appointments.module';
import { AuthModule } from './auth/auth.module';
import { DoctorModule } from './doctor/doctor.module';
import { PatientModule } from './patient/patient.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    UsersModule,
    AuthModule,
    DoctorModule,
    PatientModule,
    AppointmentsModule,
  ],
})
export class AppModule {}
