/**
 * Repository: AppointmentsRepository — TypeORM appointment data access.
 */
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appointment } from '../entities/appointment.entity';

@Injectable()
export class AppointmentsRepository {
  constructor(
    @InjectRepository(Appointment)
    private readonly appointmentRepository: Repository<Appointment>,
  ) {}

  async findAll(): Promise<Appointment[]> {
    return await this.appointmentRepository.find();
  }

  async findByDoctorId(doctorId: number): Promise<Appointment[]> {
    return await this.appointmentRepository.findBy({ doctorId });
  }

  async findByPatientId(patientId: number): Promise<Appointment[]> {
    return await this.appointmentRepository.findBy({ patientId });
  }

  async findById(id: number): Promise<Appointment | null> {
    return await this.appointmentRepository.findOneBy({ id });
  }

  async create(appointment: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt'>): Promise<Appointment> {
    const newAppointment = this.appointmentRepository.create(appointment);
    return await this.appointmentRepository.save(newAppointment);
  }

  async update(id: number, data: Partial<Appointment>): Promise<Appointment | null> {
    const appointment = await this.findById(id);
    if (!appointment) return null;
    await this.appointmentRepository.update(id, data);
    return await this.findById(id);
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.appointmentRepository.delete(id);
    return result.affected !== 0;
  }
}
