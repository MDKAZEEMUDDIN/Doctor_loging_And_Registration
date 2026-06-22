/**
 * Module: AppointmentsModule — appointment CRUD feature.
 */
import { Module } from '@nestjs/common';
import { AppointmentsController } from '../controllers/appointments.controller';
import { AppointmentsRepository } from '../repositories/appointments.repository';
import { AppointmentsService } from '../services/appointments.service';

@Module({
  controllers: [AppointmentsController],
  providers: [AppointmentsRepository, AppointmentsService],
  exports: [AppointmentsService],
})
export class AppointmentsModule {}
