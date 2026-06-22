/**
 * Service: AppointmentsService — appointment CRUD business logic.
 */
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AppointmentStatus } from '../common/enums/appointment-status.enum';
import { Role } from '../common/enums/role.enum';
import { SafeUser } from '../users/entities/user.entity';
import { UsersService } from '../services/users.service';
import { CreateAppointmentDto } from '../appointments/dto/create-appointment.dto';
import { UpdateAppointmentDto } from '../appointments/dto/update-appointment.dto';
import { Appointment } from '../appointments/entities/appointment.entity';
import { AppointmentsRepository } from '../repositories/appointments.repository';

@Injectable()
export class AppointmentsService {
  constructor(
    private appointmentsRepository: AppointmentsRepository,
    private usersService: UsersService,
  ) {}

  async create(dto: CreateAppointmentDto, user: SafeUser): Promise<Appointment> {
    await this.validateParticipants(dto.doctorId, dto.patientId);
    this.assertCanManage(dto.doctorId, dto.patientId, user);

    const now = new Date();
    const appointment: Appointment = {
      id: String(this.appointmentsRepository.findAll().length + 1),
      doctorId: dto.doctorId,
      patientId: dto.patientId,
      appointmentDate: dto.appointmentDate,
      time: dto.time,
      reason: dto.reason,
      status:
        (dto.status as AppointmentStatus) || AppointmentStatus.SCHEDULED,
      createdAt: now,
      updatedAt: now,
    };
    return this.appointmentsRepository.create(appointment);
  }

  async findAll(user: SafeUser): Promise<Appointment[]> {
    if (user.role === Role.DOCTOR) {
      return this.appointmentsRepository.findByDoctorId(user.id);
    }
    return this.appointmentsRepository.findByPatientId(user.id);
  }

  async findOne(id: string, user: SafeUser): Promise<Appointment> {
    const appointment = await this.getByIdOrFail(id);
    this.assertCanAccess(appointment, user);
    return appointment;
  }

  async update(
    id: string,
    dto: UpdateAppointmentDto,
    user: SafeUser,
  ): Promise<Appointment> {
    const appointment = await this.getByIdOrFail(id);
    this.assertCanManage(appointment.doctorId, appointment.patientId, user);

    const updated = this.appointmentsRepository.update(id, dto);
    if (!updated) {
      throw new NotFoundException(`Appointment ${id} not found`);
    }
    return updated;
  }

  async remove(id: string, user: SafeUser): Promise<{ deleted: boolean }> {
    const appointment = await this.getByIdOrFail(id);
    this.assertCanManage(appointment.doctorId, appointment.patientId, user);
    return { deleted: this.appointmentsRepository.delete(id) };
  }

  private async getByIdOrFail(id: string): Promise<Appointment> {
    const appointment = this.appointmentsRepository.findById(id);
    if (!appointment) {
      throw new NotFoundException(`Appointment ${id} not found`);
    }
    return appointment;
  }

  private async validateParticipants(doctorId: string, patientId: string) {
    const doctor = await this.usersService.findById(doctorId);
    const patient = await this.usersService.findById(patientId);
    if (!doctor || doctor.role !== Role.DOCTOR) {
      throw new NotFoundException('Doctor not found');
    }
    if (!patient || patient.role !== Role.PATIENT) {
      throw new NotFoundException('Patient not found');
    }
  }

  private assertCanAccess(appointment: Appointment, user: SafeUser) {
    const allowed =
      user.role === Role.DOCTOR
        ? appointment.doctorId === user.id
        : appointment.patientId === user.id;
    if (!allowed) {
      throw new ForbiddenException('You cannot access this appointment');
    }
  }

  private assertCanManage(
    doctorId: string,
    patientId: string,
    user: SafeUser,
  ) {
    const allowed =
      (user.role === Role.DOCTOR && user.id === doctorId) ||
      (user.role === Role.PATIENT && user.id === patientId);
    if (!allowed) {
      throw new ForbiddenException('You cannot modify this appointment');
    }
  }
}
