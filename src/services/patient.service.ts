/**
 * Service: PatientService — patient profile and related data.
 */
import { Injectable } from '@nestjs/common';
import { AppointmentsService } from '../services/appointments.service';
import { SafeUser } from '../users/entities/user.entity';
import { UsersService } from '../services/users.service';
import { PatientRepository } from '../repositories/patient.repository';

@Injectable()
export class PatientService {
  constructor(
    private patientRepository: PatientRepository,
    private usersService: UsersService,
    private appointmentsService: AppointmentsService,
  ) {}

  async getProfile(user: SafeUser) {
    const patient = this.patientRepository.findByIdOrFail(user.id);
    const appointments = await this.appointmentsService.findAll(user);
    return {
      profile: this.usersService.sanitize(patient),
      appointments,
    };
  }
}
