/**
 * Service: DoctorService — doctor profile and related data.
 */
import { Injectable } from '@nestjs/common';
import { AppointmentsService } from '../services/appointments.service';
import { SafeUser } from '../entities/user.entity';
import { UsersService } from '../services/users.service';
import { DoctorRepository } from '../repositories/doctor.repository';

@Injectable()
export class DoctorService {
  constructor(
    private doctorRepository: DoctorRepository,
    private usersService: UsersService,
    private appointmentsService: AppointmentsService,
  ) {}

  async getProfile(user: SafeUser) {
    const doctor = await this.doctorRepository.findByIdOrFail(user.id);
    const appointments = await this.appointmentsService.findAll(user);
    return {
      profile: this.usersService.sanitize(doctor),
      appointments,
    };
  }
}
