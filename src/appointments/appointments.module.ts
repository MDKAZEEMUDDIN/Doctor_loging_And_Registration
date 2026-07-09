/**
 * Module: AppointmentsModule — appointment CRUD feature.
 */
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Appointment } from '../entities/appointment.entity';
import { AuthModule } from '../auth/auth.module';
import { AppointmentsController } from '../controllers/appointments.controller';
import { AppointmentsRepository } from '../repositories/appointments.repository';
import { AppointmentsService } from '../services/appointments.service';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([Appointment])],
  controllers: [AppointmentsController],
  providers: [AppointmentsRepository, AppointmentsService],
  exports: [AppointmentsService],
})
export class AppointmentsModule {}
